-- Esquema da base de dados D1 (SQLite).
-- A API também cria estas tabelas automaticamente no primeiro pedido.

CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nome       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  pass_hash  TEXT NOT NULL,
  pass_salt  TEXT NOT NULL,
  estado     TEXT NOT NULL DEFAULT '{}',
  xp         INTEGER NOT NULL DEFAULT 0,
  dominadas  INTEGER NOT NULL DEFAULT 0,
  respostas  INTEGER NOT NULL DEFAULT 0,
  streak     INTEGER NOT NULL DEFAULT 0,
  ultimo_dia TEXT,
  criado_em  INTEGER NOT NULL,
  atualizado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expira     INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_xp ON users(xp DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
