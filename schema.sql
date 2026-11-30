-- Esquema da base de dados D1 (SQLite).
-- A API cria estas tabelas automaticamente no primeiro pedido — não é preciso correr isto à mão.

CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nome       TEXT NOT NULL UNIQUE COLLATE NOCASE,   -- é com o nome que se entra
  email      TEXT,                         -- opcional, em minúsculas, único quando existe
  pass_hash  TEXT NOT NULL,                -- PBKDF2-SHA256
  pass_salt  TEXT NOT NULL,
  estado     TEXT NOT NULL DEFAULT '{}',   -- progresso completo (JSON)
  xp         INTEGER NOT NULL DEFAULT 0,
  dominadas  INTEGER NOT NULL DEFAULT 0,
  respostas  INTEGER NOT NULL DEFAULT 0,
  mapa_nomes INTEGER NOT NULL DEFAULT 0,   -- nomes certos no mapa do mundo (contam para o limite de XP)
  streak     INTEGER NOT NULL DEFAULT 0,
  ultimo_dia TEXT,
  xp_semana  INTEGER NOT NULL DEFAULT 0,   -- XP ganho na semana indicada em `semana`
  semana     TEXT,                         -- segunda-feira da semana (YYYY-MM-DD, UTC)
  recup_hash TEXT,                         -- código de recuperação (PBKDF2), nunca guardado em claro
  recup_salt TEXT,
  criado_em  INTEGER NOT NULL,
  atualizado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token   TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expira  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS desafios (
  id        TEXT PRIMARY KEY,               -- código curto usado no link
  criador   TEXT NOT NULL,
  cat       TEXT,
  perguntas TEXT NOT NULL,                  -- JSON: [{id, opcoes}]
  criado_em INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS desafio_resultados (
  desafio_id TEXT NOT NULL REFERENCES desafios(id) ON DELETE CASCADE,
  nome       TEXT NOT NULL COLLATE NOCASE,
  certas     INTEGER NOT NULL,
  total      INTEGER NOT NULL,
  tempo_ms   INTEGER NOT NULL,
  criado_em  INTEGER NOT NULL,
  PRIMARY KEY (desafio_id, nome)
);

-- Mudança de domínio: progresso do navegador à espera de ser levantado no domínio novo (uso único, 15 min).
CREATE TABLE IF NOT EXISTS transferencias (
  id     TEXT PRIMARY KEY,
  dados  TEXT NOT NULL,
  expira INTEGER NOT NULL
);

-- Duelo em direto: salas com as mesmas perguntas para todos; apagam-se ao fim de um dia.
CREATE TABLE IF NOT EXISTS duelos (
  id        TEXT PRIMARY KEY,
  criador   TEXT NOT NULL,
  perguntas TEXT NOT NULL,                  -- JSON: [{id, opcoes}]
  estado    TEXT NOT NULL DEFAULT 'espera', -- espera | jogo
  inicio    INTEGER,                        -- quando abre a primeira pergunta (ms)
  criado_em INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS duelo_jogadores (
  duelo_id TEXT NOT NULL,
  nome     TEXT NOT NULL COLLATE NOCASE,
  chave    TEXT NOT NULL,                   -- segredo de cada jogador (para responder)
  entrou   INTEGER NOT NULL,
  PRIMARY KEY (duelo_id, nome)
);
CREATE TABLE IF NOT EXISTS duelo_respostas (
  duelo_id TEXT NOT NULL,
  idx      INTEGER NOT NULL,
  nome     TEXT NOT NULL COLLATE NOCASE,
  opcao    INTEGER NOT NULL,
  certo    INTEGER NOT NULL,
  t        INTEGER NOT NULL,                -- hora do servidor (quem acerta primeiro ganha o ponto)
  PRIMARY KEY (duelo_id, idx, nome)
);

CREATE INDEX IF NOT EXISTS idx_users_xp ON users(xp DESC);
CREATE INDEX IF NOT EXISTS idx_users_semana ON users(semana, xp_semana DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL;
