# 🧠 Mestre da Cultura Geral

Site para aprender **tudo**: geografia, capitais, história, ciências, corpo humano, animais, pessoas famosas, arte e literatura, entretenimento, desporto, psicologia, psiquiatria e Portugal.

## Funcionalidades
- **2800+ perguntas** em 15 áreas, com explicação em cada resposta: Geografia, História, Ciências, Corpo Humano, Animais, Pessoas Famosas, Arte & Literatura, Entretenimento, Desporto, Psicologia, Psiquiatria, Portugal, Mitologia & Religião, Línguas & Palavras, Economia & Política.
- **📘 Lições (modo Aprender):** lês 6 factos com explicação e respondes logo a seguir; os erros repetem até acertares. Depois entram na repetição espaçada.
- **Feedback que ensina:** cada resposta mostra uma frase de facto e contexto (o "porquê"); os erros voltam no fim da sessão.
- **Repetição espaçada (Leitner):** acertas → volta daqui a 1, 3, 7, 16, 35, 90 dias. Erras → volta ao início.
- **Modos:** Quiz, Treino intenso, Cartões de estudo, Ler tudo, Treino do dia, Relâmpago 60s, Mistura de tudo.
- **⚔️ Desafios:** cria um link com 10 perguntas; quem o abrir responde às mesmas perguntas, com as mesmas opções. Ganha quem acertar mais (empate → mais rápido). Funciona sem conta.
- **🏆 Ranking semanal** (recomeça às segundas-feiras) e rankings de sempre por XP, dominadas e sequência.
- **Contas** com progresso guardado na nuvem (Cloudflare D1 / SQL) — entra em qualquer dispositivo.
- **Recuperar conta:** ao criar conta recebe-se um código de recuperação (XXXX-XXXX-XXXX) para definir nova palavra-passe; contas antigas são avisadas para gerar um. Também dá para mudar a palavra-passe.
- Funciona também sem conta (guarda no navegador); ao criar conta, o progresso passa para a nuvem.

## Novidades
- **As tuas dominadas** (`#/dominadas`, ou `#/dominadas/<área>`): lista das perguntas que já dominas, com a resposta, a explicação e quando voltam; filtros por área e pesquisa. Chega-se lá pelo início, pela página de cada área, pelas estatísticas e pelo resultado de cada sessão.
- **Estatísticas pessoais** (`#/estatisticas`): calendário de atividade, revisões previstas para 14 dias, força da memória, desempenho por área e treino dos pontos fracos.
- **App instalável e sem internet**: depois da primeira visita, o site abre sem rede.
- **Links de desafio com pré-visualização**: "Rita desafia-te: 10 perguntas de Geografia".

