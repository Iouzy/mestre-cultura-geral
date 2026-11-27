// API do Mestre da Cultura Geral — Cloudflare Pages Functions + D1.
// Precisa de uma ligação D1 chamada "DB" (Settings → Bindings no Cloudflare Pages).
//
//   POST /api/register     { nome, password }        → { token, nome }
//   POST /api/login        { nome, password }        → { token, nome, estado }
//   POST /api/logout       (Bearer)                  → { ok }
//   GET  /api/progress     (Bearer)                  → { nome, estado }
//   PUT  /api/progress     (Bearer) { estado }       → { ok }
//   GET  /api/leaderboard  ?ordem=xp|dominadas|streak → { top: [...] }

const SESSAO_DIAS = 90;
const MAX_ESTADO_BYTES = 400_000;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL UNIQUE COLLATE NOCASE,
    pass_hash TEXT NOT NULL, pass_salt TEXT NOT NULL, estado TEXT NOT NULL DEFAULT '{}',
    xp INTEGER NOT NULL DEFAULT 0, dominadas INTEGER NOT NULL DEFAULT 0, respostas INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0, ultimo_dia TEXT, criado_em INTEGER NOT NULL, atualizado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expira INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_users_xp ON users(xp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
];

let schemaPronto = false;
async function garantirSchema(db) {
  if (schemaPronto) return;
  await db.batch(SCHEMA.map(s => db.prepare(s)));
  schemaPronto = true;
}

const json = (dados, status = 200) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const erro = (msg, status = 400) => json({ erro: msg }, status);

// ---------- Palavras-passe (PBKDF2-SHA256) ----------
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const aleatorio = n => b64(crypto.getRandomValues(new Uint8Array(n)).buffer).replace(/[+/=]/g, c => ({ "+": "-", "/": "_", "=": "" }[c]));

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

// Extrai números para a leaderboard a partir do estado enviado pelo browser.
function resumo(estado) {
  const prog = estado && typeof estado.prog === "object" ? estado.prog : {};
  let dominadas = 0, respostas = 0;
  for (const r of Object.values(prog)) {
    if (!r || typeof r !== "object") continue;
    if ((r.caixa | 0) >= 3) dominadas++;
    respostas += (r.certas | 0) + (r.erradas | 0);
  }
  // Limite de sanidade: no máximo ~20 XP por resposta.
  const xp = Math.max(0, Math.min(estado?.xp | 0, respostas * 22));
  const streak = Math.max(0, Math.min(estado?.streak | 0, 10000));
  const ultimoDia = typeof estado?.ultimoDia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(estado.ultimoDia) ? estado.ultimoDia : null;
  return { xp, dominadas, respostas, streak, ultimoDia };
}

function validarNome(nome) {
  return typeof nome === "string" && /^[\p{L}\p{N}_.\- ]{3,20}$/u.test(nome.trim());
}

async function lerJson(request) {
  try { return await request.json(); } catch { return null; }
}

// ---------- Rotas ----------
export async function onRequest({ request, env, params }) {
  if (!env.DB) return erro("Base de dados D1 não configurada (falta a ligação 'DB').", 500);
  const db = env.DB;
  await garantirSchema(db);

  const rota = (Array.isArray(params.path) ? params.path : [params.path]).filter(Boolean).join("/");
  const m = request.method;

  try {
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
        `INSERT INTO users (nome, pass_hash, pass_salt, estado, xp, dominadas, respostas, streak, ultimo_dia, criado_em, atualizado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(nome, hash, salt, texto, r.xp, r.dominadas, r.respostas, r.streak, r.ultimoDia, agora, agora).run();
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
        await db.prepare(
          "UPDATE users SET estado = ?, xp = ?, dominadas = ?, respostas = ?, streak = ?, ultimo_dia = ?, atualizado = ? WHERE id = ?"
        ).bind(texto, r.xp, r.dominadas, r.respostas, r.streak, r.ultimoDia, Date.now(), u.id).run();
        return json({ ok: true, ...r });
      }
    }

    if (rota === "leaderboard" && m === "GET") {
      const ordem = new URL(request.url).searchParams.get("ordem");
      const col = { dominadas: "dominadas", streak: "streak_ativo" }[ordem] || "xp";
      // Sequência só conta se jogou hoje ou ontem (UTC).
      const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const { results } = await db.prepare(
        `SELECT nome, xp, dominadas, respostas,
                CASE WHEN ultimo_dia >= ? THEN streak ELSE 0 END AS streak_ativo
         FROM users WHERE respostas > 0
         ORDER BY ${col} DESC, xp DESC, atualizado ASC LIMIT 100`
      ).bind(ontem).all();
      return json({ ordem: col, top: results.map(r => ({ ...r, streak: r.streak_ativo, streak_ativo: undefined })) });
    }

    return erro("Rota não encontrada.", 404);
  } catch (e) {
    return erro("Erro no servidor: " + (e?.message || e), 500);
  }
}
