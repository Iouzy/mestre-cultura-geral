# Plano: redesenho profissional do Mestre da Cultura Geral

> **Estado: concluído.** O novo `app.js`, `index.html` e `style.css` já estão em `public/` e passaram todos os testes da secção 5.
> A pasta `redesenho/` foi removida. Este documento fica como referência das decisões de design e das regras a manter.

---

## 1. Ponto da situação

### O que está online e funciona (não estragar)
- Site em **Cloudflare Pages** (`https://mestre-cg.pages.dev`), publicado automaticamente a cada `git push` para `main`.
  - Pasta de saída: `public/`. Há um `index.html` na raiz que redireciona para `/public/`, para funcionar com qualquer configuração.
  - Base de dados **D1** ligada com o nome `DB`. As tabelas criam-se sozinhas (`functions/api/[[path]].js`).
- Funcionalidades: contas, progresso na nuvem, recuperação de conta com código, ranking semanal e de sempre, desafios por link, lições (modo Aprender), quiz, cartões, "ler tudo", treino do dia, relâmpago e repetição espaçada (Leitner).
- **Conteúdo:** 2805 perguntas em 15 áreas, **todas com explicação/contexto**.
  - `public/js/data.js` e `data2.js`: perguntas e tabelas.
  - `contexto-1/2/3.js`: o "porquê" de cada item das tabelas.
  - `factos.js`: frase de facto por tema e junção dos contextos.

### O que ficou a meio (o redesenho)
O utilizador pediu: **"transforma isto num bom site, profissional, para as pessoas, sem erros"**, aplicando a lista de regras da secção 3.

Já feito, mas **ainda não em uso**:
- `public/js/icones.js`: 45 ícones SVG Lucide (licença ISC em `public/js/LICENSE-lucide.txt`). Usa-se com `icone("globe")`, que devolve um `<svg aria-hidden="true">`. Ícones disponíveis: globe, landmark, flask, heart-pulse, paw, users, palette, clapper, volleyball, brain, stethoscope, flag, zap, languages, coins, flame, star, cap, user, book, repeat, timer, swords, shuffle, check, x, copy, share, message, lock, key, logout, back, trophy, layers, list, dumbbell, circle-check, circle-x, lightbulb, rotate, refresh, info, play, party.
- `redesenho/index.html`: novo HTML (link "Saltar para o conteúdo", `<a>` para navegação, `theme-color`, `preconnect`, fontes, zona `aria-live`).
- `redesenho/style.css`: CSS novo completo (tokens, escala de letra, componentes).

**Falta:** reescrever `public/js/app.js` para a nova estrutura, depois trocar `public/index.html` e `public/css/style.css` pelas versões de `redesenho/`, testar e publicar.

> ⚠️ Não copiar `redesenho/index.html` para `public/` antes de o novo `app.js` estar pronto. Os ids mudam (`#app` passa a `#conteudo`, `#btn-home` passa a `.marca`, etc.) e o site deixa de funcionar.

---

## 2. Plano de design (decidido, manter)

**Tema:** uma enciclopédia moderna. A pergunta é o "verbete": serifada e grande, e é o único elemento ousado de cada página. Tudo o resto fica calmo.

| Token | Valor | Uso |
|---|---|---|
| `--preto` | `#000000` | fundo (preto puro, regra do utilizador) |
| `--giz` | `#ECEAE4` | texto principal e barras de progresso |
| `--grafite` | `#8F8C86` | texto secundário |
| `--linha` / `--linha-forte` | `#2A2A2A` / `#3D3D3D` | divisórias e contornos |
| `--ouro` | `#F2B33D` | **só** o botão principal de cada ecrã e o foco |
| `--certo` / `--errado` | `#4CC38A` / `#F06A5F` | apenas para feedback |

