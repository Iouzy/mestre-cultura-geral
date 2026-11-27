// API do Mestre da Cultura Geral — Cloudflare Pages Functions + D1.
// Precisa de uma ligação D1 chamada "DB" (Settings → Bindings no Cloudflare Pages).
//
//   POST /api/register                { nome, password, estado? }   → { token, nome }
//   POST /api/login                   { nome, password }            → { token, nome, estado }
//   POST /api/logout                  (Bearer)                      → { ok }
//   GET  /api/progress                (Bearer)                      → { nome, estado }
//   PUT  /api/progress                (Bearer) { estado }           → { ok, ... }
//   GET  /api/leaderboard             ?periodo=semana|sempre &ordem=xp|dominadas|streak
//   POST /api/desafio                 { nome?, cat, perguntas:[{id, opcoes}] } → { id }
//   GET  /api/desafio/:id                                           → { desafio, resultados }
//   POST /api/desafio/:id/resultado   { nome?, certas, total, tempo_ms } → { ok, resultados }

const SESSAO_DIAS = 90;
const MAX_ESTADO_BYTES = 400_000;
const XP_MAX_POR_RESPOSTA = 22;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE COLLATE NOCASE,
    pass_hash TEXT NOT NULL, pass_salt TEXT NOT NULL, estado TEXT NOT NULL DEFAULT '{}',
    xp INTEGER NOT NULL DEFAULT 0, dominadas INTEGER NOT NULL DEFAULT 0, respostas INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0, ultimo_dia TEXT,
    xp_semana INTEGER NOT NULL DEFAULT 0, semana TEXT,
    criado_em INTEGER NOT NULL, atualizado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expira INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS desafios (
    id TEXT PRIMARY KEY, criador TEXT NOT NULL, cat TEXT, perguntas TEXT NOT NULL, criado_em INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS desafio_resultados (
    desafio_id TEXT NOT NULL REFERENCES desafios(id) ON DELETE CASCADE, nome TEXT NOT NULL COLLATE NOCASE,
    certas INTEGER NOT NULL, total INTEGER NOT NULL, tempo_ms INTEGER NOT NULL, criado_em INTEGER NOT NULL,
    PRIMARY KEY (desafio_id, nome))`,
  `CREATE INDEX IF NOT EXISTS idx_users_xp ON users(xp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_users_semana ON users(semana, xp_semana DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
];
// Para bases de dados criadas antes destas colunas existirem.
const MIGRACOES = [
  `ALTER TABLE users ADD COLUMN xp_semana INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE users ADD COLUMN semana TEXT`,
];

let schemaPronto = false;
async function garantirSchema(db) {
  if (schemaPronto) return;
  await db.batch(SCHEMA.slice(0, 4).map(s => db.prepare(s)));
  for (const m of MIGRACOES) { try { await db.prepare(m).run(); } catch (_) { /* coluna já existe */ } }
  await db.batch(SCHEMA.slice(4).map(s => db.prepare(s)));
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
  const xp = Math.max(0, Math.min(estado?.xp | 0, respostas * XP_MAX_POR_RESPOSTA));
  const streak = Math.max(0, Math.min(estado?.streak | 0, 10000));
  const ultimoDia = typeof estado?.ultimoDia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(estado.ultimoDia) ? estado.ultimoDia : null;
  return { xp, dominadas, respostas, streak, ultimoDia };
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
      if (typeof password !== "string" || password.length < 6) return erro("A palavra-passe deve ter pelo menos 6 caracteres.");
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
        `INSERT INTO users (nome, pass_hash, pass_salt, estado, xp, dominadas, respostas, streak, ultimo_dia, xp_semana, semana, criado_em, atualizado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(nome, hash, salt, texto, r.xp, r.dominadas, r.respostas, r.streak, r.ultimoDia, r.xp, semanaAtual(), agora, agora).run();
      const token = await criarSessao(db, res.meta.last_row_id);
      return json({ token, nome });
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
        const novasRespostas = Math.max(0, r.respostas - u.respostas);
        const ganho = Math.min(Math.max(0, r.xp - u.xp), novasRespostas * XP_MAX_POR_RESPOSTA);
        const sem = semanaAtual();
        const xpSemana = (u.semana === sem ? u.xp_semana : 0) + ganho;

        await db.prepare(
          `UPDATE users SET estado = ?, xp = ?, dominadas = ?, respostas = ?, streak = ?, ultimo_dia = ?,
                            xp_semana = ?, semana = ?, atualizado = ? WHERE id = ?`
        ).bind(texto, r.xp, r.dominadas, r.respostas, r.streak, r.ultimoDia, xpSemana, sem, Date.now(), u.id).run();
        return json({ ok: true, ...r, xp_semana: xpSemana });
      }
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
         FROM users WHERE respostas > 0 ${semanal ? "AND semana = ? AND xp_semana > 0" : ""}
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

    return erro("Rota não encontrada.", 404);
  } catch (e) {
    return erro("Erro no servidor: " + (e?.message || e), 500);
  }
}
