// API do Mestre da Cultura Geral — Cloudflare Pages Functions + D1.
// Precisa de uma ligação D1 chamada "DB" (Settings → Bindings no Cloudflare Pages).
//
//   POST /api/register                { nome, password, email?, estado? } → { token, nome, codigo }
//   POST /api/login                   { nome, password }            → { token, nome, estado }
//   POST /api/logout                  (Bearer)                      → { ok }
//   POST /api/recuperar               { nome, codigo, nova }        → { token, nome, estado, codigo }
//   GET  /api/conta                   (Bearer)                      → { nome, email, tem_codigo }
//   POST /api/conta/email             (Bearer) { password, email }  → { email }   (email "" apaga)
//   POST /api/conta/password          (Bearer) { atual, nova }      → { ok }
//   POST /api/conta/codigo            (Bearer) { password }         → { codigo }
//   GET  /api/progress                (Bearer)                      → { nome, estado }
//   PUT  /api/progress                (Bearer) { estado }           → { ok, ... }
//   GET  /api/leaderboard             ?periodo=semana|sempre &ordem=xp|dominadas|streak
//   POST /api/desafio                 { nome?, cat, perguntas:[{id, opcoes}] } → { id }
//   GET  /api/desafio/:id                                           → { desafio, resultados }
//   POST /api/desafio/:id/resultado   { nome?, certas, total, tempo_ms } → { ok, resultados }
//   POST /api/diario                  { dia, perguntas }            → { id }      (desafio do dia: o primeiro cria-o)
//   POST /api/transferencia           { dados }                     → { id }      (mudança de domínio)
//   GET  /api/transferencia/:id                                     → { dados }   (só uma vez, 15 min)
//   POST /api/duelo                   { nome, perguntas }           → { id, chave }   (duelo em direto)
//   POST /api/duelo/:id/entrar        { nome }                      → { chave }
//   POST /api/duelo/:id/comecar       { chave }                     → { ok }
//   POST /api/duelo/:id/responder     { chave, idx, opcao, certo }  → { ok, t }
//   GET  /api/duelo/:id                                             → { estado, agora, inicio, perguntas?, jogadores, respostas }
//   GET  /api/admin/estatisticas      (Bearer, conta em ADMINS)     → { semana, utilizadores: [...] }
//
// Estatísticas do site: a variável ADMINS (Settings → Variables no Cloudflare Pages) tem os nomes das
// contas que podem ver o que cada pessoa joga, separados por vírgulas (ex.: "Louzy, Bibi").

