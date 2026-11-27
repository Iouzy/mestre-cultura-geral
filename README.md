# 🧠 Mestre da Cultura Geral

Site para aprender **tudo**: geografia, capitais, história, ciências, corpo humano, animais, pessoas famosas, arte e literatura, entretenimento, desporto, psicologia, psiquiatria e Portugal.

## Como funciona
- **Repetição espaçada (Leitner):** acertas → a pergunta volta daqui a 1, 3, 7, 16, 35, 90 dias. Erras → volta ao início.
- **Modos:** Quiz, Treino intenso, Cartões de estudo, Ler tudo (apontamentos), Treino do dia, Relâmpago 60s, Mistura de tudo.
- **XP, níveis, títulos e 🔥 sequência de dias.** O progresso fica guardado no navegador.
- Atalhos: `1`–`4` para responder, `Enter` para avançar, `Espaço` para virar cartões.

## Usar
Abre o `index.html` no navegador — não precisa de instalar nada. Ou ativa o GitHub Pages (Settings → Pages → branch `main`).

## Acrescentar conteúdo
Tudo está em `js/data.js`:
- `TABELAS` — listas de pares (ex.: país → capital) que geram perguntas automaticamente nos dois sentidos.
- `QUESTOES` — perguntas escritas à mão: `[categoria, pergunta, certa, [erradas], explicação]`.