- **Modo de foco nas perguntas** (como nas apps de aprendizagem): só a pergunta, barra de progresso e botão para sair; transição entre perguntas; painel de resposta que sobe do fundo, a verde ou vermelho; séries de respostas certas.
- **Bandeiras**: tema novo "Bandeiras do mundo" (183 países) e bandeiras nas perguntas e respostas sobre países. Imagens de [flag-icons](https://github.com/lipis/flag-icons) (MIT).
- **Gravuras das áreas**: cada área tem uma ilustração própria de linhas finas (`js/gravuras.js`).
- **Resultado mais rico**: XP ganho, acerto, tempo, progresso no nível e perguntas que passaram a dominadas.

- **Conquistas e medalhas** (`#/conquistas`): 17 conquistas com medalhas de bronze, prata e ouro (43 no total), aviso quando se desbloqueia uma e lista no ecrã de resultado. Contam também o progresso antigo.

- **Mapa do mundo** (`#/mapa`): mapa a preto com os contornos a branco, em camadas. No mundo: *Jogar continentes* ou *Jogar países*. Toca num continente e o mapa aproxima-se: *Jogar países da Europa*. Toca num país e aparece o mapa dele: *Jogar distritos de Portugal* (ou estados, províncias, regiões… de quase todos os países). Toca num distrito: *Jogar concelhos de Lisboa*. Também dá para jogar todos os concelhos de Portugal de uma vez. Cada nome certo acende a dourado; no fim, o que faltou fica a vermelho. Relógio, recordes de cada jogo (guardados na conta) e XP.
  - Segundo nível (concelhos, departamentos, províncias…): Portugal (308 concelhos), França, Itália, Espanha, Reino Unido, Rússia, Irlanda, Filipinas, Tailândia e mais alguns.
  - Dados: [Natural Earth](https://www.naturalearthdata.com/) (domínio público), CAOP da DGT para os concelhos do continente, geoBoundaries (CC BY 4.0) para a Madeira e os Açores. Gerados por `ferramentas/gerar-mapa.mjs` e `ferramentas/gerar-paises.mjs`; cada país só é descarregado quando se abre.

## Jogos (`#/jogos`)
Separador **Jogos** no menu, com filtros por grupo; cada área mostra os seus jogos e o início mostra os três **jogos de todos os dias** e três sugestões (mudam todos os dias).
Os jogos parecidos estão juntos num só cartão (`hub` em `JOGOS`, abre em `#/jogo/<id>`), para a página não ter 30 entradas.
- **Todos os dias** (iguais para toda a gente, com resultado para partilhar e dias seguidos; `js/jogos-dia.js`):
  - **Desafio do dia:** 10 perguntas com placar.
  - **País mistério** (`#/jogo/pais-misterio`): 6 tentativas; cada uma diz a distância entre capitais, a direção (seta) e a proximidade, e pinta o mapa. Pistas à 3.ª e à 5.ª tentativa.
  - **Grelha do dia** (`#/jogo/grelha`): 3×3 regras (continente, UE, vizinho de… × letra, população, área, fronteiras…); um país diferente em cada casa, 3 erros.
  - O país e a grelha saem de um gerador com a data como semente, sem servidor. O progresso do dia fica em `estado.jogosDia` (vai para a nuvem). Depois do jogo do dia há treinos à vontade.
- **Perguntas:** Contra o relógio (Relâmpago, Sobrevivência com 3 vidas, Verdadeiro ou falso, Escada com patamares e 50/50) e Mistura.
- **Mapas e bandeiras:** Mapa do mundo, Países no mapa (Onde fica?, Capitais no mapa, Pin no mapa), Fronteiras (Vizinhos, De A a B), Silhuetas, Bandeiras (a aparecer, a certa, do mundo), Distâncias.
- **Ciências e corpo:** Tabela periódica (escrever os 118, onde está?, símbolos), Corpo humano (órgãos e ossos), Sistema solar (órbitas, luas, toca no planeta).
- **Pensar:** Mais ou menos, Ordenar, Liga os pares (tudo, ou só Portugal: gentílicos, cognomes, monumentos, comida, rios), Pistas (país, ou **Concelho mistério**: 65 concelhos com silhueta, distrito, gentílico e mapa), Linha do tempo, Quadros ao pormenor, Escreve todos (14 listas).
- **Com amigos:** Duelo em direto (até 8 pessoas, cada uma no seu telemóvel), Modo festa (um telemóvel passa de mão em mão), Desafiar um amigo.

XP dos jogos: cada certa dá 5 a 12 XP (as perguntas normais dão 12 a 22). Nos jogos de listas fixas (mapa, Escreve todos, tabela periódica) cada nome dá 2 XP e só uma vez por semana. O Modo festa não dá XP.

## Estatísticas do site (`#/admin`)
O que se faz no site, no total e por pessoa: contas ativas por dia, respostas por dia, cada modo/jogo (pessoas, vezes, respostas, acerto, XP, tempo), cada área e a página de cada conta.
- Só para as contas na variável **`ADMINS`** do Cloudflare Pages (Settings → Variables and Secrets), com os nomes separados por vírgulas, ex.: `Louzy, Bibi`. Depois de a mudar, publica outra vez.
- Quem tem acesso vê o botão *Estatísticas do site* na página da conta.
- Cada navegador conta o uso no progresso (`estado.uso`) e o servidor guarda um resumo pequeno na coluna `stats` quando o progresso é gravado. A contagem por modo começa nesta versão; as áreas e os dias ativos já vêm do progresso antigo.

Dados: `js/jogos-dados.js` (tabela periódica, listas, acontecimentos, corpo humano, sistema solar, quadros) e `js/jogos-geo.js` (população, área, capital e vizinhos de cada país, gerado por `ferramentas/gerar-jogos-geo.mjs` a partir de Natural Earth). Imagens dos quadros: domínio público, Wikimedia Commons (`img/quadros/CREDITOS.md`).

## Estrutura
```
public/                 site estático (HTML, CSS, JS)
  js/data.js, data2.js  todas as perguntas
  js/factos.js          frases de facto e contexto extra para cada tema
  js/app.js             lógica, router, sincronização e ranking
  js/jogos.js           página de jogos e todos os jogos novos
  js/jogos-dados.js, jogos-geo.js   dados dos jogos
  js/icones.js          ícones SVG (Lucide, licença ISC)
  js/mapa.js, mapa-nomes.js   jogo do mapa do mundo e nomes aceites de cada país
  js/mapa-geo.js        fronteiras do mundo já projetadas (gerado; só carrega ao abrir o mapa)
  js/mapa-sub.js        índice dos países com subdivisões (gerado)
  dados/mapa/<código>.json   mapa de cada país com as subdivisões (gerado)
  js/portugues.js       português correto nas perguntas geradas (artigos e contrações)
  sw.js, manifest.webmanifest   funciona sem internet e instala-se como app
functions/_middleware.js     pré-visualização dos links de desafio (WhatsApp, etc.)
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
| POST | `/api/register` | `{nome, password, email?, estado?}` → `{token, nome, codigo}` |
| POST | `/api/login` | `{nome, password}` → `{token, nome, estado}` |
| POST | `/api/logout` | termina a sessão |
| POST | `/api/recuperar` | `{nome, codigo, nova}` → nova palavra-passe + novo código |
| GET | `/api/conta` | `{nome, email, tem_codigo}` |
| POST | `/api/conta/email` | `{password, email}` → muda ou apaga (`""`) o email |
| POST | `/api/conta/password` | `{atual, nova}` |
| POST | `/api/conta/codigo` | `{password}` → novo código de recuperação |
| GET/PUT | `/api/progress` | lê/guarda o progresso (Bearer token) |
| GET | `/api/leaderboard?periodo=semana` | top 100 da semana |
| GET | `/api/leaderboard?ordem=xp\|dominadas\|streak` | top 100 de sempre |
| POST | `/api/desafio` | cria um desafio → `{id}` |
| GET | `/api/desafio/:id` | perguntas e placar |
| POST | `/api/desafio/:id/resultado` | `{nome?, certas, total, tempo_ms}` |
| POST | `/api/diario` | `{dia, perguntas}` → `{id}` do desafio do dia (o primeiro cria-o) |
| POST | `/api/duelo` | cria uma sala de duelo → `{id, chave}` |
| POST | `/api/duelo/:id/entrar` · `/comecar` · `/responder` | entrar, começar (quem criou) e responder |
| GET | `/api/duelo/:id` | estado, relógio do servidor, jogadores e respostas fechadas |
| POST | `/api/transferencia` | `{dados}` → `{id}` (mudança de domínio) |
| GET | `/api/transferencia/:id` | `{dados}` — uso único, expira em 15 min |

Palavras-passe e códigos de recuperação guardados com PBKDF2-SHA256 + salt (nunca em claro).

### Se alguém perder a palavra-passe **e** o código
Não dá para ver a palavra-passe, mas dá para criar um código de recuperação novo para essa conta sem perder o progresso:
1. Gera o código e o comando SQL (substitui `NomeDaPessoa`):
   ```bash
   node ferramentas/novo-codigo.mjs NomeDaPessoa
   ```
2. Na consola da D1 (Storage & Databases → D1 → mestre-cg → Console) cola e corre o comando `UPDATE` que aparece.
3. Dá o código à pessoa (confirma antes que é mesmo ela; o email da conta, se houver, ajuda). Ela usa-o em **Entrar → Esqueci-me da palavra-passe**. Depois de usado, o código deixa de valer.

## Mudar para um domínio próprio
O progresso de quem tem conta está na base de dados e não depende do endereço. Mas quem joga **sem conta** tem tudo guardado no navegador, e o navegador guarda os dados por endereço. Por isso o site leva-os sozinho para o domínio novo:
1. Cloudflare Pages → o projeto → **Custom domains** → acrescentar o domínio (ex.: `mestrecg.pt`). Se usares `www.`, redireciona-o para o domínio sem `www` (ou ao contrário) antes de anunciares o endereço.
2. Em `public/js/app.js`, escreve o domínio em `const DOMINIO_NOVO = "";` (só o nome, sem `https://`) e publica.
3. Quem abrir o endereço antigo (`…pages.dev`) é levado para o novo com o progresso, a sessão iniciada e o nome dos desafios. Os links de desafio antigos continuam a funcionar.
4. **Não** ponhas um redirecionamento 301 no endereço antigo durante uns meses: com um 301, o navegador nunca chega a correr a página que leva os dados.

O login continua a ser com o **nome**; o email é opcional (no registo ou em *A tua conta*) e serve só para contacto.

## Acrescentar conteúdo
Em `public/js/data.js`:
- `TABELAS` — pares (ex.: país → capital) que geram perguntas automaticamente nos dois sentidos.
- `QUESTOES` — `[categoria, pergunta, certa, [erradas], explicação]`.