- **Letra:** *Newsreader* (serifada) para perguntas, títulos e factos; *Geist* para a interface. Números com `tabular-nums`.
- **Raios:** 6px (teclas, etiquetas), 12px (botões, opções, campos), 20px (painéis e cartões).
- **Layout:** coluna de leitura (~44rem), alinhado à esquerda. As áreas aparecem como **índice em linhas** (ícone, nome, contagem, barra), não como cartões iguais.
- **Início:** o destaque é o **"Facto do dia"**, um facto escolhido pela data, em serifada grande, com o contexto por baixo. A seguir vêm o resumo ("Dominas X de 2805", "Tens N para rever hoje"), o botão principal dourado "Continuar a aprender", o secundário "Treino do dia (N)" e links/botões discretos para Relâmpago, Mistura e Desafiar. Depois o índice de áreas e uma secção curta "Como funciona".
- **O que evitar (e porquê):** fundo creme com terracota, preto com verde ácido, cartões iguais com sombra, etiquetas em maiúsculas, pontos do meio "A · B" e setas "→" nos botões. São os sinais de um site feito por modelo.

---

## 3. Regras do utilizador (aplicar todas)

**Design**
- Sem pontos do meio ("A · B · C"). Usar frases ou vírgulas.
- Sem maiúsculas espaçadas, sem etiquetas por cima dos títulos, sem setas "→" ou "←" no texto de botões e links.
- **Sem emojis como ícones**: usar `icone()`. Tirar também os emojis do texto da interface (🔥⭐🎓🏆👤📘✅❌🥇 …).
  - Os `CATEGORIAS[x].icone` em `data.js` e `data2.js` são emojis. **Não usar.** Criar um mapa em `app.js`: geografia→globe, historia→landmark, ciencias→flask, corpo→heart-pulse, animais→paw, pessoas→users, arte→palette, entretenimento→clapper, desporto→volleyball, psicologia→brain, psiquiatria→stethoscope, portugal→flag, mitologia→zap, linguas→languages, economia→coins.
- Um só destaque por ecrã. Sem saltos nem sombras ao passar o rato.
- Textos simples, em voz ativa, e botões que dizem o que fazem ("Começar lição", "Ver resultado", "Repetir os erros").

**Acessibilidade**
- Botões para ações e `<a href>` para navegação (ver o router na secção 4). Nunca `div` clicável.
- Tudo utilizável com o teclado:
  - `1`–`4` para responder, `Enter` para avançar.
  - `Espaço`/`Enter` para virar cartões, `1`/`2` para dizer se sabia.
  - **`Escape` termina o quiz ou os cartões.**
- `:focus-visible` (já no CSS). Ao mudar de ecrã, passar o foco para o `h1` com `tabindex="-1"` e `focus({preventScroll:true})`.
- `aria-label` nos links ou botões só com ícone (no telemóvel, Ranking e Conta mostram só o ícone).
- `aria-hidden` nos ícones (já feito em `icone()`).
- `aria-live`: o feedback da resposta, o `#sync-info` e o `#anuncio`. Erros dos formulários com `role="alert"`.
- Títulos por ordem (um `h1` por ecrã). `translate="no"` no nome da marca.

**Formulários**
- `label` associado (`for`/`id`) em todos os campos.
- `name`, `type` e `autocomplete` certos:
  - `username`, `current-password`, `new-password`;
  - no código de recuperação, `one-time-code` ou `off`.
- Placeholders a acabar em "…". Letra de 16px ou mais nos campos (já no CSS).
- Escolher o tema do desafio com `fieldset` e `radio` (classes `.escolhas`/`.escolha` no CSS).

**Polimento e animação**
- Já no CSS: `scale(.97)` ao clicar, `tabular-nums`, `text-wrap` balance/pretty, `antialiased`, áreas de toque de 44px, hover só com `@media (hover: hover)`, `touch-action`, tap highlight, `prefers-reduced-motion`, nunca `transition: all`, animar só `transform`/`opacity`.
- Números com `toLocaleString("pt-PT")`.
- "Ler tudo" tem centenas de itens: `content-visibility: auto` (já no CSS).

---

