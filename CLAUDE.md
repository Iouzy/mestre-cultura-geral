# Mestre da Cultura Geral — notas para o Claude

Site de quiz em português de Portugal (Cloudflare Pages + D1). Ver o README para a estrutura completa.
Escreve sempre em português de Portugal (código, comentários, textos do site e commits).

## Como está organizado
- `public/js/app.js`: lógica principal, router (`rota()`), progresso (`estado`), sincronização, XP (`registar`, `ganharXP`).
- `public/js/jogos.js`: página de jogos e todos os jogos (`JOGOS`, `novoJogo`, `iniciarRondas`, `ganharXpJogo`).
- `public/js/mapa.js`: mapa do mundo.
- `public/js/admin.js`: página **Estatísticas do site** (`#/admin`).
- `functions/api/[[path]].js`: API (contas, progresso, ranking, desafios, duelos, estatísticas).
- Ao mudar ficheiros em `public/`, atualizar a lista e subir a versão `CACHE` em `public/sw.js`.

## XP (estado atual)
- Perguntas normais: 12 a 22 XP por certa (sobe com a caixa de repetição), 1 por errada.
- Jogos: 5 a 12 XP por certa (definido em `jogos.js`: `xp:` de cada jogo ou `ganharXpJogo(n)`; por omissão 10).
- Mapa do mundo, Escreve todos e Tabela dos 118: 2 XP por nome, cada nome só uma vez por semana, + bónus por completar.
- Modo festa: 0 XP (de propósito).
- O servidor aceita no máximo 22 XP por resposta (`XP_MAX_POR_RESPOSTA`); XP de jogos tem de passar por `ganharXP(n, unidades)` para contar.

## Estatísticas do site (`#/admin`)
- Só para contas na variável `ADMINS` do Cloudflare Pages (nomes separados por vírgulas). Se ainda não estiver criada, a página dá 403.
- O navegador conta o uso por modo em `estado.uso[modo] = { v, r, c, xp, ms, u }` (`abrirUso`/`fecharUso`/`anotarUso` em `app.js`)
  e as áreas em `estado.areas` (calculado antes de enviar o progresso).
- O servidor guarda um resumo na coluna `stats` (função `estatisticasDe`) e serve-o em `GET /api/admin/estatisticas`.
- Jogos novos: dar um `modo` em `novoJogo({ modo: "..." })`/`novaSessao({ modo })` (ou `cfg.id` nos jogos por rondas) e,
  se o id não estiver em `JOGOS`, juntar o nome a `NOMES_MODOS` em `admin.js`.

## Testar localmente
```bash
npx wrangler pages dev public --d1 DB=local --binding ADMINS=Louzy
```
Atenção nos testes com Playwright: depois de pôr a conta no localStorage, usar `page.reload()` (mudar só o `#` não recarrega).