const SESSAO_DIAS = 90;
const MAX_ESTADO_BYTES = 400_000;
const XP_MAX_POR_RESPOSTA = 22;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE COLLATE NOCASE,
    pass_hash TEXT NOT NULL, pass_salt TEXT NOT NULL, estado TEXT NOT NULL DEFAULT '{}',
    xp INTEGER NOT NULL DEFAULT 0, dominadas INTEGER NOT NULL DEFAULT 0, respostas INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0, ultimo_dia TEXT,
    xp_semana INTEGER NOT NULL DEFAULT 0, semana TEXT, recup_hash TEXT, recup_salt TEXT, mapa_nomes INTEGER NOT NULL DEFAULT 0,
    criado_em INTEGER NOT NULL, atualizado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expira INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS desafios (
    id TEXT PRIMARY KEY, criador TEXT NOT NULL, cat TEXT, perguntas TEXT NOT NULL, criado_em INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS desafio_resultados (
    desafio_id TEXT NOT NULL REFERENCES desafios(id) ON DELETE CASCADE, nome TEXT NOT NULL COLLATE NOCASE,
    certas INTEGER NOT NULL, total INTEGER NOT NULL, tempo_ms INTEGER NOT NULL, criado_em INTEGER NOT NULL,
    PRIMARY KEY (desafio_id, nome))`,
  `CREATE TABLE IF NOT EXISTS transferencias (
    id TEXT PRIMARY KEY, dados TEXT NOT NULL, expira INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS duelos (
    id TEXT PRIMARY KEY, criador TEXT NOT NULL, perguntas TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'espera',
    inicio INTEGER, criado_em INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS duelo_jogadores (
    duelo_id TEXT NOT NULL, nome TEXT NOT NULL COLLATE NOCASE, chave TEXT NOT NULL, entrou INTEGER NOT NULL,
    PRIMARY KEY (duelo_id, nome))`,
  `CREATE TABLE IF NOT EXISTS duelo_respostas (
    duelo_id TEXT NOT NULL, idx INTEGER NOT NULL, nome TEXT NOT NULL COLLATE NOCASE, opcao INTEGER NOT NULL, certo INTEGER NOT NULL, t INTEGER NOT NULL,
    PRIMARY KEY (duelo_id, idx, nome))`,
  `CREATE INDEX IF NOT EXISTS idx_users_xp ON users(xp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_users_semana ON users(semana, xp_semana DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL`,
];
const N_TABELAS = 8; // as primeiras entradas de SCHEMA são tabelas; o resto são índices
// Para bases de dados criadas antes destas colunas existirem.
const MIGRACOES = [
  `ALTER TABLE users ADD COLUMN xp_semana INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE users ADD COLUMN semana TEXT`,
  `ALTER TABLE users ADD COLUMN recup_hash TEXT`,
  `ALTER TABLE users ADD COLUMN recup_salt TEXT`,
  `ALTER TABLE users ADD COLUMN email TEXT`,
  `ALTER TABLE users ADD COLUMN mapa_nomes INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE users ADD COLUMN stats TEXT`,
];

let schemaPronto = false;
async function garantirSchema(db) {
  if (schemaPronto) return;
  await db.batch(SCHEMA.slice(0, N_TABELAS).map(s => db.prepare(s)));
  for (const m of MIGRACOES) { try { await db.prepare(m).run(); } catch (_) { /* coluna já existe */ } }
  await db.batch(SCHEMA.slice(N_TABELAS).map(s => db.prepare(s)));
  schemaPronto = true;
}

const json = (dados, status = 200) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const erro = (msg, status = 400) => json({ erro: msg }, status);

// Segunda-feira (UTC) da semana atual, ex.: "2026-11-23".
function semanaAtual(agora = new Date()) {
  const d = new Date(Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

// ---------- Palavras-passe (PBKDF2-SHA256) ----------
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const aleatorio = n => b64(crypto.getRandomValues(new Uint8Array(n)).buffer).replace(/[+/=]/g, c => ({ "+": "-", "/": "_", "=": "" }[c]));
function idCurto(n = 8) {
  const abc = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, b => abc[b % abc.length]).join("");
}

async function hashPassword(password, salt) {
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100_000 },
    chave, 256
  );
  return b64(bits);
}
function igual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// ---------- Código de recuperação ----------
// 12 caracteres sem letras ambíguas (≈60 bits), mostrado como XXXX-XXXX-XXXX.
function novoCodigo() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const c = Array.from(bytes, b => abc[b % abc.length]).join("");
  return `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`;
}
const normalizarCodigo = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

async function guardarCodigo(db, userId) {
  const codigo = novoCodigo();
  const salt = aleatorio(16);
  const hash = await hashPassword(normalizarCodigo(codigo), salt);
  await db.prepare("UPDATE users SET recup_hash = ?, recup_salt = ? WHERE id = ?").bind(hash, salt, userId).run();
  return codigo;
}

const passwordValida = p => typeof p === "string" && p.length >= 6 && p.length <= 200;

async function criarSessao(db, userId) {
  const token = aleatorio(32);
  await db.prepare("INSERT INTO sessions (token, user_id, expira) VALUES (?, ?, ?)")
    .bind(token, userId, Date.now() + SESSAO_DIAS * 86400000).run();
  return token;
}

async function utilizadorDoPedido(request, db) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  return db.prepare(
    "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expira > ?"
  ).bind(token, Date.now()).first();
}

// Extrai números para o ranking a partir do estado enviado pelo browser.
function resumo(estado) {
  const prog = estado && typeof estado.prog === "object" ? estado.prog : {};
  let dominadas = 0, respostas = 0;
  for (const r of Object.values(prog)) {
    if (!r || typeof r !== "object") continue;
    if ((r.caixa | 0) >= 3) dominadas++;
    respostas += (r.certas | 0) + (r.erradas | 0);
  }
  // Nomes certos no mapa do mundo também dão XP; contam como respostas para o limite.
  const mapaNomes = Math.max(0, Math.min(estado?.mapaNomes | 0, 1_000_000));
  const xp = Math.max(0, Math.min(estado?.xp | 0, (respostas + mapaNomes) * XP_MAX_POR_RESPOSTA));
  const streak = Math.max(0, Math.min(estado?.streak | 0, 10000));
  const ultimoDia = typeof estado?.ultimoDia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(estado.ultimoDia) ? estado.ultimoDia : null;
  return { xp, dominadas, respostas, mapaNomes, streak, ultimoDia };
}

// Resumo pequeno do que a pessoa faz no site (para as estatísticas do admin), guardado na coluna
// `stats` para não ser preciso ler o progresso inteiro de cada conta.
const num = (v, max = 1e9) => Math.max(0, Math.min(Math.floor(Number(v) || 0), max));
const CHAVE_OK = /^[a-z0-9-]{1,30}$/;
function estatisticasDe(estado) {
  const uso = {};
  for (const [m, v] of Object.entries(estado?.uso && typeof estado.uso === "object" ? estado.uso : {}).slice(0, 80)) {
    if (!CHAVE_OK.test(m) || !v || typeof v !== "object") continue;
    uso[m] = { v: num(v.v), r: num(v.r), c: num(v.c), xp: num(v.xp), ms: num(v.ms, 1e12),
               u: typeof v.u === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.u) ? v.u : null };
  }
  const areas = {};
  for (const [a, v] of Object.entries(estado?.areas && typeof estado.areas === "object" ? estado.areas : {}).slice(0, 40)) {
    if (!CHAVE_OK.test(a) || !v || typeof v !== "object") continue;
    areas[a] = { r: num(v.r), c: num(v.c), d: num(v.d) };
  }
  const dias = {};
  const chavesDias = Object.keys(estado?.dias && typeof estado.dias === "object" ? estado.dias : {})
    .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-180);
  for (const d of chavesDias) { const v = estado.dias[d] || {}; dias[d] = { r: num(v.r), c: num(v.c), xp: num(v.xp) }; }
  const conquistas = estado?.conquistas && typeof estado.conquistas === "object" ? Object.keys(estado.conquistas).length : 0;
  const licoes = estado?.licoes && typeof estado.licoes === "object" ? Object.keys(estado.licoes).length : 0;
  return JSON.stringify({ uso, areas, dias, conquistas, licoes, melhor: num(estado?.melhor, 10000) });
}

const ehAdmin = (env, u) => !!u && String(env.ADMINS || "").split(",").map(n => n.trim().toLowerCase()).filter(Boolean)
  .includes(String(u.nome).toLowerCase());

// Email opcional: guardado em minúsculas; "" ou ausente → null.
const normalizarEmail = e => (typeof e === "string" ? e.trim().toLowerCase() : "") || null;
const emailValido = e => e === null || (e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
async function emailOcupado(db, email, excetoId = 0) {
  if (!email) return false;
  return !!(await db.prepare("SELECT id FROM users WHERE email = ? AND id != ?").bind(email, excetoId).first());
}

const validarNome = nome => typeof nome === "string" && /^[\p{L}\p{N}_.\- ]{3,20}$/u.test(nome.trim());

async function lerJson(request) {
  try { return await request.json(); } catch { return null; }
}

async function resultadosDesafio(db, id) {
  const { results } = await db.prepare(
    "SELECT nome, certas, total, tempo_ms FROM desafio_resultados WHERE desafio_id = ? ORDER BY certas DESC, tempo_ms ASC, criado_em ASC LIMIT 200"
  ).bind(id).all();
  return results;
}

// ---------- Rotas ----------
export async function onRequest({ request, env, params }) {
  if (!env.DB) return erro("Base de dados D1 não configurada (falta a ligação 'DB').", 500);
  const db = env.DB;
  await garantirSchema(db);

  const partes = (Array.isArray(params.path) ? params.path : [params.path]).filter(Boolean);
  const rota = partes.join("/");
  const m = request.method;

  try {
    // ----- Contas -----
    if (rota === "register" && m === "POST") {
      const body = await lerJson(request);
      const nome = body?.nome?.trim();
      const password = body?.password;
      if (!validarNome(nome)) return erro("O nome deve ter 3 a 20 caracteres (letras, números, espaço, _ . -).");
      if (!passwordValida(password)) return erro("A palavra-passe deve ter pelo menos 6 caracteres.");
      const email = normalizarEmail(body?.email);
      if (!emailValido(email)) return erro("Esse email não parece válido. Confirma-o ou deixa o campo vazio.");
      if (await emailOcupado(db, email)) return erro("Esse email já está noutra conta.", 409);
      const existe = await db.prepare("SELECT id FROM users WHERE nome = ?").bind(nome).first();
      if (existe) return erro("Esse nome já está ocupado.", 409);

      const estado = body.estado && typeof body.estado === "object" ? body.estado : {};
      const texto = JSON.stringify(estado);
      if (texto.length > MAX_ESTADO_BYTES) return erro("Progresso demasiado grande.", 413);
      const r = resumo(estado);
      const salt = aleatorio(16);
      const hash = await hashPassword(password, salt);
      const agora = Date.now();
      const res = await db.prepare(
        `INSERT INTO users (nome, email, pass_hash, pass_salt, estado, xp, dominadas, respostas, mapa_nomes, streak, ultimo_dia, xp_semana, semana, criado_em, atualizado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(nome, email, hash, salt, texto, r.xp, r.dominadas, r.respostas, r.mapaNomes, r.streak, r.ultimoDia, r.xp, semanaAtual(), agora, agora).run();
      const token = await criarSessao(db, res.meta.last_row_id);
      const codigo = await guardarCodigo(db, res.meta.last_row_id);
      return json({ token, nome, codigo });
    }

    if (rota === "login" && m === "POST") {
      const body = await lerJson(request);
      const u = await db.prepare("SELECT * FROM users WHERE nome = ?").bind(body?.nome?.trim() || "").first();
      if (!u || !igual(await hashPassword(String(body?.password || ""), u.pass_salt), u.pass_hash))
        return erro("Nome ou palavra-passe errados.", 401);
      const token = await criarSessao(db, u.id);
      await db.prepare("DELETE FROM sessions WHERE user_id = ? AND expira < ?").bind(u.id, Date.now()).run();
      return json({ token, nome: u.nome, estado: JSON.parse(u.estado || "{}") });
    }

    if (rota === "logout" && m === "POST") {
      const auth = request.headers.get("authorization") || "";
      if (auth.startsWith("Bearer ")) await db.prepare("DELETE FROM sessions WHERE token = ?").bind(auth.slice(7)).run();
      return json({ ok: true });
    }

    // ----- Recuperar e gerir a conta -----
    if (rota === "recuperar" && m === "POST") {
      const body = await lerJson(request);
      const u = await db.prepare("SELECT * FROM users WHERE nome = ?").bind(body?.nome?.trim() || "").first();
      const codigo = normalizarCodigo(body?.codigo);
      const ok = u && u.recup_hash && codigo.length === 12 &&
        igual(await hashPassword(codigo, u.recup_salt), u.recup_hash);
      if (!ok) return erro("Nome ou código de recuperação errados.", 401);
      if (!passwordValida(body?.nova)) return erro("A nova palavra-passe deve ter pelo menos 6 caracteres.");
      const salt = aleatorio(16);
      await db.prepare("UPDATE users SET pass_hash = ?, pass_salt = ?, atualizado = ? WHERE id = ?")
        .bind(await hashPassword(body.nova, salt), salt, Date.now(), u.id).run();
      await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id).run(); // termina sessões antigas
      const token = await criarSessao(db, u.id);
      const novo = await guardarCodigo(db, u.id); // o código usado deixa de valer
      return json({ token, nome: u.nome, estado: JSON.parse(u.estado || "{}"), codigo: novo });
    }

    if (partes[0] === "conta") {
      const u = await utilizadorDoPedido(request, db);
      if (!u) return erro("Sessão inválida. Entra outra vez.", 401);
      if (partes.length === 1 && m === "GET") return json({ nome: u.nome, email: u.email || null, tem_codigo: !!u.recup_hash, admin: ehAdmin(env, u) });
      const body = await lerJson(request);
      if (partes[1] === "password" && m === "POST") {
        if (!igual(await hashPassword(String(body?.atual || ""), u.pass_salt), u.pass_hash)) return erro("A palavra-passe atual está errada.", 401);
        if (!passwordValida(body?.nova)) return erro("A nova palavra-passe deve ter pelo menos 6 caracteres.");
        const salt = aleatorio(16);
        await db.prepare("UPDATE users SET pass_hash = ?, pass_salt = ?, atualizado = ? WHERE id = ?")
          .bind(await hashPassword(body.nova, salt), salt, Date.now(), u.id).run();
        return json({ ok: true });
      }
      if (partes[1] === "email" && m === "POST") {
        if (!igual(await hashPassword(String(body?.password || ""), u.pass_salt), u.pass_hash)) return erro("Palavra-passe errada.", 401);
        const email = normalizarEmail(body?.email);
        if (!emailValido(email)) return erro("Esse email não parece válido.");
        if (await emailOcupado(db, email, u.id)) return erro("Esse email já está noutra conta.", 409);
        await db.prepare("UPDATE users SET email = ?, atualizado = ? WHERE id = ?").bind(email, Date.now(), u.id).run();
        return json({ email });
      }
      if (partes[1] === "codigo" && m === "POST") {
        if (!igual(await hashPassword(String(body?.password || ""), u.pass_salt), u.pass_hash)) return erro("Palavra-passe errada.", 401);
        return json({ codigo: await guardarCodigo(db, u.id) });
      }
    }

    // ----- Progresso -----
    if (rota === "progress") {
      const u = await utilizadorDoPedido(request, db);
      if (!u) return erro("Sessão inválida. Entra outra vez.", 401);
      if (m === "GET") return json({ nome: u.nome, estado: JSON.parse(u.estado || "{}") });
      if (m === "PUT") {
        const body = await lerJson(request);
        const estado = body?.estado;
        if (!estado || typeof estado !== "object") return erro("Progresso inválido.");
        const texto = JSON.stringify(estado);
        if (texto.length > MAX_ESTADO_BYTES) return erro("Progresso demasiado grande.", 413);
        const r = resumo(estado);

        // XP ganho desde a última gravação conta para a semana atual.
        const novasRespostas = Math.max(0, (r.respostas + r.mapaNomes) - (u.respostas + (u.mapa_nomes | 0)));
        const ganho = Math.min(Math.max(0, r.xp - u.xp), novasRespostas * XP_MAX_POR_RESPOSTA);
        const sem = semanaAtual();
        const xpSemana = (u.semana === sem ? u.xp_semana : 0) + ganho;

        await db.prepare(
          `UPDATE users SET estado = ?, xp = ?, dominadas = ?, respostas = ?, mapa_nomes = ?, streak = ?, ultimo_dia = ?,
                            xp_semana = ?, semana = ?, stats = ?, atualizado = ? WHERE id = ?`
        ).bind(texto, r.xp, r.dominadas, r.respostas, r.mapaNomes, r.streak, r.ultimoDia, xpSemana, sem, estatisticasDe(estado), Date.now(), u.id).run();
        return json({ ok: true, ...r, xp_semana: xpSemana });
      }
    }

    // ----- Estatísticas do site (só para as contas em ADMINS) -----
    if (rota === "admin/estatisticas" && m === "GET") {
      const u = await utilizadorDoPedido(request, db);
      if (!u) return erro("Sessão inválida. Entra outra vez.", 401);
      if (!ehAdmin(env, u)) return erro("Esta página é só para quem gere o site.", 403);
      // Contas que ainda não gravaram desde que há estatísticas: calcula-se a partir do progresso (aos poucos).
      const { results: faltam } = await db.prepare("SELECT id, estado FROM users WHERE stats IS NULL LIMIT 40").all();
      if (faltam.length) {
        await db.batch(faltam.map(x => {
          let est = {};
          try { est = JSON.parse(x.estado || "{}"); } catch (_) {}
          return db.prepare("UPDATE users SET stats = ? WHERE id = ?").bind(estatisticasDe(est), x.id);
        }));
      }
      const sem = semanaAtual();
      const { results } = await db.prepare(
        `SELECT nome, xp, dominadas, respostas, mapa_nomes, streak, ultimo_dia, criado_em, atualizado, stats,
                CASE WHEN semana = ? THEN xp_semana ELSE 0 END AS xp_semana
         FROM users ORDER BY atualizado DESC LIMIT 2000`
      ).bind(sem).all();
      return json({ semana: sem, agora: Date.now(), por_calcular: Math.max(0, faltam.length === 40 ? 1 : 0),
        utilizadores: results.map(x => {
          let st = null;
          try { st = x.stats ? JSON.parse(x.stats) : null; } catch (_) {}
          const { stats, ...resto } = x;
          return { ...resto, stats: st };
        }) });
    }

    // ----- Ranking -----
    if (rota === "leaderboard" && m === "GET") {
      const url = new URL(request.url);
      const semanal = url.searchParams.get("periodo") === "semana";
      const ordem = url.searchParams.get("ordem");
      const sem = semanaAtual();
      const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const col = semanal ? "xp_semana_atual" : ({ dominadas: "dominadas", streak: "streak_ativo" }[ordem] || "xp");
      const { results } = await db.prepare(
        `SELECT nome, xp, dominadas, respostas,
                CASE WHEN ultimo_dia >= ? THEN streak ELSE 0 END AS streak_ativo,
                CASE WHEN semana = ? THEN xp_semana ELSE 0 END AS xp_semana_atual
         FROM users WHERE (respostas > 0 OR mapa_nomes > 0) ${semanal ? "AND semana = ? AND xp_semana > 0" : ""}
         ORDER BY ${col} DESC, xp DESC, atualizado ASC LIMIT 100`
      ).bind(...(semanal ? [ontem, sem, sem] : [ontem, sem])).all();
      return json({
        periodo: semanal ? "semana" : "sempre",
        semana: sem,
        top: results.map(r => ({ nome: r.nome, xp: r.xp, dominadas: r.dominadas, respostas: r.respostas,
                                 streak: r.streak_ativo, xp_semana: r.xp_semana_atual })),
      });
    }

    // ----- Desafios -----
    if (partes[0] === "desafio") {
      if (partes.length === 1 && m === "POST") {
        const body = await lerJson(request);
        const u = await utilizadorDoPedido(request, db);
        const criador = u ? u.nome : body?.nome?.trim();
        if (!validarNome(criador)) return erro("Escolhe um nome com 3 a 20 caracteres.");
        const perguntas = body?.perguntas;
        const valida = Array.isArray(perguntas) && perguntas.length >= 5 && perguntas.length <= 20 &&
          perguntas.every(p => p && typeof p.id === "string" && p.id.length <= 20 && Array.isArray(p.opcoes) &&
            p.opcoes.length >= 2 && p.opcoes.length <= 4 && p.opcoes.every(o => typeof o === "string" && o.length <= 200));
        if (!valida) return erro("Desafio inválido.");
        const cat = typeof body.cat === "string" ? body.cat.slice(0, 30) : null;
        const lista = perguntas.map(p => ({ id: p.id, opcoes: p.opcoes }));
        let id;
        for (let i = 0; i < 5; i++) {
          id = idCurto();
          const r = await db.prepare("INSERT OR IGNORE INTO desafios (id, criador, cat, perguntas, criado_em) VALUES (?, ?, ?, ?, ?)")
            .bind(id, criador, cat, JSON.stringify(lista), Date.now()).run();
          if (r.meta.changes) break;
        }
        return json({ id, criador });
      }

      const id = partes[1];
      if (!id || !/^[A-Za-z0-9]{4,16}$/.test(id)) return erro("Desafio não encontrado.", 404);
      const d = await db.prepare("SELECT * FROM desafios WHERE id = ?").bind(id).first();
      if (!d) return erro("Desafio não encontrado.", 404);

      if (partes.length === 2 && m === "GET") {
        return json({
          desafio: { id: d.id, criador: d.criador, cat: d.cat, perguntas: JSON.parse(d.perguntas), criado_em: d.criado_em },
          resultados: await resultadosDesafio(db, id),
        });
      }

      if (partes[2] === "resultado" && m === "POST") {
        const body = await lerJson(request);
        const u = await utilizadorDoPedido(request, db);
        const nome = u ? u.nome : body?.nome?.trim();
        if (!validarNome(nome)) return erro("Escolhe um nome com 3 a 20 caracteres.");
        const total = JSON.parse(d.perguntas).length;
        const certas = Number.isInteger(body?.certas) ? Math.max(0, Math.min(body.certas, total)) : null;
        const tempo = Number.isFinite(body?.tempo_ms) ? Math.max(0, Math.min(Math.round(body.tempo_ms), 3_600_000)) : null;
        if (certas === null || tempo === null) return erro("Resultado inválido.");
        const r = await db.prepare(
          "INSERT OR IGNORE INTO desafio_resultados (desafio_id, nome, certas, total, tempo_ms, criado_em) VALUES (?, ?, ?, ?, ?, ?)"
        ).bind(id, nome, certas, total, tempo, Date.now()).run();
        return json({ ok: true, jaJogou: !r.meta.changes, nome, resultados: await resultadosDesafio(db, id) });
      }
    }

    // ----- Desafio do dia -----
    // O primeiro a abrir o desafio de hoje envia as perguntas; os seguintes recebem as mesmas.
    if (rota === "diario" && m === "POST") {
      const body = await lerJson(request);
      const dia = typeof body?.dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dia) ? body.dia : null;
      const perto = [-1, 0, 1].map(k => new Date(Date.now() + k * 86400000).toISOString().slice(0, 10));
      if (!dia || !perto.includes(dia)) return erro("Dia inválido.");
      const perguntas = body?.perguntas;
      const valida = Array.isArray(perguntas) && perguntas.length === 10 &&
        perguntas.every(p => p && typeof p.id === "string" && p.id.length <= 20 && Array.isArray(p.opcoes) &&
          p.opcoes.length >= 2 && p.opcoes.length <= 4 && p.opcoes.every(o => typeof o === "string" && o.length <= 200));
      if (!valida) return erro("Desafio inválido.");
      const id = "D" + dia.replace(/-/g, "");
      await db.prepare("INSERT OR IGNORE INTO desafios (id, criador, cat, perguntas, criado_em) VALUES (?, 'Desafio do dia', NULL, ?, ?)")
        .bind(id, JSON.stringify(perguntas.map(p => ({ id: p.id, opcoes: p.opcoes }))), Date.now()).run();
      return json({ id });
    }

    // ----- Duelo em direto -----
    // Cada pergunta dura DUELO_PERGUNTA ms e depois mostra-se o resultado durante DUELO_PAUSA ms.
    // O relógio é o do servidor: os telemóveis acertam-se pelo "agora" de cada resposta.
    if (partes[0] === "duelo") {
      const DUELO_PERGUNTA = 15000, DUELO_PAUSA = 4000, MAX_JOGADORES = 8;
      const agora = Date.now();
      if (partes.length === 1 && m === "POST") {
        await db.prepare("DELETE FROM duelos WHERE criado_em < ?").bind(agora - 86400000).run();
        await db.prepare("DELETE FROM duelo_jogadores WHERE duelo_id NOT IN (SELECT id FROM duelos)").run();
        await db.prepare("DELETE FROM duelo_respostas WHERE duelo_id NOT IN (SELECT id FROM duelos)").run();
        const body = await lerJson(request);
        const u = await utilizadorDoPedido(request, db);
        const nome = u ? u.nome : body?.nome?.trim();
        if (!validarNome(nome)) return erro("Escolhe um nome com 3 a 20 caracteres.");
        const perguntas = body?.perguntas;
        const valida = Array.isArray(perguntas) && perguntas.length >= 5 && perguntas.length <= 15 &&
          perguntas.every(p => p && typeof p.id === "string" && p.id.length <= 20 && Array.isArray(p.opcoes) &&
            p.opcoes.length >= 2 && p.opcoes.length <= 4 && p.opcoes.every(o => typeof o === "string" && o.length <= 200));
        if (!valida) return erro("Duelo inválido.");
        let id;
        for (let i = 0; i < 5; i++) {
          id = idCurto(6);
          const r = await db.prepare("INSERT OR IGNORE INTO duelos (id, criador, perguntas, criado_em) VALUES (?, ?, ?, ?)")
            .bind(id, nome, JSON.stringify(perguntas.map(p => ({ id: p.id, opcoes: p.opcoes }))), agora).run();
          if (r.meta.changes) break;
        }
        const chave = aleatorio(18);
        await db.prepare("INSERT INTO duelo_jogadores (duelo_id, nome, chave, entrou) VALUES (?, ?, ?, ?)").bind(id, nome, chave, agora).run();
        return json({ id, chave, nome });
      }
      const id = partes[1];
      if (!id || !/^[A-Za-z0-9]{4,16}$/.test(id)) return erro("Duelo não encontrado.", 404);
      const d = await db.prepare("SELECT * FROM duelos WHERE id = ?").bind(id).first();
      if (!d) return erro("Duelo não encontrado.", 404);
      const total = JSON.parse(d.perguntas).length;
      const jogadorDe = async chave => chave ? db.prepare("SELECT * FROM duelo_jogadores WHERE duelo_id = ? AND chave = ?").bind(id, String(chave)).first() : null;

      if (partes.length === 2 && m === "GET") {
        const { results: jogadores } = await db.prepare("SELECT nome FROM duelo_jogadores WHERE duelo_id = ? ORDER BY entrou").bind(id).all();
        const fim = d.inicio ? d.inicio + total * (DUELO_PERGUNTA + DUELO_PAUSA) : null;
        const estado = d.estado === "jogo" && fim && agora >= fim ? "fim" : d.estado;
        // Só se mostram as respostas das perguntas já fechadas (para ninguém copiar).
        const fechadas = d.inicio ? Math.floor((agora - d.inicio + DUELO_PAUSA) / (DUELO_PERGUNTA + DUELO_PAUSA)) : 0;
        const { results: respostas } = await db.prepare("SELECT idx, nome, opcao, certo, t FROM duelo_respostas WHERE duelo_id = ? AND idx < ? ORDER BY t").bind(id, Math.max(0, fechadas)).all();
        const { results: respondidas } = await db.prepare("SELECT idx, nome FROM duelo_respostas WHERE duelo_id = ? AND idx >= ?").bind(id, Math.max(0, fechadas)).all();
        return json({ id, criador: d.criador, estado, agora, inicio: d.inicio, duracao: DUELO_PERGUNTA, pausa: DUELO_PAUSA, total,
          perguntas: d.estado === "espera" ? null : JSON.parse(d.perguntas), jogadores: jogadores.map(j => j.nome), respostas, respondidas });
      }
      const body = await lerJson(request);
      if (partes[2] === "entrar" && m === "POST") {
        const u = await utilizadorDoPedido(request, db);
        const nome = u ? u.nome : body?.nome?.trim();
        if (!validarNome(nome)) return erro("Escolhe um nome com 3 a 20 caracteres.");
        if (d.estado !== "espera") return erro("Este duelo já começou.", 409);
        const ja = await db.prepare("SELECT nome FROM duelo_jogadores WHERE duelo_id = ? AND nome = ?").bind(id, nome).first();
        if (ja) return erro("Já há alguém com esse nome neste duelo. Escolhe outro.", 409);
        const n = await db.prepare("SELECT COUNT(*) AS n FROM duelo_jogadores WHERE duelo_id = ?").bind(id).first();
        if (n.n >= MAX_JOGADORES) return erro("Este duelo já está cheio.", 409);
        const chave = aleatorio(18);
        await db.prepare("INSERT INTO duelo_jogadores (duelo_id, nome, chave, entrou) VALUES (?, ?, ?, ?)").bind(id, nome, chave, agora).run();
        return json({ chave, nome });
      }
      if (partes[2] === "comecar" && m === "POST") {
        const j = await jogadorDe(body?.chave);
        if (!j || j.nome.toLowerCase() !== d.criador.toLowerCase()) return erro("Só quem criou o duelo o pode começar.", 403);
        const n = await db.prepare("SELECT COUNT(*) AS n FROM duelo_jogadores WHERE duelo_id = ?").bind(id).first();
        if (n.n < 2) return erro("É preciso pelo menos mais uma pessoa.");
        await db.prepare("UPDATE duelos SET estado = 'jogo', inicio = ? WHERE id = ? AND estado = 'espera'").bind(agora + 4000, id).run();
        return json({ ok: true });
      }
      if (partes[2] === "responder" && m === "POST") {
        const j = await jogadorDe(body?.chave);
        if (!j) return erro("Não estás neste duelo.", 403);
        const idx = Number.isInteger(body?.idx) ? body.idx : -1;
        if (d.estado !== "jogo" || !d.inicio || idx < 0 || idx >= total) return erro("Resposta fora de tempo.", 409);
        const abre = d.inicio + idx * (DUELO_PERGUNTA + DUELO_PAUSA);
        if (agora < abre - 500 || agora > abre + DUELO_PERGUNTA + 1500) return erro("Resposta fora de tempo.", 409);
        const opcao = Number.isInteger(body?.opcao) ? Math.max(-1, Math.min(body.opcao, 3)) : -1;
        await db.prepare("INSERT OR IGNORE INTO duelo_respostas (duelo_id, idx, nome, opcao, certo, t) VALUES (?, ?, ?, ?, ?, ?)")
          .bind(id, idx, j.nome, opcao, body?.certo ? 1 : 0, agora).run();
        return json({ ok: true, t: agora });
      }
    }

    // ----- Mudança de domínio -----
    // O domínio antigo envia o que tem no navegador (progresso e sessão) e recebe um código de uso único;
    // o domínio novo vai buscá-lo com esse código. Os dois domínios usam a mesma base de dados.
    if (partes[0] === "transferencia") {
      await db.prepare("DELETE FROM transferencias WHERE expira < ?").bind(Date.now()).run();
      if (partes.length === 1 && m === "POST") {
        const body = await lerJson(request);
        if (!body?.dados || typeof body.dados !== "object") return erro("Dados inválidos.");
        const texto = JSON.stringify(body.dados);
        if (texto.length > MAX_ESTADO_BYTES + 10_000) return erro("Progresso demasiado grande.", 413);
        const id = aleatorio(24);
        await db.prepare("INSERT INTO transferencias (id, dados, expira) VALUES (?, ?, ?)")
          .bind(id, texto, Date.now() + 15 * 60000).run();
        return json({ id });
      }
      if (partes.length === 2 && m === "GET") {
        const t = await db.prepare("DELETE FROM transferencias WHERE id = ? RETURNING dados").bind(partes[1]).first();
        if (!t) return erro("Esta transferência já foi usada ou expirou.", 404);
        return json({ dados: JSON.parse(t.dados) });
      }
    }

    return erro("Rota não encontrada.", 404);
  } catch (e) {
    return erro("Erro no servidor: " + (e?.message || e), 500);
  }
}