## 4. Como reescrever `public/js/app.js`

Manter **toda a lógica** atual (Leitner, sync, `juntar()`, lições, desafios, conta, ranking). Mudar só a apresentação e a navegação.

### Router por hash (para os links e o botão Voltar do navegador funcionarem)
```
#/                 → início
#/area/:cat        → página da área
#/licoes/:cat      → lista de lições da área
#/ler/:cat         → "ler tudo" (apontamentos)
#/ranking          → ranking (vista por omissão: semana)
#/conta            → a minha conta, ou entrar
#/conta/criar      → criar conta
#/conta/recuperar  → recuperar conta
#/desafiar         → criar desafio
#/desafio/:id      → abrir desafio
```
- `window.addEventListener("hashchange", rota)`. Ao mudar de rota, chamar `sairSessao()`.
- `irPara(c)`: se o hash já for `#/c`, chamar `rota()`; senão, `location.hash = "#/" + c`.
- Clicar num `<a href="#/...">` igual ao hash atual deve voltar a desenhar o ecrã (listener global de clique).
- Quiz, lição (ler e testar), cartões e resultados são "sessões" e não mudam o hash.
- Links de desafio antigos com `?d=ID` têm de continuar a funcionar: ao carregar, converter com `history.replaceState(null, "", location.pathname + "#/desafio/" + id)`. `linkDesafio()` pode continuar a gerar `?d=`.
- `aria-current="page"` no `.nav-link` ativo.

### Topo (ids do novo HTML)
- `#estat-streak`, `#estat-xp`, `#estat-nivel`: preencher com `icone("flame") + <b>n</b> + texto só para leitores de ecrã`.
  - Exemplo: `<span class="so-leitor">dias seguidos</span>`. O nível aparece como "Nível 3".
- `#nav-ranking`: `icone("trophy") + <span class="rotulo">Ranking</span>`.
- `#nav-conta`: `icone("user") + <span class="rotulo">Entrar</span>`, ou o nome se houver sessão.
- `atualizarTopo()` e `atualizarBotaoConta()` passam a escrever aqui. `infoSync()` escreve em `#sync-info`, sem emojis.

### Ecrãs (classes do novo CSS)
- **Início:**
  - `.facto-dia` (figure > blockquote > `p.frase` + `p.porque`, e figcaption "Facto do dia, de Geografia");
  - `.painel-hoje` com `.resumo` e `.botoes` (1 `.btn.principal.grande`);
  - `.mais-modos`;
  - aviso de conta sem código (`.aviso`);
  - `section.secao` com h2 "Áreas" e `ul.indice` (`a > icone + span.nome + span.info + .barra`);
  - `section.secao` "Como funciona" (`.como`).
- **Área:** `nav.migalhas` (Início / Geografia), `h1.titulo`, `.estado-area`, `.proxima-licao` (texto "Lição 3 de 68: Capitais do mundo" + botão principal "Começar lição") e `ul.modos` (Quiz de 10, Treino intenso de 25, Cartões, Ler tudo, Todas as lições).
- **Pergunta:**
  - `.quiz-topo` (`span.contexto` com ícone e nome da área, "3 de 10", botão "Terminar");
  - `.barra.quiz-barra`;
  - `h1.pergunta`;
  - nota "Já erraste esta" / "Nova" discreta, sem emoji;
  - `ul.opcoes > li > button.opcao` (`.tecla` + texto; depois de responder, `icone("check")`/`icone("x")` e `.apagada` nas outras);
  - `div.feedback` com `aria-live` (`.estado.ok`/`.ko`, `p.facto`, `p.porque`, `p.volta`);
  - `.acao-fixa` com `.btn.principal.grande` "Seguinte" + `<span class="tecla dica-teclado">Enter</span>`.
