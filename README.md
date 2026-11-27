# 🧠 Mestre da Cultura Geral

Site para aprender **tudo**: geografia, capitais, história, ciências, corpo humano, animais, pessoas famosas, arte e literatura, entretenimento, desporto, psicologia, psiquiatria e Portugal.

## Funcionalidades
- **786 perguntas** em 12 áreas, com explicação em cada resposta.
- **Repetição espaçada (Leitner):** acertas → volta daqui a 1, 3, 7, 16, 35, 90 dias. Erras → volta ao início.
- **Modos:** Quiz, Treino intenso, Cartões de estudo, Ler tudo, Treino do dia, Relâmpago 60s, Mistura de tudo.
- **Contas** com progresso guardado na nuvem (Cloudflare D1 / SQL) — entra em qualquer dispositivo.
- **🏆 Ranking** por XP, perguntas dominadas e sequência de dias.
- Funciona também sem conta (guarda no navegador); ao criar conta, o progresso passa para a nuvem.

## Estrutura
```
public/                 site estático (HTML, CSS, JS)
  js/data.js            todas as perguntas
  js/app.js             lógica, sincronização e ranking
functions/api/[[path]].js   API (Cloudflare Pages Functions)
schema.sql              tabelas SQL (a API cria-as sozinha)
```

## Publicar no Cloudflare Pages
1. **Workers & Pages → Create → Pages → Connect to Git** → escolher este repositório.
   - Framework preset: *None* · Build command: *(vazio)* · **Build output directory: `public`**
2. **Storage & Databases → D1 → Create database** → nome `mestre-cg`.
3. No projeto Pages: **Settings → Bindings → Add → D1 database** → Variable name **`DB`** → base de dados `mestre-cg`.
4. **Deployments → Retry deployment** (para aplicar a ligação). As tabelas são criadas automaticamente.

Cada `git push` para `main` publica uma nova versão.

## Testar localmente
```bash
npx wrangler pages dev public --d1 DB=local
```

## API
| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/register` | `{nome, password, estado?}` → `{token, nome}` |
| POST | `/api/login` | `{nome, password}` → `{token, nome, estado}` |
| POST | `/api/logout` | termina a sessão |
| GET/PUT | `/api/progress` | lê/guarda o progresso (Bearer token) |
| GET | `/api/leaderboard?ordem=xp\|dominadas\|streak` | top 100 |

Palavras-passe guardadas com PBKDF2-SHA256 + salt.

## Acrescentar conteúdo
Em `public/js/data.js`:
- `TABELAS` — pares (ex.: país → capital) que geram perguntas automaticamente nos dois sentidos.
- `QUESTOES` — `[categoria, pergunta, certa, [erradas], explicação]`.