- **Resultado:** `.resultado-num` ("8 <small>de 10</small>"), mensagem curta, `.botoes`, h2 "Para rever" + `ul.rever`.
- **Lição (ler):** h1 "Lê com atenção", `ul.factos`, `.acao-fixa` com "Voltar às lições" (secundário) e "Testar-me" (principal).
- **Lições:** `.tema` com `h2` + `ul.partes > li > button.parte` (`.feita` + `icone("check")`).
- **Cartões:** `.cartao` > `button.cartao-btn` (aria-label "Virar cartão") > `.cartao-inner` > `.face` e `.face.tras`; botões "Não sabia" e "Sabia".
- **Ler tudo:** `ul.apontamentos` com `.ponto` (normal, `.visto`, `.dominado`) e `.legenda`.
- **Conta:** `form.formulario` com `.campo` (label+input `.entrada`), `.erro` (role="alert"), `.ligacoes`. A página da conta usa blocos `.bloco` em vez de `<details>`, ou `<details>` com estilo.
- **Ranking:** `.separadores` (`button.separador` com `aria-pressed`) e `table.tabela` com caption, `.pos` (números, sem medalhas emoji), `tr.topo3` e `tr.eu`.
- **Desafio:** `fieldset.campo` + `.escolhas` (radios), campo de nome, `.link-partilha` (input readonly + "Copiar link"), "Partilhar" (Web Share) e "Enviar por WhatsApp" (`<a>`).

### Facto do dia
```js
const ITENS_FACTO = BANCO.filter(p => !p.inv && p.e);
const idx = Math.floor(Date.now() / 86400000) % ITENS_FACTO.length; // muda todos os dias
```
Mostrar `factoDe(p) || (p.q + " " + p.a)` e `p.e`.

---

## 5. Testes obrigatórios antes de publicar

Testar localmente com o simulador do Cloudflare (D1 incluída):
```bash
npx wrangler@3 pages dev public --d1 DB=local --port 8788
```
Depois testar com o Playwright (já instalado; `require('playwright')`):

1. Abre sem erros de JS (`page.on('pageerror')`) no computador (1600×700) e no telemóvel (390×740).
2. Quiz com o teclado: `1`–`4`, `Enter`, `Escape`. O botão "Seguinte" fica visível sem scroll.
3. Lição completa (ler, testar, erros repetem até acertar), depois ecrã final e "Próxima lição".
4. Cartões (`Espaço`, `1`/`2`), Ler tudo e Relâmpago (o tempo acaba).
5. Conta:
   - criar conta e ver o código de recuperação;
   - sair e entrar de novo;
   - recuperar a conta com o código;
   - mudar a palavra-passe.
6. Ranking: separadores semana, XP, dominadas e sequência.
7. Desafio:
   - criar, jogar e abrir o link numa janela anónima;
   - nome repetido dá erro;
   - o placar aparece;
   - os links antigos `?d=ID` continuam a funcionar.
8. Botão Voltar do navegador entre Início, Área e Ranking.
9. Com `reducedMotion: 'reduce'` não há animações.
10. Procurar restos proibidos no código final:
    ```bash
    grep -nP "·|→|←|[\x{1F300}-\x{1FAFF}]|[\x{2600}-\x{27BF}]" public/js/app.js public/index.html
    ```
    Deve dar zero ocorrências na interface. Os ficheiros de dados podem ter "→" em textos internos; não são mostrados.
11. Tirar capturas de ecrã (início, pergunta com feedback, resultado, ranking, telemóvel) e rever o aspeto.

Só depois de tudo passar:
```bash
cp redesenho/index.html public/index.html && cp redesenho/style.css public/css/style.css
```
Depois commit e push para `main` (o Cloudflare publica sozinho).

---

## 6. Notas
- Os testes de servidor usados até agora estavam no scratchpad e já não existem; voltar a criá-los.
- `public/js/icones.js` já está no repositório. Falta adicionar ao `index.html` final (já está em `redesenho/index.html`).
- Commits com o rodapé de atribuição pedido pelo sistema da sessão.
- O utilizador escreve em português de Portugal. Responder e escrever a interface em PT-PT.
