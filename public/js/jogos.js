// =====================================================================
//  Jogos: a página com todos os modos de jogo (#/jogos) e os jogos novos.
//  Carregado antes de app.js: aqui só se definem funções e dados; tudo o
//  que é de app.js (estado, render, icone…) só se usa quando um jogo abre.
// =====================================================================

const GRUPOS_JOGOS = [
  { id: "dia", nome: "Todos os dias" },
  { id: "relogio", nome: "Perguntas" },
  { id: "mapas", nome: "Mapas e bandeiras" },
  { id: "ciencias", nome: "Ciências e corpo" },
  { id: "pensar", nome: "Pensar" },
  { id: "amigos", nome: "Com amigos" },
];

// Catálogo. `areas`: áreas onde o jogo também aparece. `recorde`: chave em estado.recordes.
// `abrir` corre quando se escolhe o jogo; `href` é para jogos que já têm página própria.
// `hub`: entrada que junta vários jogos parecidos (abre em #/jogo/<id> com a lista deles).
// `em`: o jogo está dentro desse hub e não aparece sozinho na página dos jogos.
// `rota`: o jogo abre num link próprio (#/jogo/<id>), para se poder partilhar.
const JOGOS = [
  { id: "diario", grupo: "dia", icone: "calendar", nome: "Desafio do dia", desc: "As mesmas 10 perguntas para toda a gente, com placar do dia.",
    href: "#/diario" },
  { id: "pais-misterio", grupo: "dia", icone: "compass", nome: "País mistério", desc: "Um país por dia e seis tentativas. Cada tentativa diz a que distância estás e para que lado.",
    rota: true, abrir: () => abrirPaisMisterio(), areas: ["geografia"] },
  { id: "grelha", grupo: "dia", icone: "grid", nome: "Grelha do dia", desc: "Nove casas. Em cada uma, um país que cumpra a regra da linha e a da coluna.",
    rota: true, abrir: () => abrirGrelha(), areas: ["geografia"] },

  { id: "contra-relogio", grupo: "relogio", hub: true, icone: "timer", nome: "Contra o relógio", desc: "Relâmpago, Sobrevivência, Verdadeiro ou falso e Escada. Escolhe as regras." },
  { id: "relampago", grupo: "relogio", em: "contra-relogio", icone: "timer", nome: "Relâmpago", desc: "Quantas acertas em 60 segundos?",
    abrir: () => iniciarQuiz(null, 100, "Relâmpago", { segundos: 60 }), recordeMarco: "relampago", unidade: ["certa", "certas"] },
  { id: "sobrevivencia", grupo: "relogio", em: "contra-relogio", icone: "heart", nome: "Sobrevivência", desc: "Perguntas sem fim e três vidas. Cada erro tira uma.",
    abrir: () => iniciarSobrevivencia(), recorde: "sobrevivencia", unidade: ["certa", "certas"] },
  { id: "verdadeiro", grupo: "relogio", em: "contra-relogio", icone: "toggle", nome: "Verdadeiro ou falso", desc: "Uma frase de cada vez: certa ou errada? 60 segundos.",
    abrir: () => iniciarVerdadeiro(), recorde: "verdadeiro", unidade: ["certa", "certas"] },
  { id: "escada", grupo: "relogio", em: "contra-relogio", icone: "stairs", nome: "Escada", desc: "15 degraus, cada vez mais difíceis. Erras e voltas ao último patamar seguro.",
    abrir: () => iniciarEscada(), recorde: "escada", unidade: ["degrau", "degraus"] },
  { id: "mistura", grupo: "relogio", icone: "shuffle", nome: "Mistura de tudo", desc: "20 perguntas de todas as áreas.",
    abrir: () => iniciarQuiz(null, 20, "Mistura de tudo", { misturar: true }) },

  { id: "mapa", grupo: "mapas", icone: "map", nome: "Mapa do mundo", desc: "Escreve os países, distritos e concelhos e vê-os acender no mapa.",
    href: "#/mapa", areas: ["geografia", "portugal"] },
  { id: "no-mapa", grupo: "mapas", hub: true, icone: "map-pin", nome: "Países no mapa", desc: "Toca no país, põe o pin na capital ou escreve a capital do país que acende." },
  { id: "onde-fica", grupo: "mapas", em: "no-mapa", icone: "map-pin", nome: "Onde fica?", desc: "Aparece o nome de um país e tocas nele no mapa.",
    abrir: () => iniciarOndeFica(), areas: ["geografia"] },
  { id: "silhuetas", grupo: "mapas", icone: "shapes", nome: "Silhuetas", desc: "Só o contorno do país, sem mapa à volta. Qual é?",
    abrir: () => iniciarSilhuetas(), recorde: "silhuetas", unidade: ["certa", "certas"], areas: ["geografia"] },
  { id: "jogar-bandeiras", grupo: "mapas", hub: true, icone: "flag", nome: "Bandeiras", desc: "De que país é a bandeira? Qual é a certa entre quatro parecidas? E aos bocados?" },
  { id: "bandeira-aparecer", grupo: "mapas", em: "jogar-bandeiras", icone: "eye", nome: "Bandeira a aparecer", desc: "A bandeira destapa-se aos bocados. Quanto mais cedo acertares, mais pontos.",
    abrir: () => iniciarBandeiraAparecer(), recorde: "bandeira-aparecer", unidade: ["ponto", "pontos"], areas: ["geografia"] },
  { id: "bandeira-errada", grupo: "mapas", em: "jogar-bandeiras", icone: "flag", nome: "Bandeira certa", desc: "Quatro bandeiras parecidas. Qual é a do país?",
    abrir: () => iniciarBandeiraErrada(), recorde: "bandeira-errada", unidade: ["certa", "certas"], areas: ["geografia"] },
  { id: "bandeiras", grupo: "mapas", em: "jogar-bandeiras", icone: "flag", nome: "Bandeiras do mundo", desc: "De que país é esta bandeira?",
    abrir: () => iniciarBandeiras(), areas: ["geografia"] },

  { id: "capitais-mapa", grupo: "mapas", em: "no-mapa", icone: "landmark", nome: "Capitais no mapa", desc: "Um país acende no mapa e escreves a capital.",
    abrir: () => iniciarCapitaisMapa(), areas: ["geografia"] },
  { id: "pin", grupo: "mapas", em: "no-mapa", icone: "map-pin", nome: "Pin no mapa", desc: "Toca no mapa onde achas que fica a capital. Os pontos dependem dos km.",
    abrir: () => iniciarPin(), areas: ["geografia"] },
  { id: "fronteiras", grupo: "mapas", hub: true, icone: "route", nome: "Fronteiras", desc: "Escreve os vizinhos de um país ou vai de um país a outro só por fronteiras." },
  { id: "vizinhos", grupo: "mapas", em: "fronteiras", icone: "users", nome: "Vizinhos", desc: "Escreve todos os países que fazem fronteira com este.",
    abrir: () => iniciarVizinhos(), recorde: "vizinhos", unidade: ["ponto", "pontos"], areas: ["geografia"] },
  { id: "de-a-a-b", grupo: "mapas", em: "fronteiras", icone: "route", nome: "De A a B", desc: "Vai de um país ao outro passando só por países vizinhos.",
    abrir: () => iniciarDeAaB(), recorde: "de-a-a-b", unidade: ["ponto", "pontos"], areas: ["geografia"] },
  { id: "distancias", grupo: "mapas", icone: "ruler", nome: "Distâncias", desc: "Quantos km entre Lisboa e Tóquio? Quanto mais perto, mais pontos.",
    abrir: () => iniciarDistancias(), recorde: "distancias", unidade: ["ponto", "pontos"], areas: ["geografia"] },

  { id: "tabela", grupo: "ciencias", icone: "atom", nome: "Tabela periódica", desc: "Escreve os 118 elementos, encontra-os na tabela e aprende os símbolos.",
    abrir: () => ecraTabela(), areas: ["ciencias"] },
  { id: "corpo", grupo: "ciencias", icone: "heart-pulse", nome: "Corpo humano", desc: "Toca no órgão ou no osso certo. Também dá para explorar o desenho.",
    abrir: () => ecraCorpo(), areas: ["corpo"] },
  { id: "sistema-solar", grupo: "ciencias", icone: "orbit", nome: "Sistema solar", desc: "Põe os planetas na órbita certa e leva cada lua ao seu planeta.",
    abrir: () => ecraSistemaSolar(), areas: ["ciencias"] },
  { id: "quadros", grupo: "pensar", icone: "palette", nome: "Quadros ao pormenor", desc: "Um pormenor de um quadro famoso que se vai afastando. Que quadro é? Quem o pintou?",
    abrir: () => iniciarQuadros(), recorde: "quadros", unidade: ["ponto", "pontos"], areas: ["arte"] },
  { id: "escreve", grupo: "pensar", icone: "keyboard", nome: "Escreve todos", desc: "Os planetas, os reis de Portugal, os países da UE… Quantos sabes de cor?",
    abrir: () => ecraEscreveTodos(), areas: ["portugal", "historia", "mitologia"] },

  { id: "mais-menos", grupo: "pensar", icone: "arrow-up-down", nome: "Mais ou menos", desc: "Que país tem mais habitantes? O que aconteceu primeiro? Quantas acertas seguidas?",
    abrir: () => ecraMaisMenos(), areas: ["geografia", "historia"] },
  { id: "ordenar", grupo: "pensar", icone: "list-ordered", nome: "Ordenar", desc: "Põe cinco coisas pela ordem certa: datas, países, planetas, reis…",
    abrir: () => iniciarOrdenar(), recorde: "ordenar", unidade: ["ponto", "pontos"], areas: ["historia"] },
  { id: "ligar", grupo: "pensar", hub: true, icone: "link", nome: "Liga os pares", desc: "Países e capitais, livros e autores, deuses gregos e romanos. Também só de Portugal." },
  { id: "pares", grupo: "pensar", em: "ligar", icone: "link", nome: "Liga os pares", desc: "Países e capitais, livros e autores, deuses gregos e romanos…",
    abrir: () => iniciarPares(), recorde: "pares", unidade: ["ponto", "pontos"] },
  { id: "pares-portugal", grupo: "pensar", em: "ligar", icone: "flag", nome: "Liga os pares: Portugal", desc: "Gentílicos, reis e cognomes, monumentos, comida e rios.",
    abrir: () => iniciarPares("portugal"), recorde: "pares-portugal", unidade: ["ponto", "pontos"], areas: ["portugal"] },
  { id: "adivinha", grupo: "pensar", hub: true, icone: "search", nome: "Pistas", desc: "Adivinha o país, ou o concelho português, com o menor número de pistas." },
  { id: "pistas", grupo: "pensar", em: "adivinha", icone: "search", nome: "Que país é?", desc: "Adivinha o país com o menor número de pistas.",
    abrir: () => iniciarPistas(), recorde: "pistas", unidade: ["ponto", "pontos"], areas: ["geografia"] },
  { id: "concelho-misterio", grupo: "pensar", em: "adivinha", icone: "map-pin", nome: "Concelho mistério", desc: "Um dos concelhos de Portugal: a silhueta, o distrito, o gentílico… Quantas pistas precisas?",
    abrir: () => iniciarConcelho(), recorde: "concelho-misterio", unidade: ["ponto", "pontos"], areas: ["portugal"] },
  { id: "linha-tempo", grupo: "pensar", icone: "history", nome: "Linha do tempo", desc: "Em que ano foi? Quanto mais perto, mais pontos.",
    abrir: () => iniciarLinhaTempo(), recorde: "linha-tempo", unidade: ["ponto", "pontos"], areas: ["historia", "portugal"] },

  { id: "duelo", grupo: "amigos", icone: "zap", nome: "Duelo em direto", desc: "As mesmas perguntas ao mesmo tempo em telemóveis diferentes. Quem acertar primeiro ganha o ponto.",
    href: "#/duelo" },
  { id: "festa", grupo: "amigos", icone: "party", nome: "Modo festa", desc: "Um telemóvel passa de mão em mão. Até 6 jogadores, para jantares e viagens.",
    abrir: () => ecraFesta() },
  { id: "desafiar", grupo: "amigos", icone: "swords", nome: "Desafiar um amigo", desc: "Cria um link com 10 perguntas e vê quem sabe mais.",
    href: "#/desafiar" },
];
const JOGO_POR_ID = new Map(JOGOS.map(j => [j.id, j]));

// ---------- Recordes ----------
function recordeDeJogo(chave) { return (estado.recordes || {})[chave] || 0; }
// Guarda o valor se for melhor; devolve true quando é recorde novo.
function guardarRecorde(chave, valor) {
  estado.recordes = estado.recordes || {};
  if (!(valor > (estado.recordes[chave] || 0))) return false;
  estado.recordes[chave] = valor;
  return true;
}
function juntarRecordes(a = {}, b = {}) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = Math.max(r[k] || 0, v || 0);
  return r;
}
function textoRecorde(j) {
  const v = j.recordeMarco ? (estado.marcos || {})[j.recordeMarco] : j.recorde ? recordeDeJogo(j.recorde) : 0;
  if (!v || typeof v !== "number") return "";
  return j.unidade ? `Recorde: ${plural(v, j.unidade[0], j.unidade[1])}` : `Recorde: ${fmt(v)}`;
}

// XP dos jogos: conta como respostas para o limite do servidor (ver ganharXP em app.js).
function ganharXpJogo(xp, unidades = 1) {
  if (xp <= 0) return;
  ganharXP(xp, unidades);
  guardar();
  atualizarTopo();
}

// ---------- Jogo aberto ----------
// Cada jogo guarda aqui o que tem de parar quando se sai (temporizadores, teclas…).
let jogo = null;
function sairJogo() {
  if (!jogo) return;
  const j = jogo;
  jogo = null;
  fecharUso();
  clearInterval(j.timer);
  clearTimeout(j.espera);
  if (j.aoSair) j.aoSair();
}
function novoJogo(dados) {
  sairJogo();
  jogo = { inicio: Date.now(), xp0: estado.xp, certas: 0, feitas: 0, conquistasNovas: [], ...dados };
  abrirUso(jogo.modo || jogo.cfg?.id, { j: jogo });
  return jogo;
}
document.addEventListener("keydown", e => {
  if (!jogo || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape") { e.preventDefault(); return jogo.terminar ? jogo.terminar() : irPara("jogos"); }
  if (jogo.tecla) jogo.tecla(e);
});

// Barra de cima de um jogo: fechar, progresso e contador.
function topoJogo({ progresso = 0, contador = "", contexto = "", icone: ic = "play" }) {
  return `<div class="quiz-topo">
      <button class="fechar" type="button" id="sair" aria-keyshortcuts="Escape" aria-label="Terminar" title="Terminar (Esc)">${icone("x")}</button>
      ${barra(progresso, "barra quiz-barra")}
      <span class="contador" id="contador">${contador}</span>
    </div>
    ${contexto ? `<p class="quiz-contexto">${icone(ic)}<span>${esc(contexto)}</span></p>` : ""}`;
}

// Ecrã de fim comum a todos os jogos.
function fimDeJogo({ nome, titulo: t, numero, legenda, recordeNovo = false, recordeAntes = 0, unidade = null,
                     recomecar, extra = "", erros = "", rotuloDenovo = "Jogar outra vez" }) {
  const j = jogo || {};
  sairJogo();
  verificarConquistas({ silencioso: true, destino: j });
  guardar();
  atualizarTopo();
  const s = { xp0: j.xp0 ?? estado.xp, feitas: j.feitas || 0, certas: j.certas || 0, inicio: j.inicio || Date.now(),
              melhorSeguidas: j.melhorSeguidas || 0, novasDominadas: [] };
  const rec = recordeNovo ? `<p class="recorde-novo">${icone("trophy")}Recorde novo${recordeAntes ? `: o anterior era ${unidade ? plural(recordeAntes, unidade[0], unidade[1]) : fmt(recordeAntes)}` : ""}.</p>`
    : recordeAntes ? `<p class="sub" style="margin-top:8px">O teu recorde: ${unidade ? plural(recordeAntes, unidade[0], unidade[1]) : fmt(recordeAntes)}.</p>` : "";
  render(`
    <div class="resultado">
      <p class="sub">${esc(nome)}</p>
      <h1 class="titulo" style="margin-top:8px">${esc(t)}</h1>
      <p class="resultado-num" style="margin-top:20px">${numero} <small>${legenda}</small></p>
      ${rec}
      ${extra}
      ${blocoConquistas(s)}
      <div class="botoes">
        <button class="btn principal grande" type="button" id="denovo">${icone("rotate")}${esc(rotuloDenovo)}</button>
        <a class="btn grande" href="#/jogos">Outros jogos</a>
      </div>
      ${blocoNovasConquistas(j.conquistasNovas)}
      ${erros}
    </div>`, { titulo: "Resultado", sessao: true });
  document.getElementById("denovo").onclick = recomecar;
  animarConquistas();
  anunciar(`${t} ${String(numero).replace(/<[^>]+>/g, "")} ${legenda.replace(/<[^>]+>/g, "")}.`);
}

// ---------- Página dos jogos ----------
const filhosDe = id => JOGOS.filter(j => j.em === id);
function linhaJogo(j) {
  const rec = j.hub ? "" : textoRecorde(j);
  const info = j.hub ? `<span class="recorde">${icone("layers")}${plural(filhosDe(j.id).length, "jogo", "jogos")}</span>` : rec ? `<span class="recorde">${icone("trophy")}${esc(rec)}</span>` : "";
  const conteudo = `${icone(j.icone)}<span><b>${esc(j.nome)}</b><span>${esc(j.desc)}</span>${info}</span>`;
  const href = j.href || (j.hub || j.rota ? `#/jogo/${j.id}` : "");
  return href ? `<li><a class="modo" href="${href}">${conteudo}</a></li>`
              : `<li><button class="modo" type="button" data-jogo="${j.id}">${conteudo}</button></li>`;
}
function ligarJogos(raiz = main) {
  raiz.querySelectorAll("[data-jogo]").forEach(b => b.onclick = () => JOGO_POR_ID.get(b.dataset.jogo).abrir());
}

function ecraJogos(grupo = "") {
  if (grupo && !GRUPOS_JOGOS.some(g => g.id === grupo)) grupo = "";
  const grupos = grupo ? GRUPOS_JOGOS.filter(g => g.id === grupo) : GRUPOS_JOGOS;
  render(`
    <h1 class="titulo">Jogos</h1>
    <p class="sub">${plural(JOGOS.filter(j => !j.hub).length, "jogo", "jogos")} para treinar de outras maneiras. Todos dão XP e contam para o ranking.</p>
    <nav class="filtros" aria-label="Grupos de jogos">
      <a class="filtro" href="#/jogos" ${!grupo ? `aria-current="page"` : ""}>Todos</a>
      ${GRUPOS_JOGOS.map(g => `<a class="filtro" href="#/jogos/${g.id}" ${grupo === g.id ? `aria-current="page"` : ""}>${esc(g.nome)}</a>`).join("")}
    </nav>
    ${grupos.map(g => {
      const lista = JOGOS.filter(j => j.grupo === g.id && !j.em);
      return lista.length ? `<section class="secao" aria-labelledby="g-${g.id}">
        <h2 id="g-${g.id}">${esc(g.nome)}</h2>
        <ul class="modos grelha-jogos">${lista.map(linhaJogo).join("")}</ul>
      </section>` : "";
    }).join("")}`, { titulo: "Jogos", largo: true });
  ligarJogos();
}

function abrirJogo(id) {
  const j = JOGO_POR_ID.get(id);
  if (!j) return ecraNaoEncontrado();
  if (j.hub) return ecraHub(j);
  if (j.href) { location.replace(j.href); return; }
  j.abrir();
}

// Página de um grupo de jogos parecidos (Contra o relógio, Bandeiras…).
function ecraHub(h) {
  render(`
    ${migalhas([["Jogos", "#/jogos"], [h.nome]])}
    <h1 class="titulo">${esc(h.nome)}</h1>
    <p class="sub">${esc(h.desc)}</p>
    <ul class="modos" style="margin-top:24px">${filhosDe(h.id).map(linhaJogo).join("")}</ul>`, { titulo: h.nome });
  ligarJogos();
}

// Três jogos em destaque no início: mudam todos os dias.
function jogosEmDestaque() {
  const lista = JOGOS.filter(j => !j.hub && j.grupo !== "dia" && !["mistura", "desafiar"].includes(j.id));
  const dia = Math.floor(Date.now() / DIA);
  const r = [];
  for (let k = 0; r.length < Math.min(3, lista.length); k++) {
    const j = lista[(dia * 5 + k * 7) % lista.length];
    if (!r.includes(j)) r.push(j);
  }
  return r;
}

// =====================================================================
//  Sobrevivência: perguntas de todas as áreas até errar três vezes.
// =====================================================================
function iniciarSobrevivencia() {
  novaSessao({ modo: "sobrevivencia", nome: "Sobrevivência", perguntas: baralhar(BANCO), vidas: 3, recomecar: iniciarSobrevivencia,
    aoTerminar: s => {
      const antes = recordeDeJogo("sobrevivencia");
      const novo = guardarRecorde("sobrevivencia", s.certas);
      return novo ? `<p class="recorde-novo">${icone("trophy")}Recorde novo${antes ? `: o anterior era ${plural(antes, "certa", "certas")}` : ""}.</p>`
                  : antes ? `<p class="sub" style="margin-top:8px">O teu recorde: ${plural(antes, "certa", "certas")}.</p>` : "";
    } });
  mostrarPergunta();
}

// =====================================================================
//  Escada: 15 perguntas, das mais fáceis para ti às mais difíceis.
//  Patamares seguros nos degraus 5 e 10. Uma ajuda 50/50 por jogo.
// =====================================================================
const DEGRAUS = 15;
function dificuldadePara(p) {
  const r = estado.prog[p.id];
  if (!r) return p.fonte === "manual" ? 0.6 : 0.5;            // nunca vista
  const n = (r.certas || 0) + (r.erradas || 0);
  return Math.min(1, (r.erradas || 0) / n * 0.8 + (r.caixa >= 3 ? 0 : 0.25));
}
function iniciarEscada() {
  const amostra = baralhar(BANCO).slice(0, 400).map(p => ({ p, d: dificuldadePara(p) + Math.random() * 0.15 }));
  amostra.sort((a, b) => a.d - b.d);
  // Um degrau de cada fatia, da mais fácil à mais difícil.
  const perguntas = Array.from({ length: DEGRAUS }, (_, i) => amostra[Math.floor((i + 0.5) / DEGRAUS * amostra.length)].p);
  novaSessao({ modo: "escada", nome: "Escada", perguntas, escada: true, ajuda5050: true, recomecar: iniciarEscada,
    aoTerminar: s => {
      const subiu = s.degrauFinal;
      const antes = recordeDeJogo("escada");
      const novo = guardarRecorde("escada", subiu);
      const bonus = subiu * 3;
      if (bonus) { ganharXP(bonus, 0); linhaUso("escada").xp += bonus; }
      return `<p class="sub" style="margin-top:8px">${s.caiu ? `Caíste no degrau ${s.caiu}. ` : ""}${subiu === DEGRAUS ? "Chegaste ao topo!" : `Ficas no degrau ${subiu}.`} Bónus: ${fmt(bonus)} XP.</p>
        ${novo ? `<p class="recorde-novo">${icone("trophy")}Recorde novo${antes ? `: o anterior era o degrau ${antes}` : ""}.</p>` : antes ? `<p class="sub" style="margin-top:4px">O teu recorde: degrau ${antes}.</p>` : ""}`;
    } });
  mostrarPergunta();
}
const patamarSeguro = d => d >= 10 ? 10 : d >= 5 ? 5 : 0;

// =====================================================================
//  Verdadeiro ou falso: uma afirmação de cada vez, 60 segundos.
// =====================================================================
const FONTES_VF_FORA = new Set(["bandeiras", "jogadores-equipa"]);
function afirmacaoAleatoria() {
  for (let tentativa = 0; tentativa < 50; tentativa++) {
    const p = BANCO[Math.floor(Math.random() * BANCO.length)];
    if (FONTES_VF_FORA.has(p.fonte)) continue;
    const erradas = Array.isArray(p.erradas) ? p.erradas : p.erradas.pool;
    if (!erradas || !erradas.length) continue;
    const verdade = Math.random() < 0.5;
    const proposta = verdade ? p.a : erradas[Math.floor(Math.random() * erradas.length)];
    if (!proposta || proposta === p.a && !verdade) continue;
    return { p, proposta, verdade };
  }
  return null;
}
function iniciarVerdadeiro() {
  const j = novoJogo({ modo: "verdadeiro", nome: "Verdadeiro ou falso", segundos: 60, erros: [], seguidas: 0, melhorSeguidas: 0 });
  j.fim = Date.now() + j.segundos * 1000;
  j.terminar = () => terminarVerdadeiro();
  j.tecla = e => {
    if (e.key === "ArrowLeft" || e.key === "f" || e.key === "1") { e.preventDefault(); responderVF(false); }
    if (e.key === "ArrowRight" || e.key === "v" || e.key === "2") { e.preventDefault(); responderVF(true); }
  };
  render(`
    ${topoJogo({ progresso: 100, contador: `<span class="tempo" id="tempo">60 s</span> <span class="sub" id="vf-certas">0 certas</span>` })}
    <div class="vf">
      <div class="vf-cartao" id="vf-cartao" aria-live="polite"></div>
      <div class="vf-botoes">
        <button class="btn grande vf-nao" type="button" id="vf-falso" aria-keyshortcuts="ArrowLeft">${icone("x")}Falso<span class="tecla dica-teclado" aria-hidden="true">←</span></button>
        <button class="btn grande vf-sim" type="button" id="vf-verdade" aria-keyshortcuts="ArrowRight">${icone("check")}Verdadeiro<span class="tecla dica-teclado" aria-hidden="true">→</span></button>
      </div>
      <p class="sub pequeno vf-dica">Também podes deslizar o cartão: para a direita é verdadeiro, para a esquerda é falso.</p>
    </div>`, { titulo: "Verdadeiro ou falso", sessao: true, foco: true });
  document.getElementById("sair").onclick = () => terminarVerdadeiro();
  document.getElementById("vf-falso").onclick = () => responderVF(false);
  document.getElementById("vf-verdade").onclick = () => responderVF(true);
  ligarDeslizar(document.getElementById("vf-cartao"), v => responderVF(v));
  j.timer = setInterval(() => {
    if (jogo !== j) return;
    const resta = Math.max(0, Math.ceil((j.fim - Date.now()) / 1000));
    const el = document.getElementById("tempo");
    if (el) el.textContent = `${resta} s`;
    const b = document.querySelector(".quiz-barra > i");
    if (b) b.style.width = `${(j.fim - Date.now()) / (j.segundos * 10)}%`;
    if (resta === 10) anunciar("Faltam 10 segundos.");
    if (resta <= 0) terminarVerdadeiro();
  }, 250);
  proximaVF();
}
function proximaVF() {
  const j = jogo;
  j.atual = afirmacaoAleatoria();
  j.bloqueado = false;
  const { p, proposta } = j.atual;
  const c = document.getElementById("vf-cartao");
  c.className = "vf-cartao entra";
  c.style.transform = "";
  c.innerHTML = `<p class="vf-area">${iconeCat(p.cat)}${esc(nomeCat(p.cat))}</p>
    <p class="vf-pergunta">${esc(p.q)}</p>
    <p class="vf-proposta">${esc(maiuscula(proposta))}</p>`;
}
function responderVF(disse) {
  const j = jogo;
  if (!j || j.bloqueado || !j.atual || j.acabou) return;
  j.bloqueado = true;
  const { p, proposta, verdade } = j.atual;
  const certo = disse === verdade;
  j.feitas++;
  if (certo) { j.certas++; j.seguidas++; ganharXpJogo(5); }
  else { j.seguidas = 0; j.erros.push({ ...p, propostaVF: proposta }); }
  j.melhorSeguidas = Math.max(j.melhorSeguidas, j.seguidas);
  const c = document.getElementById("vf-cartao");
  c.classList.remove("entra");
  c.classList.add(certo ? "ok" : "ko", disse ? "sai-dir" : "sai-esq");
  c.insertAdjacentHTML("beforeend", `<p class="vf-veredicto">${certo ? icone("circle-check") + "Certo" : icone("circle-x") + `Errado. ${verdade ? "Era verdade." : `A resposta é ${esc(maiuscula(p.a))}.`}`}</p>`);
  document.getElementById("vf-certas").textContent = plural(j.certas, "certa", "certas");
  anunciar(certo ? "Certo." : verdade ? "Errado. Era verdade." : `Errado. A resposta é ${p.a}.`);
  j.espera = setTimeout(() => { if (jogo === j && !j.acabou) proximaVF(); }, certo ? 380 : 1200);
}
function terminarVerdadeiro() {
  const j = jogo;
  if (!j || j.acabou) return;
  j.acabou = true;
  const antes = recordeDeJogo("verdadeiro");
  const novo = guardarRecorde("verdadeiro", j.certas);
  marcar("serie", j.melhorSeguidas);
  fimDeJogo({ nome: "Verdadeiro ou falso", titulo: j.certas >= 20 ? "Fantástico." : j.certas >= 12 ? "Muito bem." : "Boa tentativa.",
    numero: fmt(j.certas), legenda: `de ${fmt(j.feitas)} ${j.feitas === 1 ? "certa" : "certas"}`,
    recordeNovo: novo, recordeAntes: antes, unidade: ["certa", "certas"], recomecar: iniciarVerdadeiro,
    erros: j.erros.length ? `<section class="secao"><h2>Para rever</h2><ul class="rever">${j.erros.map(p =>
      `<li><p class="q">${esc(p.q)}</p><p class="a">${esc(maiuscula(p.a))}</p><p class="porque">Disseram-te: ${esc(maiuscula(p.propostaVF))}.</p>${p.e ? `<p class="porque">${esc(p.e)}</p>` : ""}</li>`).join("")}</ul></section>` : "" });
}

// Deslizar um cartão com o dedo ou o rato: chama fn(true) para a direita, fn(false) para a esquerda.
function ligarDeslizar(el, fn) {
  let x0 = null, id = null;
  el.addEventListener("pointerdown", e => { x0 = e.clientX; id = e.pointerId; el.setPointerCapture(id); el.classList.add("a-arrastar"); });
  el.addEventListener("pointermove", e => {
    if (x0 === null || e.pointerId !== id) return;
    const dx = e.clientX - x0;
    el.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`;
    el.classList.toggle("tende-sim", dx > 40);
    el.classList.toggle("tende-nao", dx < -40);
  });
  const soltar = e => {
    if (x0 === null || e.pointerId !== id) return;
    const dx = e.clientX - x0;
    x0 = null;
    el.classList.remove("a-arrastar", "tende-sim", "tende-nao");
    if (Math.abs(dx) > 90) fn(dx > 0); else el.style.transform = "";
  };
  el.addEventListener("pointerup", soltar);
  el.addEventListener("pointercancel", soltar);
}

// =====================================================================
//  Desafio do dia: as mesmas 10 perguntas para toda a gente.
//  O primeiro a abrir cria-o no servidor; os outros recebem o mesmo.
// =====================================================================
const idDiario = (dia = hoje()) => "D" + dia.replace(/-/g, "");
const ehDiario = desafio => desafio && /^D\d{8}$/.test(desafio.id);
async function abrirDesafioDoDia() {
  const nav = navId;
  const dia = hoje();
  render(`<h1 class="titulo">Desafio do dia</h1><p class="sub" role="status" style="margin-top:12px">A preparar as perguntas de hoje…</p>`, { titulo: "Desafio do dia" });
  try {
    // Perguntas de todas as áreas, uma de cada área enquanto houver.
    const porCat = {};
    for (const p of baralhar(BANCO)) (porCat[p.cat] ||= []).push(p);
    const cats = baralhar(Object.keys(porCat));
    const lista = [];
    for (let k = 0; lista.length < PERGUNTAS_DESAFIO; k++) lista.push(porCat[cats[k % cats.length]][Math.floor(k / cats.length)]);
    const { id } = await api("diario", { method: "POST", body: { dia, perguntas: lista.map(p => ({ id: p.id, opcoes: opcoesPara(p) })) } });
    if (nav !== navId) return;
    location.replace("#/desafio/" + encodeURIComponent(id));
  } catch (e) {
    if (nav !== navId) return;
    render(`
      <h1 class="titulo">Não foi possível abrir o desafio de hoje</h1>
      <p class="sub">${esc(e.message)}</p>
      <div class="botoes" style="margin-top:28px"><button class="btn principal grande" type="button" id="tentar">${icone("refresh")}Tentar outra vez</button></div>`,
      { titulo: "Desafio do dia" });
    document.getElementById("tentar").onclick = abrirDesafioDoDia;
  }
}

// =====================================================================
//  Jogos por rondas (10 rondas): a base dos jogos de mapas e bandeiras.
//  cfg: { id, nome, icone, gerar() → rondas, html(r), ligar(r), falha(r) → html, xp }
// =====================================================================
const RONDAS = 10;
function iniciarRondas(cfg) {
  const j = novoJogo({ cfg, nome: cfg.nome, i: 0, lista: cfg.gerar(), pontos: 0, falhas: [], seguidas: 0, melhorSeguidas: 0 });
  if (!j.lista.length) return irPara("jogos");
  j.terminar = () => fimRondas();
  j.tecla = e => {
    const emCampo = e.target.closest && e.target.closest("input, textarea");
    if (e.key === "Enter" && j.respondida && (!e.target.closest || !e.target.closest("button, a"))) { e.preventDefault(); return seguinteRonda(); }
    if (!emCampo && !j.respondida && /^[1-4]$/.test(e.key)) {
      const b = main.querySelector(`[data-k="${+e.key - 1}"]`);
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  };
  mostrarRonda();
}
function mostrarRonda() {
  const j = jogo, r = j.lista[j.i];
  j.respondida = false;
  j.t0 = Date.now();
  render(`
    ${topoJogo({ progresso: j.i / j.lista.length * 100, contador: `${fmt(j.i + 1)} de ${fmt(j.lista.length)}`, contexto: j.cfg.nome, icone: j.cfg.icone })}
    <div class="ronda" id="ronda">${j.cfg.html(r)}</div>
    <div class="ronda-fb" id="ronda-fb" aria-live="polite"></div>`, { titulo: j.cfg.nome, sessao: true, foco: true });
  document.getElementById("sair").onclick = () => fimRondas();
  j.cfg.ligar(r);
}
// Fecha a ronda: certo/errado, pontos ganhos e uma frase a explicar.
function respostaRonda(certo, { pontos = certo ? 1 : 0, texto = "" } = {}) {
  const j = jogo;
  if (!j || j.respondida) return;
  j.respondida = true;
  clearInterval(j.timerRonda);
  const r = j.lista[j.i];
  j.feitas++;
  if (certo) { j.certas++; j.pontos += pontos; j.seguidas++; ganharXpJogo(j.cfg.xp ?? 10); }
  else { j.falhas.push(r); j.seguidas = 0; }
  j.melhorSeguidas = Math.max(j.melhorSeguidas, j.seguidas);
  const ultima = j.i + 1 >= j.lista.length;
  const fb = document.getElementById("ronda-fb");
  fb.innerHTML = `
    <p class="estado ${certo ? "ok" : "ko"}">${icone(certo ? "circle-check" : "circle-x")}<span>${certo ? "Certo." : "Errado."} ${texto}</span>${certo && pontos > 1 ? ` <span class="combo">+${fmt(pontos)} pontos</span>` : ""}</p>
    <div class="botoes"><button class="btn principal grande" type="button" id="seguinte">${ultima ? "Ver resultado" : "Seguinte"}<span class="tecla dica-teclado" aria-hidden="true">Enter</span></button></div>`;
  document.getElementById("seguinte").onclick = seguinteRonda;
  document.getElementById("seguinte").focus({ preventScroll: true });
  const caixa = fb.getBoundingClientRect();
  if (caixa.bottom > innerHeight) fb.scrollIntoView({ block: "end", behavior: movimentoReduzido() ? "auto" : "smooth" });
}
function seguinteRonda() {
  const j = jogo;
  if (!j || !j.respondida) return;
  j.i++;
  if (j.i >= j.lista.length) return fimRondas();
  mostrarRonda();
}
function fimRondas() {
  const j = jogo;
  if (!j || j.acabou) return;
  j.acabou = true;
  clearInterval(j.timerRonda);
  const cfg = j.cfg;
  const usaPontos = cfg.pontos;
  const valor = usaPontos ? j.pontos : j.certas;
  const chave = cfg.recorde || cfg.id;
  const antes = recordeDeJogo(chave);
  const novo = j.feitas === j.lista.length && guardarRecorde(chave, valor);
  marcar("serie", j.melhorSeguidas);
  const unidade = usaPontos ? ["ponto", "pontos"] : ["certa", "certas"];
  fimDeJogo({ nome: cfg.nome, titulo: j.certas === j.lista.length ? "Perfeito." : j.certas >= 7 ? "Muito bem." : j.certas >= 4 ? "Bom caminho." : "Os erros também ensinam.",
    numero: fmt(valor), legenda: usaPontos ? `pontos, ${fmt(j.certas)} de ${fmt(j.feitas)} certas` : `de ${fmt(j.feitas)} ${j.feitas === 1 ? "certa" : "certas"}`,
    recordeNovo: novo, recordeAntes: antes, unidade, recomecar: () => (cfg.recomecar || (() => iniciarRondas(cfg)))(),
    erros: j.falhas.length && cfg.falha ? `<section class="secao"><h2>Para rever</h2><ul class="rever">${j.falhas.map(cfg.falha).join("")}</ul></section>` : "" });
}

// Opções de escolha múltipla (texto) e o que fazer ao escolher.
function opcoesTexto(lista) {
  return `<ul class="opcoes">${lista.map((o, k) => `<li><button class="opcao" type="button" data-k="${k}" aria-keyshortcuts="${k + 1}"><span class="tecla" aria-hidden="true">${k + 1}</span><span>${esc(o)}</span></button></li>`).join("")}</ul>`;
}
function ligarOpcoes(lista, certa, aoResponder) {
  main.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    if (jogo.respondida) return;
    const k = +b.dataset.k, certo = lista[k] === certa;
    main.querySelectorAll("[data-k]").forEach((x, i) => {
      x.disabled = true;
      if (lista[i] === certa) { x.classList.add("certa"); if (certo) x.classList.add("acerto"); }
      else if (i === k) x.classList.add("errada", "falha");
      else x.classList.add("apagada");
    });
    aoResponder(certo, lista[k]);
  });
}

// ---------- Países ----------
const temBandeira = new Set(Object.values(CODIGO_PAIS));
const nomePais = c => PAISES_MAPA[c][0];
const dePais = c => deNome(nomePais(c));
const imgPais = (c, classe = "bandeira-grande", alt = "") =>
  `<img class="${classe}" src="img/bandeiras/${c}.svg" alt="${esc(alt)}" width="64" height="48" decoding="async">`;
// Três países parecidos para confundir: primeiro do mesmo continente.
function outrosPaises(c, n = 3, filtro = () => true) {
  const mesmo = baralhar(Object.keys(PAISES_MAPA).filter(x => x !== c && PAISES_MAPA[x][1] === PAISES_MAPA[c][1] && filtro(x)));
  const resto = baralhar(Object.keys(PAISES_MAPA).filter(x => x !== c && PAISES_MAPA[x][1] !== PAISES_MAPA[c][1] && filtro(x)));
  return [...mesmo, ...resto].slice(0, n);
}
const linhaFalhaPais = (texto) => r => `<li><p class="q">${texto(r)}</p><p class="a">${esc(nomePais(r.c))}</p></li>`;

// Os dados do mapa (contornos) só carregam quando um jogo precisa deles.
async function comMapa(fn) {
  const nav = navId;
  if (typeof MAPA_GEO === "undefined") {
    render(`<p class="sub" role="status" style="margin-top:40px">A carregar o mapa…</p>`, { titulo: "A carregar", sessao: true });
    try { await carregarGeo(); }
    catch (_) {
      if (nav !== navId) return;
      render(`<h1 class="titulo">Não foi possível carregar o mapa</h1><p class="sub">Verifica a ligação à internet e tenta outra vez.</p>
        <div class="botoes" style="margin-top:24px"><button class="btn principal grande" type="button" id="tentar">${icone("refresh")}Tentar outra vez</button></div>`, { titulo: "Mapa" });
      document.getElementById("tentar").onclick = () => comMapa(fn);
      return;
    }
    if (nav !== navId) return;
  }
  fn();
}

// =====================================================================
//  Silhuetas: só o contorno do país. Qual é?
// =====================================================================
function iniciarSilhuetas() {
  comMapa(() => iniciarRondas({
    id: "silhuetas", nome: "Silhuetas", icone: "shapes",
    gerar: () => baralhar(Object.keys(PAISES_MAPA).filter(c => MAPA_GEO.paises[c]?.a >= 4)).slice(0, RONDAS).map(c => ({ c, opcoes: baralhar([c, ...outrosPaises(c, 3, x => MAPA_GEO.paises[x]?.a >= 4)]) })),
    html: r => {
      const [x0, y0, x1, y1] = MAPA_GEO.paises[r.c].m;
      const w = Math.max(x1 - x0, 1), h = Math.max(y1 - y0, 1), m = Math.max(w, h) * 0.08;
      return `<h1 class="pergunta">De que país é este contorno?</h1>
        <svg class="silhueta" viewBox="${x0 - m} ${y0 - m} ${w + 2 * m} ${h + 2 * m}" role="img" aria-label="Contorno de um país por identificar"><path d="${MAPA_GEO.paises[r.c].d}"/></svg>
        ${opcoesTexto(r.opcoes.map(nomePais))}`;
    },
    ligar: r => ligarOpcoes(r.opcoes.map(nomePais), nomePais(r.c), certo => {
      document.querySelector(".silhueta").classList.add(certo ? "ok" : "ko");
      respostaRonda(certo, { texto: certo ? "" : `É ${esc(nomePais(r.c))}.` });
    }),
    falha: r => `<li><p class="q">Silhueta</p><p class="a">${esc(nomePais(r.c))}</p></li>`,
  }));
}

// =====================================================================
//  Bandeira errada: quatro bandeiras parecidas. Qual é a de certo país?
// =====================================================================
const BANDEIRAS_PARECIDAS = [
  ["ro", "td", "ad", "md"], ["id", "mc", "pl", "sg", "at"], ["ie", "ci", "it", "mx", "ne", "in"], ["nl", "lu", "py", "hr", "fr", "ru"],
  ["au", "nz", "fj", "tv"], ["no", "is", "dk", "fi", "se", "fo"], ["sn", "ml", "gn", "cm", "bj"], ["co", "ec", "ve"],
  ["sk", "si", "ru", "rs", "hr"], ["jo", "ps", "sd", "ae", "kw", "eh"], ["gh", "bo", "et", "lt", "gw"], ["ar", "uy", "sv", "hn", "ni", "gt"],
  ["bh", "qa", "pe", "ca", "at", "lv"], ["be", "de", "ug"], ["cn", "vn"], ["us", "lr", "my", "pr"], ["cu", "pr", "ph"],
  ["ye", "eg", "sy", "iq"], ["tr", "tn", "dz", "pk", "mv"], ["kr", "kp", "jp", "bd", "pw"], ["lu", "nl"], ["sa", "pk", "dz", "tm"],
];
function parecidasCom(c) {
  const g = BANDEIRAS_PARECIDAS.filter(g => g.includes(c)).flat().filter(x => x !== c && temBandeira.has(x) && PAISES_MAPA[x]);
  return baralhar([...new Set(g)]);
}
function iniciarBandeiraErrada() {
  const candidatos = Object.keys(PAISES_MAPA).filter(c => temBandeira.has(c));
  iniciarRondas({
    id: "bandeira-errada", nome: "Bandeira certa", icone: "flag",
    gerar: () => {
      // Primeiro as que têm bandeiras parecidas: é aí que está a graça.
      const comGemeas = baralhar(candidatos.filter(c => parecidasCom(c).length >= 2));
      return comGemeas.slice(0, RONDAS).map(c => {
        const outras = [...parecidasCom(c), ...outrosPaises(c, 6, x => temBandeira.has(x))];
        return { c, opcoes: baralhar([c, ...[...new Set(outras)].slice(0, 3)]) };
      });
    },
    html: r => `<h1 class="pergunta">Qual é a bandeira ${esc(dePais(r.c))}?</h1>
      <ul class="bandeiras-grelha">${r.opcoes.map((c, k) => `<li><button class="bandeira-opcao" type="button" data-k="${k}" aria-keyshortcuts="${k + 1}" aria-label="Bandeira ${k + 1}">
        <span class="tecla" aria-hidden="true">${k + 1}</span>${imgPais(c, "bandeira-escolha")}<span class="bandeira-nome" aria-hidden="true">&nbsp;</span></button></li>`).join("")}</ul>`,
    ligar: r => main.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      if (jogo.respondida) return;
      const k = +b.dataset.k, certo = r.opcoes[k] === r.c;
      main.querySelectorAll("[data-k]").forEach((x, i) => {
        x.disabled = true;
        // O espaço do nome já estava reservado: a grelha não mexe ao responder.
        const nome = x.querySelector(".bandeira-nome");
        nome.textContent = nomePais(r.opcoes[i]);
        nome.removeAttribute("aria-hidden");
        x.classList.add(r.opcoes[i] === r.c ? "certa" : i === k ? "errada" : "apagada");
      });
      respostaRonda(certo, { texto: certo ? "" : `Escolheste a bandeira ${esc(dePais(r.opcoes[k]))}.` });
    }),
    falha: r => `<li><div class="rever-bandeira">${imgPais(r.c, "bandeira-media")}<div><p class="q">Bandeira</p><p class="a">${esc(nomePais(r.c))}</p></div></div></li>`,
  });
}

// =====================================================================
//  Bandeira a aparecer: a bandeira destapa-se aos bocados. Escreve o país.
// =====================================================================
const PECAS_X = 6, PECAS_Y = 4, PECAS = PECAS_X * PECAS_Y;
function iniciarBandeiraAparecer() {
  iniciarRondas({
    id: "bandeira-aparecer", nome: "Bandeira a aparecer", icone: "eye", pontos: true, xp: 12,
    gerar: () => baralhar(Object.keys(PAISES_MAPA).filter(c => temBandeira.has(c))).slice(0, RONDAS).map(c => ({ c })),
    html: r => `<h1 class="pergunta">De que país é esta bandeira?</h1>
      <div class="bandeira-tapada">
        ${imgPais(r.c, "bandeira-revelar", "Bandeira por identificar")}
        <div class="pecas" aria-hidden="true">${Array.from({ length: PECAS }, (_, k) => `<i data-p="${k}"></i>`).join("")}</div>
      </div>
      <p class="sub pequeno" id="pecas-info">Quanto mais cedo acertares, mais pontos ganhas.</p>
      <div class="escrever">
        <label class="so-leitor" for="resposta">Nome do país</label>
        <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escreve o país…">
        <button class="btn" type="button" id="nao-sei">Não sei</button>
      </div>`,
    ligar: r => {
      const j = jogo, ordem = baralhar([...Array(PECAS).keys()]);
      let tapadas = PECAS;
      const destapar = () => {
        if (!tapadas) { clearInterval(j.timerRonda); return; }
        main.querySelector(`.pecas [data-p="${ordem[PECAS - tapadas]}"]`)?.classList.add("fora");
        tapadas--;
      };
      destapar();
      j.timerRonda = setInterval(destapar, 700);
      const entrada = document.getElementById("resposta");
      entrada.focus({ preventScroll: true });
      const acabar = certo => {
        main.querySelectorAll(".pecas i").forEach(i => i.classList.add("fora"));
        entrada.disabled = true; document.getElementById("nao-sei").disabled = true;
        const pontos = certo ? Math.max(1, Math.round(10 * (tapadas + 1) / PECAS)) : 0;
        respostaRonda(certo, { pontos, texto: certo ? `${esc(nomePais(r.c))}.` : `É a bandeira ${esc(dePais(r.c))}.` });
      };
      entrada.addEventListener("input", () => { if (INDICE_PAISES.get(normPais(entrada.value)) === r.c) acabar(true); });
      entrada.addEventListener("keydown", e => {
        if (e.key !== "Enter" || jogo.respondida) return;
        e.preventDefault();
        const outro = INDICE_PAISES.get(normPais(entrada.value));
        if (outro && outro !== r.c) { dicaRonda(`Não é ${nomePais(outro)}.`); abanarEl(entrada); entrada.select(); }
        else if (!outro && entrada.value.trim()) { dicaRonda("Não conhecemos esse país. Verifica a ortografia."); abanarEl(entrada); }
      });
      document.getElementById("nao-sei").onclick = () => acabar(false);
    },
    falha: r => `<li><div class="rever-bandeira">${imgPais(r.c, "bandeira-media")}<div><p class="q">Bandeira</p><p class="a">${esc(nomePais(r.c))}</p></div></div></li>`,
  });
}
function dicaRonda(texto) {
  const el = document.getElementById("pecas-info") || document.getElementById("dica-ronda");
  if (el) { el.textContent = texto; el.classList.add("aviso-texto"); }
  anunciar(texto);
}
function abanarEl(el) { el.classList.remove("abanar"); void el.offsetWidth; el.classList.add("abanar"); }

// =====================================================================
//  Onde fica? O nome aparece e tocas no país no mapa.
// =====================================================================
const REGIOES_MAPA = [["mundo", "Mundo"], ...Object.entries(CONTINENTES_MAPA)];
function svgMapaJogo(regiao, classe = "", vistaFixa = null) {
  const G = MAPA_GEO;
  let vista = vistaFixa || [0, 0, G.largura, G.altura];
  if (!vistaFixa && regiao !== "mundo") {
    const [x0, y0, x1, y1] = G.continentes[regiao];
    const m = Math.max(x1 - x0, y1 - y0) * 0.04;
    vista = [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m];
  }
  const paises = Object.keys(PAISES_MAPA);
  return {
    vista,
    html: `<svg class="mapa-svg mapa-jogo-svg ${classe}" viewBox="${vista.join(" ")}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa">
      <path class="esfera" d="${G.esfera}"/>
      <g class="outros">${G.outros.map(d => `<path d="${d}"/>`).join("")}</g>
      <path class="pais antartida" d="${G.antartida.d}"/>
      ${paises.map(c => G.paises[c].d ? `<path class="pais${regiao !== "mundo" && PAISES_MAPA[c][1] !== regiao ? " fora" : ""}" data-c="${c}" d="${G.paises[c].d}"/>` : "").join("")}
      ${paises.filter(c => G.paises[c].a < 3).map(c => `<circle class="pais ponto${regiao !== "mundo" && PAISES_MAPA[c][1] !== regiao ? " fora" : ""}" data-c="${c}" cx="${G.paises[c].p[0]}" cy="${G.paises[c].p[1]}" r="${regiao === "mundo" ? 2 : 1.3}"/>`).join("")}
      <g class="marcas"></g>
    </svg>`,
  };
}
function escolherRegiao({ titulo: t, sub, aoEscolher, regioes = REGIOES_MAPA }) {
  render(`
    ${migalhas([["Jogos", "#/jogos"], [t]])}
    <h1 class="titulo">${esc(t)}</h1>
    <p class="sub">${sub}</p>
    <ul class="modos" style="margin-top:24px">${regioes.map(([id, nome]) => `<li><button class="modo" type="button" data-regiao="${id}">${icone(id === "mundo" ? "globe" : "map")}<span><b>${esc(nome)}</b>${recordeDeJogo(`${jogoRegiao}:${id}`) ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(recordeDeJogo(`${jogoRegiao}:${id}`))}</span>` : ""}</span></button></li>`).join("")}</ul>`, { titulo: t });
  main.querySelectorAll("[data-regiao]").forEach(b => b.onclick = () => aoEscolher(b.dataset.regiao));
}
let jogoRegiao = "";
function iniciarOndeFica(regiao) {
  jogoRegiao = "onde-fica";
  if (!regiao) return comMapa(() => escolherRegiao({ titulo: "Onde fica?", sub: "Aparece o nome de um país e tocas nele no mapa. Escolhe onde queres jogar.", aoEscolher: iniciarOndeFica }));
  comMapa(() => {
    const nomeRegiao = REGIOES_MAPA.find(r => r[0] === regiao)[1];
    iniciarRondas({
      id: "onde-fica", recorde: `onde-fica:${regiao}`, nome: `Onde fica? ${nomeRegiao}`, icone: "map-pin", recomecar: () => iniciarOndeFica(regiao),
      gerar: () => baralhar(Object.keys(PAISES_MAPA).filter(c => (regiao === "mundo" ? MAPA_GEO.paises[c].a >= 25 : PAISES_MAPA[c][1] === regiao))).slice(0, RONDAS).map(c => ({ c })),
      html: r => `<h1 class="pergunta">Onde fica ${esc(nomeComArtigo(r.c))}?</h1>
        <p class="sub pequeno" id="dica-ronda">Toca no país no mapa.</p>
        <div class="mapa-jogo-quadro">${svgMapaJogo(regiao, "a-escolher").html}</div>`,
      ligar: r => {
        const svg = main.querySelector(".mapa-jogo-svg");
        svg.addEventListener("click", e => {
          const el = e.target.closest(".pais[data-c]");
          if (!el || jogo.respondida || el.classList.contains("fora")) return;
          const c = el.dataset.c, certo = c === r.c;
          svg.classList.remove("a-escolher");
          svg.querySelectorAll(`[data-c="${r.c}"]`).forEach(x => x.classList.add("alvo"));
          if (!certo) el.classList.add("errado");
          respostaRonda(certo, { texto: certo ? "" : `Tocaste ${esc(emNome(nomePais(c)))}. ${esc(maiuscula(nomeComArtigo(r.c)))} está a dourado.` });
        });
      },
      falha: r => `<li><p class="q">Onde fica?</p><p class="a">${esc(nomePais(r.c))}</p></li>`,
    });
  });
}
// "a Mongólia", "o Japão", "Portugal" (com o artigo certo, se houver).
const nomeComArtigo = c => {
  const n = nomePais(c), de = dePais(c);
  const m = de.match(/^d([oa]s?) /);
  return m ? `${m[1]} ${n}` : n;
};

// =====================================================================
//  Escreve todos: uma lista (planetas, reis, países da UE…) ou a tabela
//  periódica inteira. Como o mapa: cada nome certo acende e, por semana,
//  cada nome só dá XP uma vez.
// =====================================================================
// Sem acentos primeiro (o \b do JavaScript não conhece letras acentuadas), depois sem "D.", "Dom", artigos…
const semAcentos = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const normLista = s => normPais(semAcentos(s).replace(/\b(d|dom|dona|rei|rainha|o|a|os|as)\b\.?\s/g, " "));
const ROMANOS = ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];
const normRei = s => normLista(String(s).replace(/\b(10|[1-9])\b/g, n => ROMANOS[+n]));
// Itens de uma lista: [{ nome, normas: [...] }]
function itensDaLista(l) {
  if (l.tabela) return ELEMENTOS.map(([z, sim, nome, ...outros]) => ({ id: z, nome, sim, normas: [nome, ...outros].map(normLista) }));
  if (l.paises) return l.itens.map(c => ({ id: c, nome: nomePais(c), normas: [...INDICE_PAISES].filter(([, x]) => x === c).map(([n]) => n) }));
  const norm = l.reis ? normRei : normLista;
  return l.itens.map(([nome, ...outros], k) => ({ id: k, nome, normas: [...new Set([nome, ...outros].map(norm))] }));
}
const LISTA_TABELA = { id: "tabela", nome: "Tabela periódica: os 118 elementos", cat: "ciencias", icone: "atom", tabela: true };

function ecraEscreveTodos() {
  render(`
    ${migalhas([["Jogos", "#/jogos"], ["Escreve todos"]])}
    <h1 class="titulo">Escreve todos</h1>
    <p class="sub">Escolhe uma lista e escreve todos os nomes que souberes. Cada um que acertas acende. Não precisas de acentos nem de maiúsculas.</p>
    <ul class="modos" style="margin-top:24px">${LISTAS.map(l => {
      const rec = recordeDeJogo(`escreve:${l.id}`);
      return `<li><button class="modo" type="button" data-lista="${l.id}">${icone(l.icone)}<span><b>${esc(l.nome)}</b><span>${plural(l.itens.length, "nome", "nomes")}${l.ordem ? ", por ordem" : ""}</span>${rec ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(rec)} de ${fmt(l.itens.length)}</span>` : ""}</span></button></li>`;
    }).join("")}</ul>`, { titulo: "Escreve todos" });
  main.querySelectorAll("[data-lista]").forEach(b => b.onclick = () => iniciarEscreve(LISTAS.find(l => l.id === b.dataset.lista)));
}

function iniciarEscreve(l) {
  const itens = itensDaLista(l);
  const indice = new Map();
  itens.forEach(it => it.normas.forEach(n => { if (n && !indice.has(n)) indice.set(n, it); }));
  const j = novoJogo({ modo: l.tabela ? "tabela" : "escreve", nome: l.nome, lista: l, itens, indice, achados: new Set(), desde: Date.now(), xpGanho: 0, repetidos: 0 });
  j.terminar = () => terminarEscreve(false);
  const norm = l.reis ? normRei : normLista;
  render(`
    ${topoJogo({ progresso: 0, contador: `<span id="esc-conta">0 de ${fmt(itens.length)}</span>`, contexto: "Escreve todos", icone: "keyboard" })}
    <h1 class="titulo" style="margin-top:16px">${esc(l.nome)}</h1>
    <div class="mapa-barra escrever-barra">
      <label class="so-leitor" for="esc-entrada">Escreve um nome</label>
      <input class="entrada" id="esc-entrada" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${l.tabela ? "Escreve um elemento…" : "Escreve um nome…"}">
      <span class="mapa-relogio num" id="esc-relogio">${icone("timer")}<span>0:00</span></span>
      <button class="btn" type="button" id="esc-desistir">Desistir</button>
    </div>
    <p class="mapa-dica" id="esc-dica" aria-live="polite"></p>
    <div id="esc-quadro">${l.tabela ? tabelaPeriodicaHtml() : listaHtml(l, itens)}</div>`, { titulo: l.nome, sessao: true, foco: true });
  document.getElementById("sair").onclick = () => terminarEscreve(false);
  document.getElementById("esc-desistir").onclick = () => terminarEscreve(false);
  const entrada = document.getElementById("esc-entrada");
  entrada.focus({ preventScroll: true });
  j.timer = setInterval(() => {
    const el = document.querySelector("#esc-relogio span");
    if (el && jogo === j) el.textContent = fmtRelogio(Date.now() - j.desde);
  }, 500);
  entrada.addEventListener("input", () => {
    clearTimeout(j.espera);
    const v = norm(entrada.value);
    if (!v) return;
    const it = indice.get(v);
    // Pode estar a meio de outro nome (ex.: "Sancho I" → "Sancho II"): espera um pouco.
    const aMeio = [...indice.keys()].some(n => n !== v && n.startsWith(v) && !j.achados.has(indice.get(n).id));
    if (it && !j.achados.has(it.id)) {
      if (aMeio) j.espera = setTimeout(() => acertarEscreve(it), 900);
      else acertarEscreve(it);
    } else if (it) j.espera = setTimeout(() => { dicaEscreve(`Já escreveste ${it.nome}.`); entrada.value = ""; }, 700);
  });
  entrada.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    clearTimeout(j.espera);
    const it = indice.get(norm(entrada.value));
    if (it && !j.achados.has(it.id)) acertarEscreve(it);
    else if (it) { dicaEscreve(`Já escreveste ${it.nome}.`); entrada.value = ""; }
    else if (entrada.value.trim()) { dicaEscreve("Não está na lista. Verifica a ortografia.", true); abanarEl(entrada); }
  });
}
function dicaEscreve(texto, erro = false) {
  const el = document.getElementById("esc-dica");
  if (!el) return;
  el.textContent = texto;
  el.classList.toggle("erro", erro);
}
function acertarEscreve(it) {
  const j = jogo;
  if (!j || j.acabou || j.achados.has(it.id)) return;
  j.achados.add(it.id);
  j.certas = j.feitas = j.achados.size;
  const chave = `lista:${j.lista.id}:${it.id}`;
  if (xpMapaLivre(chave)) { gastarXpMapa(chave); ganharXpJogo(2); j.xpGanho += 2; } else j.repetidos++;
  const entrada = document.getElementById("esc-entrada");
  entrada.value = "";
  dicaEscreve("");
  const el = document.querySelector(`#esc-quadro [data-id="${it.id}"]`);
  if (el) {
    el.classList.add("achado", "novo");
    const nome = el.querySelector(".nome-item");
    if (nome) nome.textContent = it.nome;
    if (!j.lista.tabela && !j.lista.ordem) document.getElementById("esc-achados").insertAdjacentHTML("beforeend", `<li class="novo">${esc(it.nome)}</li>`);
  } else if (!j.lista.tabela) document.getElementById("esc-achados")?.insertAdjacentHTML("beforeend", `<li class="novo">${esc(it.nome)}</li>`);
  const total = j.itens.length;
  document.getElementById("esc-conta").textContent = `${fmt(j.achados.size)} de ${fmt(total)}`;
  const b = document.querySelector(".quiz-barra > i");
  if (b) b.style.width = `${j.achados.size / total * 100}%`;
  const falta = document.getElementById("esc-faltam");
  if (falta) falta.textContent = total - j.achados.size ? `Faltam ${fmt(total - j.achados.size)}.` : "";
  anunciar(`${it.nome}. ${j.achados.size} de ${total}.`);
  if (j.achados.size === total) terminarEscreve(true);
}
function terminarEscreve(completo) {
  const j = jogo;
  if (!j || j.acabou) return;
  j.acabou = true;
  const l = j.lista, total = j.itens.length, n = j.achados.size;
  const tempo = Date.now() - j.desde;
  j.feitas = j.certas = n; // para as estatísticas de uso
  let bonus = 0;
  if (completo) {
    const chave = `lista-bonus:${l.id}`;
    if (xpMapaLivre(chave)) { gastarXpMapa(chave); bonus = Math.min(50, 10 + total); ganharXpJogo(bonus, 0); }
  }
  const chaveRec = `escreve:${l.id}`;
  const antes = recordeDeJogo(chaveRec);
  const novo = guardarRecorde(chaveRec, n);
  const faltam = j.itens.filter(it => !j.achados.has(it.id));
  const recomecar = () => iniciarEscreve(l);
  fimDeJogo({ nome: l.nome, titulo: completo ? "Escreveste todos!" : n >= total * 0.7 ? "Quase todos." : n ? "Bom começo." : "Fica para a próxima.",
    numero: `${fmt(n)}`, legenda: `de ${fmt(total)} em ${fmtRelogio(tempo)}`, recordeNovo: novo, recordeAntes: antes,
    unidade: ["nome", "nomes"], recomecar,
    extra: `${bonus ? `<p class="sub" style="margin-top:8px">Bónus por escreveres todos: ${fmt(bonus)} XP.</p>` : ""}${j.repetidos ? `<p class="sub" style="margin-top:8px">${j.repetidos === 1 ? "1 nome já tinha" : `${fmt(j.repetidos)} nomes já tinham`} dado XP esta semana; voltam a dar na segunda-feira.</p>` : ""}
      ${l.tabela ? `<div style="margin-top:24px">${tabelaPeriodicaHtml({ achados: j.achados, fim: true })}</div>` : ""}`,
    erros: faltam.length ? `<section class="secao"><h2>Faltaram (${fmt(faltam.length)})</h2><p class="faltaram">${faltam.map(it => esc(it.nome)).join(", ")}.</p></section>` : "" });
}
function listaHtml(l, itens) {
  if (l.ordem) return `<ol class="lista-ordem">${itens.map((it, k) => `<li data-id="${it.id}"><span class="num">${k + 1}</span><span class="nome-item">?</span></li>`).join("")}</ol>`;
  return `<p class="sub pequeno" id="esc-faltam">Faltam ${fmt(itens.length)}.</p><ul class="lista-achados" id="esc-achados"></ul>`;
}

// ---------- Tabela periódica ----------
function tabelaPeriodicaHtml({ achados = null, fim = false, mostrar = "simbolos", clicavel = false } = {}) {
  const celulas = ELEMENTOS.map(([z, sim, nome]) => {
    const [col, lin] = posicaoElemento(z);
    const visto = achados ? achados.has(z) : mostrar === "simbolos";
    const cls = `elemento t-${tipoElemento(z)}${achados && achados.has(z) ? " achado" : ""}${fim && achados && !achados.has(z) ? " faltou" : ""}`;
    const conteudo = `<span class="z">${z}</span><span class="sim">${visto || fim ? sim : ""}</span><span class="nome-item">${achados && (visto || fim) ? esc(nome) : ""}</span>`;
    const tag = clicavel ? "button" : "div";
    return `<${tag} class="${cls}" data-id="${z}" style="grid-column:${col};grid-row:${lin}"${clicavel ? ` type="button" aria-label="Elemento ${z}"` : ""}>${conteudo}</${tag}>`;
  }).join("");
  return `<div class="tabela-scroll"><div class="tabela-periodica" role="img" aria-label="Tabela periódica">
    ${celulas}
    <div class="marca-f" style="grid-column:3;grid-row:6">57–71</div>
    <div class="marca-f" style="grid-column:3;grid-row:7">89–103</div>
  </div></div>`;
}

function ecraTabela() {
  render(`
    ${migalhas([["Jogos", "#/jogos"], ["Tabela periódica"]])}
    <h1 class="titulo">Tabela periódica</h1>
    <p class="sub">Três maneiras de aprender os 118 elementos.</p>
    <ul class="modos" style="margin-top:24px">
      <li><button class="modo" type="button" id="t-escreve">${icone("keyboard")}<span><b>Escreve todos os elementos</b><span>Os símbolos estão lá para ajudar: escreve o nome de cada elemento e vê-o acender.</span>${recordeDeJogo("escreve:tabela") ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(recordeDeJogo("escreve:tabela"))} de 118</span>` : ""}</span></button></li>
      <li><button class="modo" type="button" id="t-onde">${icone("map-pin")}<span><b>Onde está?</b><span>Aparece o nome de um elemento e tocas no sítio dele na tabela.</span>${recordeDeJogo("tabela-onde") ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(recordeDeJogo("tabela-onde"))} de 10</span>` : ""}</span></button></li>
      <li><button class="modo" type="button" id="t-simbolo">${icone("atom")}<span><b>Símbolos</b><span>Qual é o símbolo do ouro? E que elemento é o Na?</span>${recordeDeJogo("tabela-simbolos") ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(recordeDeJogo("tabela-simbolos"))} de 10</span>` : ""}</span></button></li>
    </ul>
    <section class="secao"><h2>A tabela</h2>${tabelaPeriodicaHtml()}</section>`, { titulo: "Tabela periódica" });
  document.getElementById("t-escreve").onclick = () => iniciarEscreve(LISTA_TABELA);
  document.getElementById("t-onde").onclick = iniciarTabelaOnde;
  document.getElementById("t-simbolo").onclick = iniciarTabelaSimbolos;
}

// Os primeiros 56 e os mais famosos aparecem mais vezes.
const ELEMENTOS_CONHECIDOS = new Set([...Array(56).keys()].map(k => k + 1).concat([74, 78, 79, 80, 82, 86, 88, 92, 94]));
const elementosParaJogo = () => baralhar(ELEMENTOS.filter(e => ELEMENTOS_CONHECIDOS.has(e[0]) || Math.random() < 0.25)).slice(0, RONDAS);
const nomeEl = z => ELEMENTOS[z - 1][2];
const artigoEl = z => ["Prata", "Platina"].includes(nomeEl(z)) ? "a" : "o";

function iniciarTabelaOnde() {
  iniciarRondas({
    id: "tabela-onde", nome: "Tabela periódica: onde está?", icone: "atom", recomecar: iniciarTabelaOnde,
    gerar: () => elementosParaJogo().map(e => ({ z: e[0] })),
    html: r => `<h1 class="pergunta">Onde está ${artigoEl(r.z)} ${esc(nomeEl(r.z).toLowerCase())}?</h1>
      <p class="sub pequeno">Toca no sítio dele na tabela. Os números ajudam.</p>
      ${tabelaPeriodicaHtml({ mostrar: "nada", clicavel: true })}`,
    ligar: r => main.querySelectorAll(".tabela-periodica .elemento").forEach(b => b.onclick = () => {
      if (jogo.respondida) return;
      const z = +b.dataset.id, certo = z === r.z;
      const alvo = main.querySelector(`.tabela-periodica [data-id="${r.z}"]`);
      alvo.classList.add("alvo");
      alvo.querySelector(".sim").textContent = ELEMENTOS[r.z - 1][1];
      if (!certo) { b.classList.add("errado"); b.querySelector(".sim").textContent = ELEMENTOS[z - 1][1]; }
      main.querySelectorAll(".tabela-periodica .elemento").forEach(x => x.disabled = true);
      respostaRonda(certo, { texto: certo ? `${nomeEl(r.z)}, número atómico ${r.z}.` : `Tocaste no ${nomeEl(z).toLowerCase()} (${ELEMENTOS[z - 1][1]}). ${maiuscula(artigoEl(r.z))} ${nomeEl(r.z).toLowerCase()} é o número ${r.z}, a dourado.` });
    }),
    falha: r => `<li><p class="q">Onde está ${artigoEl(r.z)} ${esc(nomeEl(r.z).toLowerCase())}?</p><p class="a">Número ${r.z}, ${esc(ELEMENTOS[r.z - 1][1])}</p></li>`,
  });
}

function iniciarTabelaSimbolos() {
  iniciarRondas({
    id: "tabela-simbolos", nome: "Tabela periódica: símbolos", icone: "atom", recomecar: iniciarTabelaSimbolos,
    gerar: () => elementosParaJogo().map(e => {
      const inverso = Math.random() < 0.5;
      // Opções parecidas: símbolos que começam pela mesma letra, se houver.
      const parecidos = baralhar(ELEMENTOS.filter(x => x[0] !== e[0] && x[1][0] === e[1][0]));
      const outros = [...parecidos, ...baralhar(ELEMENTOS.filter(x => x[0] !== e[0] && ELEMENTOS_CONHECIDOS.has(x[0])))];
      const tres = [...new Map(outros.map(x => [x[0], x])).values()].slice(0, 3);
      return { z: e[0], inverso, opcoes: baralhar([e, ...tres]).map(x => inverso ? x[2] : x[1]) };
    }),
    html: r => `<div class="simbolo-grande">${r.inverso ? `<span class="z">${r.z}</span>${esc(ELEMENTOS[r.z - 1][1])}` : `<span class="z">${r.z}</span>?`}</div>
      <h1 class="pergunta">${r.inverso ? `Que elemento tem o símbolo ${esc(ELEMENTOS[r.z - 1][1])}?` : `Qual é o símbolo d${artigoEl(r.z)} ${esc(nomeEl(r.z).toLowerCase())}?`}</h1>
      ${opcoesTexto(r.opcoes)}`,
    ligar: r => ligarOpcoes(r.opcoes, r.inverso ? nomeEl(r.z) : ELEMENTOS[r.z - 1][1], certo =>
      respostaRonda(certo, { texto: `${ELEMENTOS[r.z - 1][1]} é ${artigoEl(r.z)} ${nomeEl(r.z).toLowerCase()}, número atómico ${r.z}.` })),
    falha: r => `<li><p class="q">${esc(nomeEl(r.z))}</p><p class="a">${esc(ELEMENTOS[r.z - 1][1])}</p></li>`,
  });
}

// =====================================================================
//  Dados partilhados: acontecimentos com data e números dos países.
// =====================================================================
let _acontecimentos = null;
function acontecimentos() {
  if (_acontecimentos) return _acontecimentos;
  const anos = TABELAS.find(t => t.id === "anos").itens.map(([ev, ano]) => [parseInt(ano, 10), ev]).filter(([a]) => Number.isFinite(a));
  const vistos = new Set();
  _acontecimentos = [...anos, ...ACONTECIMENTOS_EXTRA].filter(([a, ev]) => !vistos.has(ev) && vistos.add(ev)).map(([ano, nome]) => ({ ano, nome }));
  return _acontecimentos;
}
const fmtAno = a => a < 0 ? `${fmt(-a)} a.C.` : String(a);
const paisesComDados = () => Object.keys(PAISES_MAPA).filter(c => JOGOS_GEO[c] && JOGOS_GEO[c][0] >= 100000);
const popDe = c => JOGOS_GEO[c][0], areaDe = c => JOGOS_GEO[c][1];
function fmtPop(n) {
  if (n >= 1e9) return `${(n / 1e9).toLocaleString("pt-PT", { maximumFractionDigits: 2 })} mil milhões`;
  if (n >= 1e6) return `${(n / 1e6).toLocaleString("pt-PT", { maximumFractionDigits: n >= 1e7 ? 0 : 1 })} milhões`;
  return `${fmt(Math.round(n / 1000) * 1000)}`;
}
const fmtArea = n => `${fmt(n >= 10000 ? Math.round(n / 1000) * 1000 : n)} km²`;

// =====================================================================
//  Mais ou menos: o segundo tem mais ou menos do que o primeiro?
//  Acertas e o segundo passa a ser o primeiro. Um erro acaba o jogo.
// =====================================================================
const TEMAS_MAIS_MENOS = {
  populacao: { nome: "População", sub: "Que país tem mais habitantes?", icone: "users",
    itens: () => paisesComDados().map(c => ({ id: c, nome: nomePais(c), valor: popDe(c), texto: `${fmtPop(popDe(c))} de habitantes`, img: c })),
    pergunta: (a, b) => `${maiuscula(nomeComArtigo(b.id))} tem mais ou menos habitantes do que ${nomeComArtigo(a.id)}?`, mais: "Mais", menos: "Menos" },
  area: { nome: "Área", sub: "Que país é maior?", icone: "map",
    itens: () => paisesComDados().map(c => ({ id: c, nome: nomePais(c), valor: areaDe(c), texto: fmtArea(areaDe(c)), img: c })),
    pergunta: (a, b) => `${maiuscula(nomeComArtigo(b.id))} é maior ou mais pequeno do que ${nomeComArtigo(a.id)}?`, mais: "Maior", menos: "Mais pequeno" },
  datas: { nome: "Datas da história", sub: "O que aconteceu primeiro?", icone: "history",
    itens: () => acontecimentos().map((e, k) => ({ id: k, nome: e.nome, valor: e.ano, texto: fmtAno(e.ano) })),
    pergunta: (a, b) => `Isto aconteceu antes ou depois?`, mais: "Depois", menos: "Antes" },
};
function ecraMaisMenos() {
  render(`
    ${migalhas([["Jogos", "#/jogos"], ["Mais ou menos"]])}
    <h1 class="titulo">Mais ou menos</h1>
    <p class="sub">Vês um valor e adivinhas se o seguinte é maior ou menor. Quantas acertas seguidas?</p>
    <ul class="modos" style="margin-top:24px">${Object.entries(TEMAS_MAIS_MENOS).map(([id, t]) => `<li><button class="modo" type="button" data-tema="${id}">${icone(t.icone)}<span><b>${esc(t.nome)}</b><span>${esc(t.sub)}</span>${recordeDeJogo(`mais-menos:${id}`) ? `<span class="recorde">${icone("trophy")}Recorde: ${plural(recordeDeJogo(`mais-menos:${id}`), "seguida", "seguidas")}</span>` : ""}</span></button></li>`).join("")}</ul>`, { titulo: "Mais ou menos" });
  main.querySelectorAll("[data-tema]").forEach(b => b.onclick = () => iniciarMaisMenos(b.dataset.tema));
}
function iniciarMaisMenos(tema) {
  const t = TEMAS_MAIS_MENOS[tema];
  const fila = baralhar(t.itens());
  const j = novoJogo({ modo: "mais-menos", nome: `Mais ou menos: ${t.nome}`, tema, t, fila, k: 1, a: fila[0], b: null });
  j.terminar = () => terminarMaisMenos();
  j.tecla = e => {
    if (j.bloqueado) return;
    if (e.key === "ArrowUp" || e.key === "2") { e.preventDefault(); responderMaisMenos(true); }
    if (e.key === "ArrowDown" || e.key === "1") { e.preventDefault(); responderMaisMenos(false); }
  };
  proximoMaisMenos();
}
function proximoMaisMenos() {
  const j = jogo, t = j.t;
  // O seguinte não pode ter o mesmo valor (não haveria resposta certa).
  while (j.k < j.fila.length && j.fila[j.k].valor === j.a.valor) j.k++;
  if (j.k >= j.fila.length) return terminarMaisMenos();
  j.b = j.fila[j.k++];
  j.bloqueado = false;
  const cartao = (x, revelar) => `<div class="mm-cartao">
      ${x.img ? imgPais(x.img, "bandeira-media", "") : `<span class="mm-icone">${icone(t.icone)}</span>`}
      <p class="mm-nome">${esc(x.nome)}</p>
      <p class="mm-valor" ${revelar ? "" : `id="mm-oculto"`}>${revelar ? esc(x.texto) : "?"}</p>
    </div>`;
  render(`
    ${topoJogo({ progresso: Math.min(100, j.certas * 5), contador: `${plural(j.certas, "seguida", "seguidas")}`, contexto: `Mais ou menos: ${t.nome}`, icone: t.icone })}
    <div class="mm">
      ${cartao(j.a, true)}
      <p class="mm-vs" aria-hidden="true">vs</p>
      ${cartao(j.b, false)}
    </div>
    <h1 class="pergunta mm-pergunta">${esc(t.pergunta(j.a, j.b))}</h1>
    <div class="vf-botoes">
      <button class="btn grande" type="button" id="mm-menos" aria-keyshortcuts="ArrowDown">${icone(j.tema === "datas" ? "back" : "arrow-down")}${t.menos}</button>
      <button class="btn grande" type="button" id="mm-mais" aria-keyshortcuts="ArrowUp">${icone(j.tema === "datas" ? "chevron" : "arrow-up")}${t.mais}</button>
    </div>
    <div class="ronda-fb" id="ronda-fb" aria-live="polite"></div>`, { titulo: "Mais ou menos", sessao: true, foco: true });
  document.getElementById("sair").onclick = () => terminarMaisMenos();
  document.getElementById("mm-mais").onclick = () => responderMaisMenos(true);
  document.getElementById("mm-menos").onclick = () => responderMaisMenos(false);
}
function responderMaisMenos(mais) {
  const j = jogo;
  if (!j || j.bloqueado || j.acabou) return;
  j.bloqueado = true;
  const certo = mais === (j.b.valor > j.a.valor);
  j.feitas++;
  const oculto = document.getElementById("mm-oculto");
  oculto.textContent = j.b.texto;
  oculto.classList.add(certo ? "ok" : "ko");
  document.querySelectorAll(".vf-botoes .btn").forEach(b => b.disabled = true);
  if (certo) {
    j.certas++;
    ganharXpJogo(8);
    anunciar(`Certo. ${j.b.texto}.`);
    j.espera = setTimeout(() => { if (jogo !== j) return; j.a = j.b; proximoMaisMenos(); }, 1100);
  } else {
    anunciar(`Errado. ${j.b.texto}.`);
    document.getElementById("ronda-fb").innerHTML = `<p class="estado ko">${icone("circle-x")}<span>Errado. ${esc(j.b.nome)}: ${esc(j.b.texto)}.</span></p>
      <div class="botoes"><button class="btn principal grande" type="button" id="seguinte">Ver resultado</button></div>`;
    document.getElementById("seguinte").onclick = () => terminarMaisMenos();
    document.getElementById("seguinte").focus();
  }
}
function terminarMaisMenos() {
  const j = jogo;
  if (!j || j.acabou) return;
  j.acabou = true;
  const chave = `mais-menos:${j.tema}`;
  const antes = recordeDeJogo(chave);
  const novo = guardarRecorde(chave, j.certas);
  marcar("serie", j.certas);
  fimDeJogo({ nome: j.nome, titulo: j.certas >= 15 ? "Fantástico." : j.certas >= 8 ? "Muito bem." : j.certas >= 3 ? "Bom caminho." : "Fica para a próxima.",
    numero: fmt(j.certas), legenda: j.certas === 1 ? "certa seguida" : "certas seguidas", recordeNovo: novo, recordeAntes: antes,
    unidade: ["seguida", "seguidas"], recomecar: () => iniciarMaisMenos(j.tema) });
}

// =====================================================================
//  Ordenar: põe 5 coisas pela ordem certa (toca por ordem).
// =====================================================================
const TEMAS_ORDENAR = [
  { id: "datas", nome: "Acontecimentos", criterio: "do mais antigo para o mais recente",
    gerar: () => baralhar(acontecimentos()).slice(0, 5).map(e => ({ nome: e.nome, valor: e.ano, info: fmtAno(e.ano) })) },
  { id: "populacao", nome: "População", criterio: "do que tem mais habitantes para o que tem menos",
    gerar: () => baralhar(paisesComDados()).slice(0, 5).map(c => ({ nome: nomePais(c), valor: -popDe(c), info: fmtPop(popDe(c)) })) },
  { id: "area", nome: "Área", criterio: "do maior para o mais pequeno",
    gerar: () => baralhar(paisesComDados()).slice(0, 5).map(c => ({ nome: nomePais(c), valor: -areaDe(c), info: fmtArea(areaDe(c)) })) },
  { id: "elementos", nome: "Número atómico", criterio: "do número atómico mais baixo para o mais alto",
    gerar: () => baralhar(ELEMENTOS.filter(e => ELEMENTOS_CONHECIDOS.has(e[0]))).slice(0, 5).map(e => ({ nome: `${e[2]} (${e[1]})`, valor: e[0], info: `n.º ${e[0]}` })) },
  { id: "reis", nome: "Reis de Portugal", criterio: "do primeiro a reinar para o último",
    gerar: () => baralhar(LISTAS.find(l => l.id === "reis").itens.map((r, k) => ({ nome: r[0], valor: k, info: `${k + 1}.º rei` }))).slice(0, 5) },
  { id: "planetas", nome: "Planetas", criterio: "do mais perto do Sol para o mais longe",
    gerar: () => baralhar(LISTAS.find(l => l.id === "planetas").itens.map((p, k) => ({ nome: p[0], valor: k, info: `${k + 1}.º planeta` }))).slice(0, 5) },
];
function iniciarOrdenar() {
  iniciarRondas({
    id: "ordenar", nome: "Ordenar", icone: "list-ordered", pontos: true, xp: 10,
    gerar: () => Array.from({ length: 6 }, (_, k) => {
      const tema = TEMAS_ORDENAR[(k + Math.floor(Math.random() * TEMAS_ORDENAR.length)) % TEMAS_ORDENAR.length];
      const itens = tema.gerar();
      return { tema, itens, certa: itens.slice().sort((a, b) => a.valor - b.valor) };
    }),
    html: r => `<h1 class="pergunta">${esc(r.tema.nome)}</h1>
      <p class="sub">Toca por ordem, ${esc(r.tema.criterio)}. Toca outra vez para tirar.</p>
      <ol class="ordem-slots" id="ordem-slots">${r.itens.map((_, k) => `<li data-slot="${k}"><span class="num">${k + 1}</span><span class="nome-item"></span></li>`).join("")}</ol>
      <ul class="ordem-opcoes" id="ordem-opcoes">${r.itens.map((it, k) => `<li><button class="opcao" type="button" data-o="${k}"><span>${esc(it.nome)}</span></button></li>`).join("")}</ul>
      <div class="botoes"><button class="btn principal grande" type="button" id="ordem-ver" disabled>Verificar</button></div>`,
    ligar: r => {
      const escolha = [];
      const desenhar = () => {
        main.querySelectorAll("[data-slot]").forEach((li, k) => {
          const it = escolha[k] != null ? r.itens[escolha[k]] : null;
          li.querySelector(".nome-item").textContent = it ? it.nome : "";
          li.classList.toggle("cheio", !!it);
          li.dataset.o = escolha[k] ?? "";
        });
        main.querySelectorAll("[data-o]").forEach(b => { if (b.tagName === "BUTTON") b.classList.toggle("usada", escolha.includes(+b.dataset.o)); });
        document.getElementById("ordem-ver").disabled = escolha.length < r.itens.length;
      };
      main.querySelectorAll("#ordem-opcoes [data-o]").forEach(b => b.onclick = () => {
        if (jogo.respondida) return;
        const o = +b.dataset.o, i = escolha.indexOf(o);
        if (i >= 0) escolha.splice(i, 1); else escolha.push(o);
        desenhar();
      });
      main.querySelectorAll("[data-slot]").forEach(li => li.onclick = () => {
        if (jogo.respondida || li.dataset.o === "") return;
        escolha.splice(escolha.indexOf(+li.dataset.o), 1);
        desenhar();
      });
      document.getElementById("ordem-ver").onclick = () => {
        const certos = escolha.filter((o, k) => r.itens[o] === r.certa[k]).length;
        main.querySelectorAll("[data-slot]").forEach((li, k) => {
          const ok = r.itens[escolha[k]] === r.certa[k];
          li.classList.add(ok ? "ok" : "ko");
          li.insertAdjacentHTML("beforeend", `<span class="info">${esc(r.itens[escolha[k]].info)}</span>`);
        });
        main.querySelectorAll("#ordem-opcoes button, #ordem-ver").forEach(b => b.disabled = true);
        respostaRonda(certos === r.itens.length, { pontos: certos * 2, texto: certos === r.itens.length ? "Tudo no sítio." :
          `${plural(certos, "no sítio certo", "no sítio certo")}. A ordem certa: ${r.certa.map(x => esc(x.nome)).join(" → ")}.` });
        if (certos && certos < r.itens.length) { jogo.pontos += certos * 2; ganharXpJogo(certos * 2, 1); }
      };
    },
    falha: r => `<li><p class="q">${esc(r.tema.nome)}, ${esc(r.tema.criterio)}</p><p class="a">${r.certa.map(x => esc(x.nome)).join(" → ")}</p></li>`,
  });
}

// =====================================================================
//  Liga os pares: 5 de um lado, 5 do outro. Toca num e depois no par.
// =====================================================================
const FONTES_PARES_FORA = new Set(["bandeiras", "jogadores-equipa", "anos", "olimpicos", "mundiais"]);
function iniciarPares(cat = null) {
  iniciarRondas({
    id: cat ? `pares-${cat}` : "pares", nome: cat ? `Liga os pares: ${CATEGORIAS[cat].nome}` : "Liga os pares", icone: "link", pontos: true, xp: 8,
    recomecar: () => iniciarPares(cat),
    gerar: () => baralhar(TABELAS.filter(t => !FONTES_PARES_FORA.has(t.id) && (!cat || t.cat === cat) && new Set(t.itens.map(i => i[1])).size >= 5)).slice(0, 5).map(t => {
      const usados = new Set(), pares = [];
      for (const [a, b] of baralhar(t.itens)) { if (usados.has(b) || usados.has(a)) continue; usados.add(a); usados.add(b); pares.push([a, b]); if (pares.length === 5) break; }
      return { t, pares, direita: baralhar(pares.map(p => p[1])) };
    }),
    html: r => `<h1 class="pergunta">${esc(r.t.titulo)}</h1>
      <p class="sub">Toca num da esquerda e depois no par dele à direita.</p>
      <div class="pares">
        <ul>${r.pares.map(([a], k) => `<li><button class="par" type="button" data-e="${k}">${esc(maiuscula(a))}</button></li>`).join("")}</ul>
        <ul>${r.direita.map((b, k) => `<li><button class="par" type="button" data-d="${k}">${esc(maiuscula(b))}</button></li>`).join("")}</ul>
      </div>`,
    ligar: r => {
      let sel = null, erros = 0, feitos = 0;
      const esq = [...main.querySelectorAll("[data-e]")], dir = [...main.querySelectorAll("[data-d]")];
      esq.forEach(b => b.onclick = () => { esq.forEach(x => x.classList.remove("sel")); sel = +b.dataset.e; b.classList.add("sel"); });
      dir.forEach(b => b.onclick = () => {
        if (sel === null || jogo.respondida) { dir.forEach(x => x.classList.remove("pisca")); return; }
        const certo = r.pares[sel][1] === r.direita[+b.dataset.d];
        if (certo) {
          esq[sel].classList.remove("sel"); esq[sel].classList.add("ok"); b.classList.add("ok");
          esq[sel].disabled = b.disabled = true; feitos++; sel = null;
          anunciar("Par certo.");
          if (feitos === r.pares.length) respostaRonda(true, { pontos: Math.max(1, 10 - erros * 2), texto: erros ? `Ligaste tudo, com ${plural(erros, "erro", "erros")}.` : "Sem erros." });
        } else {
          erros++;
          b.classList.add("ko"); setTimeout(() => b.classList.remove("ko"), 500);
          anunciar("Esse não é o par.");
        }
      });
    },
    falha: r => `<li><p class="q">${esc(r.t.titulo)}</p><p class="a">${r.pares.map(([a, b]) => `${esc(maiuscula(a))} → ${esc(b)}`).join("; ")}</p></li>`,
  });
}

// =====================================================================
//  Pistas: adivinha o país. As pistas vão do mais difícil ao mais fácil.
// =====================================================================
function valorTabela(id, pais) {
  const t = TABELAS.find(t => t.id === id);
  const it = t && t.itens.find(i => i[0] === pais);
  return it ? it[1] : null;
}
function pistasDoPais(c) {
  const nome = nomePais(c);
  const nomeTab = Object.keys(CODIGO_PAIS).find(n => CODIGO_PAIS[n] === c) || nome;
  const [pop, area, , , vz] = JOGOS_GEO[c];
  const viz = vz ? vz.split(" ").filter(x => PAISES_MAPA[x]) : [];
  const p = [];
  p.push(`Tem cerca de ${fmtPop(pop)} de habitantes e ${fmtArea(area)}.`);
  p.push(`Fica ${emNome(CONTINENTES_MAPA[PAISES_MAPA[c][1]])}.`);
  const lingua = valorTabela("linguas-oficiais", nomeTab), moeda = valorTabela("moedas", nomeTab), gent = valorTabela("gentilicos", nomeTab);
  const monumento = TABELAS.find(t => t.id === "monumentos-pais").itens.find(i => i[1] === nomeTab);
  if (lingua) p.push(`Língua oficial: ${lingua.toLowerCase()}.`);
  if (moeda) p.push(`Moeda: ${moeda}.`);
  p.push(viz.length ? `Faz fronteira com ${plural(viz.length, "país", "países")}.` : "Não tem fronteiras terrestres com outros países.");
  if (monumento) p.push(`Lá fica ${monumento[0]}.`);
  if (gent) p.push(`Gentílico: ${gent.toLowerCase()}.`);
  if (viz.length) p.push(`Vizinhos: ${listaPt(viz.slice(0, 4).map(nomePais))}${viz.length > 4 ? " e outros" : ""}.`);
  const cap = valorTabela("capitais", nomeTab);
  if (cap) p.push(`A capital é ${cap}.`);
  if (temBandeira.has(c)) p.push({ bandeira: c });
  return p;
}
function iniciarPistas() {
  const candidatos = Object.keys(PAISES_MAPA).filter(c => JOGOS_GEO[c] && valorTabela("capitais", Object.keys(CODIGO_PAIS).find(n => CODIGO_PAIS[n] === c)));
  iniciarRondas({
    id: "pistas", nome: "Pistas", icone: "search", pontos: true, xp: 12,
    gerar: () => baralhar(candidatos).slice(0, 5).map(c => ({ c, pistas: pistasDoPais(c), vistas: 1 })),
    html: r => `<h1 class="pergunta">Que país é?</h1>
      <ol class="pistas" id="pistas"></ol>
      <p class="sub pequeno" id="dica-ronda">Quanto menos pistas precisares, mais pontos ganhas.</p>
      <div class="escrever">
        <label class="so-leitor" for="resposta">Nome do país</label>
        <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escreve o país…">
        <button class="btn" type="button" id="mais-pista">Mais uma pista</button>
      </div>`,
    ligar: r => {
      const lista = document.getElementById("pistas");
      const mostrar = () => {
        lista.innerHTML = r.pistas.slice(0, r.vistas).map((p, k) => `<li class="${k === r.vistas - 1 ? "nova" : ""}">${typeof p === "string" ? esc(p) : `A bandeira: ${imgPais(p.bandeira, "bandeira-media", "Bandeira do país")}`}</li>`).join("");
        document.getElementById("mais-pista").textContent = r.vistas >= r.pistas.length ? "Desistir" : "Mais uma pista";
      };
      mostrar();
      const entrada = document.getElementById("resposta");
      entrada.focus({ preventScroll: true });
      const acabar = certo => {
        entrada.disabled = true; document.getElementById("mais-pista").disabled = true;
        r.vistas = r.pistas.length; mostrar();
        const pontos = certo ? Math.max(1, 10 - (r.vistasAoAcertar - 1) * 1.5 | 0) : 0;
        respostaRonda(certo, { pontos, texto: certo ? `${esc(nomePais(r.c))}, à ${r.vistasAoAcertar}.ª pista.` : `Era ${esc(nomeComArtigo(r.c))}.` });
      };
      entrada.addEventListener("input", () => { if (INDICE_PAISES.get(normPais(entrada.value)) === r.c) { r.vistasAoAcertar = r.vistas; acabar(true); } });
      entrada.addEventListener("keydown", e => {
        if (e.key !== "Enter" || jogo.respondida) return;
        e.preventDefault();
        const outro = INDICE_PAISES.get(normPais(entrada.value));
        if (outro && outro !== r.c) {
          dicaRonda(`Não é ${nomePais(outro)}. Aqui vai outra pista.`); abanarEl(entrada); entrada.select();
          if (r.vistas < r.pistas.length) { r.vistas++; mostrar(); }
        } else if (!outro && entrada.value.trim()) { dicaRonda("Não conhecemos esse país. Verifica a ortografia."); abanarEl(entrada); }
      });
      document.getElementById("mais-pista").onclick = () => {
        if (r.vistas >= r.pistas.length) return acabar(false);
        r.vistas++; mostrar(); entrada.focus({ preventScroll: true });
      };
    },
    falha: r => `<li><p class="q">Pistas</p><p class="a">${esc(nomePais(r.c))}</p></li>`,
  });
}

// =====================================================================
//  Linha do tempo: em que ano foi? Quanto mais perto, mais pontos.
// =====================================================================
const ANO_MIN = -800, ANO_MAX = 2030;
function iniciarLinhaTempo() {
  iniciarRondas({
    id: "linha-tempo", nome: "Linha do tempo", icone: "history", pontos: true, xp: 10,
    gerar: () => baralhar(acontecimentos()).slice(0, 8).map(e => ({ e })),
    html: r => {
      const colocados = jogo.lista.slice(0, jogo.i).map(x => x.e);
      return `<h1 class="pergunta">${esc(r.e.nome)}</h1>
      <p class="sub">Em que ano foi? Anos antes de Cristo são negativos.</p>
      <div class="linha-tempo" aria-hidden="true">
        <div class="lt-eixo"></div>
        ${colocados.map(e => `<span class="lt-marca" style="left:${posAno(e.ano)}%" title="${esc(e.nome)}: ${fmtAno(e.ano)}"></span>`).join("")}
        <span class="lt-cursor" id="lt-cursor"></span>
        <span class="lt-rotulo" style="left:0">800 a.C.</span><span class="lt-rotulo" style="left:${posAno(1000)}%">1000</span><span class="lt-rotulo" style="left:${posAno(1500)}%">1500</span><span class="lt-rotulo" style="left:100%">2030</span>
      </div>
      <div class="lt-controlo">
        <label class="so-leitor" for="lt-ano">Ano</label>
        <button class="btn" type="button" data-passo="-10">−10</button>
        <button class="btn" type="button" data-passo="-1">−1</button>
        <input class="entrada lt-ano" id="lt-ano" type="number" inputmode="numeric" min="${ANO_MIN}" max="${ANO_MAX}" value="1500">
        <button class="btn" type="button" data-passo="1">+1</button>
        <button class="btn" type="button" data-passo="10">+10</button>
      </div>
      <input class="lt-slider" id="lt-slider" type="range" min="0" max="1000" value="${Math.round(posAno(1500) * 10)}" aria-label="Escolher o ano na linha do tempo">
      <div class="botoes"><button class="btn principal grande" type="button" id="lt-ok">Confirmar o ano</button></div>`;
    },
    ligar: r => {
      const ano = document.getElementById("lt-ano"), slider = document.getElementById("lt-slider"), cursor = document.getElementById("lt-cursor");
      const porAno = a => { a = Math.max(ANO_MIN, Math.min(ANO_MAX, Math.round(a))); ano.value = a; slider.value = Math.round(posAno(a) * 10); cursor.style.left = posAno(a) + "%"; };
      porAno(1500);
      slider.oninput = () => porAno(anoDePos(slider.value / 10));
      ano.oninput = () => { const v = parseInt(ano.value, 10); if (Number.isFinite(v)) { slider.value = Math.round(posAno(v) * 10); cursor.style.left = posAno(v) + "%"; } };
      main.querySelectorAll("[data-passo]").forEach(b => b.onclick = () => porAno((parseInt(ano.value, 10) || 0) + +b.dataset.passo));
      ano.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); document.getElementById("lt-ok").click(); } });
      document.getElementById("lt-ok").onclick = () => {
        const v = Math.max(ANO_MIN, Math.min(ANO_MAX, parseInt(ano.value, 10) || 0));
        const erro = Math.abs(v - r.e.ano);
        const pontos = Math.round(10 * Math.exp(-erro / 25));
        main.querySelector(".linha-tempo").insertAdjacentHTML("beforeend", `<span class="lt-marca certa" style="left:${posAno(r.e.ano)}%"></span>`);
        main.querySelectorAll(".lt-controlo button, #lt-ok, #lt-slider, #lt-ano").forEach(x => x.disabled = true);
        respostaRonda(erro <= 25, { pontos: Math.max(pontos, erro <= 25 ? 1 : 0),
          texto: erro === 0 ? `Exatamente ${fmtAno(r.e.ano)}!` : `Foi em ${fmtAno(r.e.ano)}; disseste ${fmtAno(v)} (${plural(erro, "ano", "anos")} de diferença).` });
        if (erro > 25 && pontos) jogo.pontos += pontos;
      };
    },
    falha: r => `<li><p class="q">${esc(r.e.nome)}</p><p class="a">${fmtAno(r.e.ano)}</p></li>`,
  });
}
// A linha do tempo não é linear: os séculos recentes têm mais espaço.
const posAno = a => { const t = (Math.max(ANO_MIN, Math.min(ANO_MAX, a)) - ANO_MIN) / (ANO_MAX - ANO_MIN); return Math.pow(t, 2.2) * 100; };
const anoDePos = p => ANO_MIN + Math.pow(p / 100, 1 / 2.2) * (ANO_MAX - ANO_MIN);

// =====================================================================
//  Geografia com o mapa: projeção, capitais e distâncias.
// =====================================================================
// A mesma projeção do mapa (Natural Earth com o meridiano 11° E ao centro, 1000 de largura).
const PROJ_K = 182.78964407016804, PROJ_TX = 500, PROJ_TY = 259.9982544540716;
function projetar(lat, lon) {
  let l = lon - 11; if (l > 180) l -= 360; if (l < -180) l += 360;
  const lam = l * Math.PI / 180, phi = lat * Math.PI / 180, p2 = phi * phi, p4 = p2 * p2;
  const x = lam * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
  const y = phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
  return [PROJ_TX + PROJ_K * x, PROJ_TY - PROJ_K * y];
}
function desprojetar(px, py) {
  const x = (px - PROJ_TX) / PROJ_K, y = (PROJ_TY - py) / PROJ_K;
  let phi = y, delta, i = 25;
  do {
    const p2 = phi * phi, p4 = p2 * p2;
    delta = (phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))) - y) /
      (1.007226 + p2 * (0.015085 * 3 + p4 * (-0.044475 * 7 + 0.028874 * 9 * p2 - 0.005916 * 11 * p4)));
    phi -= delta;
  } while (Math.abs(delta) > 1e-6 && --i > 0);
  const p2 = phi * phi;
  const lam = x / (0.8707 + p2 * (-0.131979 + p2 * (-0.013791 + p2 * p2 * p2 * (0.003971 - 0.001529 * p2))));
  let lon = lam * 180 / Math.PI + 11; if (lon < -180) lon += 360; if (lon > 180) lon -= 360;
  return [phi * 180 / Math.PI, lon];
}
function distanciaKm(a, b) {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
// Capital de cada país (nome das perguntas) e as suas coordenadas.
let _capitais = null;
function capitais() {
  if (_capitais) return _capitais;
  _capitais = {};
  for (const [pais, cap] of TABELAS.find(t => t.id === "capitais").itens) {
    const c = CODIGO_PAIS[pais];
    if (c && PAISES_MAPA[c] && JOGOS_GEO[c]) _capitais[c] = { nome: cap.replace(/\s*\(.*\)$/, ""), pos: [JOGOS_GEO[c][2], JOGOS_GEO[c][3]] };
  }
  return _capitais;
}
const vizinhosDe = c => (JOGOS_GEO[c]?.[4] || "").split(" ").filter(x => x && PAISES_MAPA[x]);
// Ponto do SVG onde se tocou.
function pontoSvg(svg, e) {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
// Caixa que mostra estes países (com margem), na proporção do quadro.
function vistaDePaises(codigos, margem = 0.25) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of codigos) { const [a, b, c2, d] = MAPA_GEO.paises[c].m; x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c2); y1 = Math.max(y1, d); }
  let w = Math.max(x1 - x0, 20), h = Math.max(y1 - y0, 12);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  w *= 1 + margem * 2; h *= 1 + margem * 2;
  const prop = 1000 / 540;
  if (w / h > prop) h = w / prop; else w = h * prop;
  return [cx - w / 2, cy - h / 2, w, h];
}
const marcaPonto = (x, y, classe, r) => `<circle class="marca ${classe}" cx="${x}" cy="${y}" r="${r}"/>`;

// =====================================================================
//  Distâncias: quantos km entre duas capitais? Quanto mais perto, mais pontos.
// =====================================================================
function iniciarDistancias() {
  comMapa(() => iniciarRondas({
    id: "distancias", nome: "Distâncias", icone: "ruler", pontos: true, xp: 10,
    gerar: () => {
      const caps = Object.keys(capitais()), r = [];
      while (r.length < 6) {
        const [a, b] = baralhar(caps).slice(0, 2);
        const d = distanciaKm(capitais()[a].pos, capitais()[b].pos);
        if (d > 300) r.push({ a, b, d: Math.round(d) });
      }
      return r;
    },
    html: r => {
      const A = capitais()[r.a], B = capitais()[r.b];
      return `<h1 class="pergunta">Quantos km entre ${esc(A.nome)} e ${esc(B.nome)}?</h1>
      <p class="sub">${esc(A.nome)} fica ${esc(emNome(nomePais(r.a)))} e ${esc(B.nome)} ${esc(emNome(nomePais(r.b)))}. Em linha reta.</p>
      <div class="mapa-jogo-quadro" id="dist-mapa">${svgMapaJogo("mundo").html}</div>
      <div class="lt-controlo">
        <label class="so-leitor" for="km">Quilómetros</label>
        <input class="entrada lt-ano" id="km" type="number" inputmode="numeric" min="0" max="20000" value="3000"> <span>km</span>
      </div>
      <input class="lt-slider" id="km-slider" type="range" min="0" max="1000" value="${Math.round(kmPos(3000))}" aria-label="Escolher a distância">
      <div class="botoes"><button class="btn principal grande" type="button" id="km-ok">Confirmar</button></div>`;
    },
    ligar: r => {
      const A = capitais()[r.a], B = capitais()[r.b];
      const [ax, ay] = projetar(...A.pos), [bx, by] = projetar(...B.pos);
      const marcas = main.querySelector(".mapa-jogo-svg .marcas");
      marcas.innerHTML = marcaPonto(ax, ay, "cidade", 3) + marcaPonto(bx, by, "cidade", 3);
      main.querySelectorAll(`.mapa-jogo-svg [data-c="${r.a}"], .mapa-jogo-svg [data-c="${r.b}"]`).forEach(x => x.classList.add("marcado"));
      const km = document.getElementById("km"), sl = document.getElementById("km-slider");
      sl.oninput = () => { km.value = Math.round(posKm(sl.value) / 10) * 10; };
      km.oninput = () => { sl.value = Math.round(kmPos(+km.value || 0)); };
      km.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); document.getElementById("km-ok").click(); } });
      document.getElementById("km-ok").onclick = () => {
        const v = Math.max(0, +km.value || 0);
        const razao = Math.abs(Math.log((v + 50) / (r.d + 50)));
        const pontos = Math.round(10 * Math.exp(-razao * 4));
        marcas.insertAdjacentHTML("afterbegin", `<line class="linha-dist" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/>`);
        main.querySelectorAll("#km, #km-slider, #km-ok").forEach(x => x.disabled = true);
        const certo = razao <= 0.15;
        respostaRonda(certo, { pontos: Math.max(1, pontos), texto: `São ${fmt(r.d)} km; disseste ${fmt(v)} km (${Math.round(Math.abs(v - r.d) / r.d * 100)}% de diferença).` });
        if (!certo && pontos) { jogo.pontos += pontos; ganharXpJogo(3, 1); }
      };
    },
    falha: r => `<li><p class="q">${esc(capitais()[r.a].nome)} – ${esc(capitais()[r.b].nome)}</p><p class="a">${fmt(r.d)} km</p></li>`,
  }));
}
const kmPos = km => Math.sqrt(Math.min(20000, km) / 20000) * 1000;
const posKm = p => (p / 1000) ** 2 * 20000;

// =====================================================================
//  Pin no mapa: onde fica esta capital? Toca no mapa.
// =====================================================================
function iniciarPin(regiao) {
  jogoRegiao = "pin";
  if (!regiao) return comMapa(() => escolherRegiao({ titulo: "Pin no mapa", sub: "Aparece uma capital e tocas no mapa onde achas que fica. Os pontos dependem da distância.", aoEscolher: iniciarPin }));
  comMapa(() => {
    const nomeRegiao = REGIOES_MAPA.find(x => x[0] === regiao)[1];
    const escala = regiao === "mundo" ? 1500 : 500;
    iniciarRondas({
      id: "pin", recorde: `pin:${regiao}`, nome: `Pin no mapa: ${nomeRegiao}`, icone: "map-pin", pontos: true, xp: 10, recomecar: () => iniciarPin(regiao),
      gerar: () => baralhar(Object.keys(capitais()).filter(c => regiao === "mundo" || PAISES_MAPA[c][1] === regiao)).slice(0, 8).map(c => ({ c })),
      html: r => `<h1 class="pergunta">Onde fica ${esc(capitais()[r.c].nome)}?</h1>
        <p class="sub pequeno" id="dica-ronda">É a capital ${esc(dePais(r.c))}. Toca no mapa onde achas que fica.</p>
        <div class="mapa-jogo-quadro">${svgMapaJogo(regiao, "a-apontar").html}</div>`,
      ligar: r => {
        const svg = main.querySelector(".mapa-jogo-svg");
        const vb = svg.viewBox.baseVal, raio = vb.width / 160;
        svg.addEventListener("click", e => {
          if (jogo.respondida) return;
          const p = pontoSvg(svg, e);
          const onde = desprojetar(p.x, p.y), certa = capitais()[r.c].pos;
          const d = Math.round(distanciaKm(onde, certa));
          const [cx, cy] = projetar(...certa);
          svg.classList.remove("a-apontar");
          svg.querySelector(".marcas").innerHTML = `<line class="linha-dist" x1="${p.x}" y1="${p.y}" x2="${cx}" y2="${cy}"/>` +
            marcaPonto(p.x, p.y, "tua", raio) + marcaPonto(cx, cy, "certa", raio * 1.2);
          const pontos = Math.round(10 * Math.exp(-d / escala));
          const certo = d <= escala / 3;
          respostaRonda(certo, { pontos: Math.max(1, pontos), texto: `Ficaste a ${fmt(d)} km de ${esc(capitais()[r.c].nome)} (o ponto dourado).` });
          if (!certo && pontos) { jogo.pontos += pontos; ganharXpJogo(3, 1); }
        });
      },
      falha: r => `<li><p class="q">${esc(capitais()[r.c].nome)}</p><p class="a">${esc(nomePais(r.c))}</p></li>`,
    });
  });
}

// =====================================================================
//  Capitais no mapa: um país acende. Escreve a capital.
// =====================================================================
function iniciarCapitaisMapa(regiao) {
  jogoRegiao = "capitais-mapa";
  if (!regiao) return comMapa(() => escolherRegiao({ titulo: "Capitais no mapa", sub: "Um país acende no mapa e escreves a capital. Não precisas de acentos.", aoEscolher: iniciarCapitaisMapa }));
  comMapa(() => {
    const nomeRegiao = REGIOES_MAPA.find(x => x[0] === regiao)[1];
    const aceita = cap => [cap, cap.split(",")[0], cap.replace(/^Cidade d[eoa]s? /, "")].map(normLista);
    iniciarRondas({
      id: "capitais-mapa", recorde: `capitais-mapa:${regiao}`, nome: `Capitais no mapa: ${nomeRegiao}`, icone: "landmark", recomecar: () => iniciarCapitaisMapa(regiao),
      gerar: () => baralhar(Object.keys(capitais()).filter(c => (regiao === "mundo" ? MAPA_GEO.paises[c].a >= 25 : PAISES_MAPA[c][1] === regiao))).slice(0, RONDAS).map(c => ({ c })),
      html: r => `<h1 class="pergunta">Qual é a capital deste país?</h1>
        <div class="mapa-jogo-quadro">${svgMapaJogo(regiao, "", regiao === "mundo" ? vistaDePaises([r.c], 2.5) : null).html}</div>
        <p class="sub pequeno" id="dica-ronda">O país está a dourado.</p>
        <div class="escrever">
          <label class="so-leitor" for="resposta">Capital</label>
          <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escreve a capital…">
          <button class="btn" type="button" id="nao-sei">Não sei</button>
        </div>`,
      ligar: r => {
        main.querySelectorAll(`.mapa-jogo-svg [data-c="${r.c}"]`).forEach(x => x.classList.add("alvo"));
        const cap = capitais()[r.c].nome, ok = aceita(cap);
        const entrada = document.getElementById("resposta");
        entrada.focus({ preventScroll: true });
        const acabar = certo => {
          entrada.disabled = true; document.getElementById("nao-sei").disabled = true;
          respostaRonda(certo, { texto: `${esc(cap)} é a capital ${esc(dePais(r.c))}.` });
        };
        entrada.addEventListener("input", () => { if (ok.includes(normLista(entrada.value))) acabar(true); });
        entrada.addEventListener("keydown", e => {
          if (e.key !== "Enter" || jogo.respondida || !entrada.value.trim()) return;
          e.preventDefault();
          dicaRonda("Não é essa. Tenta outra vez ou carrega em Não sei."); abanarEl(entrada); entrada.select();
        });
        document.getElementById("nao-sei").onclick = () => acabar(false);
      },
      falha: r => `<li><p class="q">${esc(nomePais(r.c))}</p><p class="a">${esc(capitais()[r.c].nome)}</p></li>`,
    });
  });
}

// =====================================================================
//  Vizinhos: escreve todos os países que fazem fronteira com este.
// =====================================================================
function iniciarVizinhos() {
  comMapa(() => iniciarRondas({
    id: "vizinhos", nome: "Vizinhos", icone: "users", pontos: true, xp: 8,
    gerar: () => baralhar(Object.keys(PAISES_MAPA).filter(c => { const n = vizinhosDe(c).length; return n >= 2 && n <= 9; })).slice(0, 5).map(c => ({ c, viz: vizinhosDe(c) })),
    html: r => `<h1 class="pergunta">Que países fazem fronteira com ${esc(nomeComArtigo(r.c))}?</h1>
      <p class="sub">São ${fmt(r.viz.length)}. Escreve-os todos.</p>
      <div class="mapa-jogo-quadro">${svgMapaJogo("mundo", "", vistaDePaises([r.c, ...r.viz], 0.15)).html}</div>
      <p class="sub pequeno" id="dica-ronda"><span id="viz-conta">0 de ${fmt(r.viz.length)}</span></p>
      <div class="escrever">
        <label class="so-leitor" for="resposta">Nome de um país vizinho</label>
        <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escreve um vizinho…">
        <button class="btn" type="button" id="nao-sei">Já não sei mais</button>
      </div>`,
    ligar: r => {
      const svg = main.querySelector(".mapa-jogo-svg");
      svg.querySelectorAll(`[data-c="${r.c}"]`).forEach(x => x.classList.add("marcado"));
      const achados = new Set();
      const entrada = document.getElementById("resposta");
      entrada.focus({ preventScroll: true });
      const acabar = () => {
        entrada.disabled = true; document.getElementById("nao-sei").disabled = true;
        const faltam = r.viz.filter(c => !achados.has(c));
        faltam.forEach(c => svg.querySelectorAll(`[data-c="${c}"]`).forEach(x => x.classList.add("errado")));
        respostaRonda(!faltam.length, { pontos: achados.size * 2, texto: faltam.length ? `Faltaram: ${esc(listaPt(faltam.map(nomePais)))} (a vermelho).` : "Todos!" });
        if (faltam.length && achados.size) jogo.pontos += achados.size * 2;
      };
      entrada.addEventListener("input", () => {
        const c = INDICE_PAISES.get(normPais(entrada.value));
        if (!c || !r.viz.includes(c) || achados.has(c)) return;
        achados.add(c);
        ganharXpJogo(3, 1);
        svg.querySelectorAll(`[data-c="${c}"]`).forEach(x => x.classList.add("certo"));
        entrada.value = "";
        document.getElementById("dica-ronda").innerHTML = `<span id="viz-conta">${fmt(achados.size)} de ${fmt(r.viz.length)}</span>: ${esc(listaPt([...achados].map(nomePais)))}`;
        anunciar(`${nomePais(c)}. ${achados.size} de ${r.viz.length}.`);
        if (achados.size === r.viz.length) acabar();
      });
      entrada.addEventListener("keydown", e => {
        if (e.key !== "Enter" || jogo.respondida || !entrada.value.trim()) return;
        e.preventDefault();
        const c = INDICE_PAISES.get(normPais(entrada.value));
        dicaRonda(c ? (achados.has(c) ? `Já escreveste ${nomePais(c)}.` : `${nomePais(c)} não faz fronteira com ${nomeComArtigo(r.c)}.`) : "Não conhecemos esse país. Verifica a ortografia.");
        abanarEl(entrada); entrada.select();
      });
      document.getElementById("nao-sei").onclick = acabar;
    },
    falha: r => `<li><p class="q">Vizinhos ${esc(dePais(r.c))}</p><p class="a">${esc(listaPt(r.viz.map(nomePais)))}</p></li>`,
  }));
}

// =====================================================================
//  De A a B: atravessa países vizinhos de um ao outro.
// =====================================================================
function caminhoMaisCurto(a, b) {
  const antes = new Map([[a, null]]), fila = [a];
  while (fila.length) {
    const x = fila.shift();
    if (x === b) break;
    for (const v of vizinhosDe(x)) if (!antes.has(v)) { antes.set(v, x); fila.push(v); }
  }
  if (!antes.has(b)) return null;
  const c = [];
  for (let x = b; x; x = antes.get(x)) c.unshift(x);
  return c;
}
function iniciarDeAaB() {
  comMapa(() => iniciarRondas({
    id: "de-a-a-b", nome: "De A a B", icone: "route", pontos: true, xp: 10,
    gerar: () => {
      const r = [], todos = Object.keys(PAISES_MAPA).filter(c => vizinhosDe(c).length);
      for (let t = 0; r.length < 4 && t < 500; t++) {
        const [a, b] = baralhar(todos).slice(0, 2);
        const cam = caminhoMaisCurto(a, b);
        if (cam && cam.length >= 4 && cam.length <= 6 && !r.some(x => x.a === a)) r.push({ a, b, otimo: cam });
      }
      return r;
    },
    html: r => `<h1 class="pergunta">${esc(maiuscula(prep("de", nomePais(r.a))))} ${esc(prep("a", nomePais(r.b)))}</h1>
      <p class="sub">Escreve países vizinhos, um a seguir ao outro, até chegares ao destino (a dourado). O caminho mais curto passa por ${plural(r.otimo.length - 2, "país", "países")}.</p>
      <div class="mapa-jogo-quadro">${svgMapaJogo("mundo", "", vistaDePaises(r.otimo, 0.35)).html}</div>
      <ol class="caminho" id="caminho"><li class="fixo">${esc(nomePais(r.a))}</li></ol>
      <p class="sub pequeno" id="dica-ronda">O próximo tem de fazer fronteira com ${esc(nomePais(r.a))}.</p>
      <div class="escrever">
        <label class="so-leitor" for="resposta">Próximo país</label>
        <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Próximo país…">
        <button class="btn" type="button" id="recuar">Recuar</button>
        <button class="btn" type="button" id="nao-sei">Desistir</button>
      </div>`,
    ligar: r => {
      const svg = main.querySelector(".mapa-jogo-svg");
      const pintar = (c, cl) => svg.querySelectorAll(`[data-c="${c}"]`).forEach(x => x.classList.add(cl));
      pintar(r.a, "marcado"); pintar(r.b, "alvo");
      const cam = [r.a];
      const entrada = document.getElementById("resposta");
      entrada.focus({ preventScroll: true });
      const desenhar = () => {
        svg.querySelectorAll(".certo").forEach(x => x.classList.remove("certo"));
        cam.slice(1).forEach(c => pintar(c, "certo"));
        document.getElementById("caminho").innerHTML = cam.map((c, k) => `<li class="${k ? "" : "fixo"}">${esc(nomePais(c))}</li>`).join("");
        document.getElementById("dica-ronda").textContent = `O próximo tem de fazer fronteira com ${nomePais(cam[cam.length - 1])}.`;
      };
      const chegar = () => {
        entrada.disabled = true; ["recuar", "nao-sei"].forEach(id => document.getElementById(id).disabled = true);
        cam.push(r.b); desenhar();
        document.getElementById("dica-ronda").textContent = "Chegaste!";
        const usados = cam.length - 2, otimo = r.otimo.length - 2;
        const pontos = Math.max(1, 10 - (usados - otimo) * 3);
        respostaRonda(true, { pontos, texto: usados === otimo ? "Pelo caminho mais curto!" : `Passaste por ${plural(usados, "país", "países")}; dava com ${fmt(otimo)}: ${esc(r.otimo.map(nomePais).join(" → "))}.` });
      };
      entrada.addEventListener("input", () => {
        const c = INDICE_PAISES.get(normPais(entrada.value));
        if (!c || cam.includes(c)) return;
        const ultimo = cam[cam.length - 1];
        if (c === r.b || !vizinhosDe(ultimo).includes(c)) return;
        cam.push(c); entrada.value = ""; desenhar(); anunciar(nomePais(c));
        if (cam.length > 12 && !vizinhosDe(c).includes(r.b)) {
          entrada.disabled = true;
          respostaRonda(false, { texto: `Demasiadas voltas. O caminho mais curto: ${esc(r.otimo.map(nomePais).join(" → "))}.` });
        }
      });
      entrada.addEventListener("keydown", e => {
        if (e.key !== "Enter" || jogo.respondida || !entrada.value.trim()) return;
        e.preventDefault();
        const c = INDICE_PAISES.get(normPais(entrada.value)), ultimo = cam[cam.length - 1];
        dicaRonda(c === r.b ? `${nomePais(r.b)} ainda não faz fronteira com ${nomePais(ultimo)}.` : !c ? "Não conhecemos esse país." : cam.includes(c) ? `Já passaste ${emNome(nomePais(c))}.` : `${nomePais(c)} não faz fronteira com ${nomePais(ultimo)}.`);
        abanarEl(entrada); entrada.select();
      });
      document.getElementById("recuar").onclick = () => { if (cam.length > 1) { cam.pop(); desenhar(); } entrada.focus(); };
      document.getElementById("nao-sei").onclick = () => {
        entrada.disabled = true;
        respostaRonda(false, { texto: `O caminho mais curto: ${esc(r.otimo.map(nomePais).join(" → "))}.` });
      };
      // Quando o último escrito já faz fronteira com o destino, chega-se lá sozinho.
      const obs = new MutationObserver(() => {
        if (!jogo || jogo.respondida) return;
        const ultimo = cam[cam.length - 1];
        if (ultimo !== r.a && vizinhosDe(ultimo).includes(r.b)) { obs.disconnect(); chegar(); }
      });
      obs.observe(document.getElementById("caminho"), { childList: true });
    },
    falha: r => `<li><p class="q">De ${esc(nomePais(r.a))} a ${esc(nomePais(r.b))}</p><p class="a">${esc(r.otimo.map(nomePais).join(" → "))}</p></li>`,
  }));
}

// =====================================================================
//  Corpo humano: explorar e "toca no órgão / no osso". Preto e branco
//  como o mapa; o que acertas acende a dourado.
// =====================================================================
const PARTES_CORPO = { orgaos: ORGAOS, ossos: OSSOS };
const nomeParte = (nome) => maiuscula(semArtigo(nome));
// No jogo as partes não têm nome (nem tooltip nem aria-label), senão davam a resposta.
function svgCorpo(tipo, { jogo = false } = {}) {
  const partes = PARTES_CORPO[tipo];
  return `<svg class="corpo-svg ${tipo}" viewBox="0 0 200 525" role="group" aria-label="Corpo humano, ${tipo === "orgaos" ? "órgãos" : "esqueleto"}">
    <g class="contorno">${CORPO_CONTORNO}</g>
    ${partes.map(([id, nome, formas]) => `<g class="parte" data-id="${id}" tabindex="0" role="button"${jogo ? "" : ` aria-label="${esc(nomeParte(nome))}"`}>${formas}</g>`).join("")}
    <g class="rotulos" aria-hidden="true"></g>
  </svg>`;
}

// Escolher partes do desenho com tolerância: se o toque falhar por pouco,
// fica a parte mais próxima (até TOLERANCIA_CORPO px de ecrã). Com rato,
// a parte que vai ser escolhida acende antes do clique.
const TOLERANCIA_CORPO = 16;
function parteNoPonto(svg, cx, cy) {
  const m = svg.getScreenCTM();
  if (!m) return null;
  const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
  const raio = TOLERANCIA_CORPO / m.a;
  // Só contam as formas visíveis: as áreas de toque invisíveis dos ossos finos
  // tapariam a borda das partes vizinhas.
  const candidatas = [...svg.querySelectorAll(".parte")].map(g => ({
    g, formas: [...g.querySelectorAll("rect, ellipse, circle, path")].filter(f => {
      if (f.classList.contains("deco") || f.classList.contains("toque")) return false;
      const b = f.getBBox();
      return p.x > b.x - raio && p.x < b.x + b.width + raio && p.y > b.y - raio && p.y < b.y + b.height + raio;
    }),
  })).filter(c => c.formas.length);
  // Linhas (ossos finos) contam só pelo traço; as outras formas também pelo interior.
  const toca = (f, x, y) => { const q = new DOMPoint(x, y); return f.isPointInStroke(q) || (!f.classList.contains("osso-linha") && f.isPointInFill(q)); };
  // Toque em cheio: se cair em duas partes (na borda de uma), ganha a que o tem
  // no interior; em empate, a mais pequena.
  const q = new DOMPoint(p.x, p.y);
  const area = c => c.formas.reduce((t, f) => { const b = f.getBBox(); return t + b.width * b.height; }, 0);
  const diretas = candidatas.map(c => ({ c, dentro: c.formas.some(f => !f.classList.contains("osso-linha") && f.isPointInFill(q)), toca: c.formas.some(f => toca(f, p.x, p.y)) }))
    .filter(d => d.toca).sort((u, v) => (v.dentro - u.dentro) || (area(u.c) - area(v.c)));
  if (diretas.length) return { g: diretas[0].c.g };
  // Anéis à volta do toque, do mais perto para o mais longe; ganha a parte com
  // mais pontos no primeiro anel que toca alguma.
  for (let k = 1; k <= 8; k++) {
    const r = raio * k / 8, n = 8 + k * 4;
    let melhor = null, max = 0;
    for (const c of candidatas) {
      let pts = 0;
      for (let i = 0; i < n; i++) {
        const ang = i / n * Math.PI * 2;
        if (c.formas.some(f => toca(f, p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r))) pts++;
      }
      if (pts > max) { max = pts; melhor = c.g; }
    }
    if (melhor) return { g: melhor };
  }
  return null;
}
// Etiqueta com o nome junto à parte (na forma mais perto do toque).
function rotularParte(svg, g, texto, classe = "") {
  const caixa = svg.querySelector(".rotulos");
  const m = svg.getScreenCTM();
  if (!caixa || !m) return;
  const formas = [...g.querySelectorAll("rect, ellipse, circle, path")].filter(f => !f.classList.contains("deco") && !f.classList.contains("toque"));
  const ref = g._toque;
  const centro = f => { const b = f.getBBox(); return { x: b.x + b.width / 2, y: b.y, b }; };
  let c = centro(formas[0]);
  if (ref) c = formas.map(centro).sort((u, v) => Math.hypot(u.x - ref.x, u.b.y + u.b.height / 2 - ref.y) - Math.hypot(v.x - ref.x, v.b.y + v.b.height / 2 - ref.y))[0];
  const tam = 13 / m.a, folga = 5 / m.a;
  const ns = "http://www.w3.org/2000/svg";
  const grupo = document.createElementNS(ns, "g");
  grupo.setAttribute("class", `rotulo ${classe}`);
  const fundo = document.createElementNS(ns, "rect"), t = document.createElementNS(ns, "text");
  t.textContent = texto;
  t.setAttribute("font-size", tam);
  grupo.append(fundo, t);
  caixa.append(grupo);
  const larg = t.getComputedTextLength() + folga * 2, alt = tam + folga * 1.6;
  // Posições a tentar: por cima, por baixo, à esquerda, à direita; fica a primeira que cabe sem tapar outra etiqueta.
  const outras = [...caixa.querySelectorAll(".rotulo rect")].filter(r => r !== fundo).map(r => r.getBBox());
  const meio = c.b.y + c.b.height / 2 - alt / 2;
  const opcoes = [[c.x - larg / 2, c.y - alt - folga], [c.x - larg / 2, c.b.y + c.b.height + folga],
    [c.b.x - larg - folga, meio], [c.b.x + c.b.width + folga, meio]].map(([x, y]) => [Math.min(Math.max(x, 1), 199 - larg), Math.min(Math.max(y, 1), 524 - alt)]);
  const livre = ([x, y]) => outras.every(o => x + larg <= o.x || x >= o.x + o.width || y + alt <= o.y || y >= o.y + o.height);
  const [x, y] = opcoes.find(livre) || opcoes[1];
  fundo.setAttribute("x", x); fundo.setAttribute("y", y); fundo.setAttribute("width", larg); fundo.setAttribute("height", alt); fundo.setAttribute("rx", alt / 2);
  t.setAttribute("x", x + larg / 2); t.setAttribute("y", y + alt / 2);
}
function ligarCorpo(svg, escolher) {
  const ponto = (e) => {
    const r = parteNoPonto(svg, e.clientX, e.clientY);
    if (r) { const m = svg.getScreenCTM(); r.g._toque = m && new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); }
    return r && r.g;
  };
  svg.addEventListener("click", e => { const g = ponto(e); if (g) escolher(g); });
  svg.addEventListener("keydown", e => {
    const g = e.target.closest && e.target.closest(".parte");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); g._toque = null; escolher(g); }
  });
  let pedido = 0;
  svg.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || pedido) return;
    pedido = requestAnimationFrame(() => {
      pedido = 0;
      const g = ponto(e);
      svg.querySelectorAll(".parte.perto").forEach(x => x !== g && x.classList.remove("perto"));
      if (g) g.classList.add("perto");
      svg.classList.toggle("aponta", !!g);
    });
  });
  svg.addEventListener("pointerleave", () => { svg.querySelectorAll(".parte.perto").forEach(x => x.classList.remove("perto")); svg.classList.remove("aponta"); });
}

function ecraCorpo() {
  render(`
    ${migalhas([["Jogos", "#/jogos"], ["Corpo humano"]])}
    <h1 class="titulo">Corpo humano</h1>
    <p class="sub">Toca numa parte do desenho para saberes o que é. Quando estiveres pronto, joga.</p>
    <div class="separadores" style="margin-top:20px">
      <button class="separador" type="button" aria-pressed="true" data-vista="orgaos">Órgãos</button>
      <button class="separador" type="button" aria-pressed="false" data-vista="ossos">Ossos</button>
    </div>
    <div class="corpo-quadro">
      <div id="corpo-desenho">${svgCorpo("orgaos")}</div>
      <div class="corpo-info" id="corpo-info" aria-live="polite"><p class="sub">Toca num órgão.</p></div>
    </div>
    <div class="botoes" style="margin-top:20px">
      <button class="btn principal grande" type="button" id="jogar-orgaos">${icone("play")}Jogar: onde está o órgão?</button>
      <button class="btn grande" type="button" id="jogar-ossos">${icone("play")}Jogar: onde está o osso?</button>
    </div>`, { titulo: "Corpo humano" });
  let tipo = "orgaos";
  const ligar = () => {
    const svg = main.querySelector(".corpo-svg");
    ligarCorpo(svg, g => {
      svg.querySelectorAll(".parte.sel").forEach(x => x.classList.remove("sel"));
      svg.querySelector(".rotulos").innerHTML = "";
      g.classList.add("sel");
      const [, nome, , info] = PARTES_CORPO[tipo].find(p => p[0] === g.dataset.id);
      rotularParte(svg, g, nomeParte(nome));
      document.getElementById("corpo-info").innerHTML = `<p class="corpo-nome">${esc(nomeParte(nome))}</p><p class="sub">${esc(info)}</p>`;
    });
  };
  ligar();
  main.querySelectorAll("[data-vista]").forEach(b => b.onclick = () => {
    tipo = b.dataset.vista;
    main.querySelectorAll("[data-vista]").forEach(x => x.setAttribute("aria-pressed", x === b));
    document.getElementById("corpo-desenho").innerHTML = svgCorpo(tipo);
    document.getElementById("corpo-info").innerHTML = `<p class="sub">Toca ${tipo === "orgaos" ? "num órgão" : "num osso"}.</p>`;
    ligar();
  });
  document.getElementById("jogar-orgaos").onclick = () => iniciarCorpo("orgaos");
  document.getElementById("jogar-ossos").onclick = () => iniciarCorpo("ossos");
}
function iniciarCorpo(tipo) {
  const partes = PARTES_CORPO[tipo];
  iniciarRondas({
    id: `corpo-${tipo}`, nome: tipo === "orgaos" ? "Corpo humano: órgãos" : "Corpo humano: ossos", icone: tipo === "orgaos" ? "heart-pulse" : "bone",
    recomecar: () => iniciarCorpo(tipo),
    gerar: () => baralhar(partes).slice(0, RONDAS).map(p => ({ p })),
    html: r => `<h1 class="pergunta">Onde ${/^(os|as) /.test(r.p[1]) ? "estão" : "está"} ${esc(r.p[1])}?</h1>
      <p class="sub pequeno">Toca no desenho.</p>
      <div class="corpo-quadro so-desenho">${svgCorpo(tipo, { jogo: true })}</div>`,
    ligar: r => {
      const svg = main.querySelector(".corpo-svg");
      ligarCorpo(svg, g => {
        if (jogo.respondida) return;
        const certo = g.dataset.id === r.p[0];
        const alvo = svg.querySelector(`.parte[data-id="${r.p[0]}"]`);
        alvo.classList.add("alvo");
        svg.classList.add("respondida");
        if (!certo) {
          g.classList.add("errado");
          rotularParte(svg, g, nomeParte(partes.find(p => p[0] === g.dataset.id)[1]), "errado");
          alvo._toque = null;
        }
        rotularParte(svg, alvo, nomeParte(r.p[1]), "certo");
        const tocado = partes.find(p => p[0] === g.dataset.id);
        respostaRonda(certo, { texto: `${certo ? "" : `Tocaste ${esc(prep("em", semArtigo(tocado[1])))}. `}${esc(nomeParte(r.p[1]))}: ${esc(r.p[3])}` });
      });
    },
    falha: r => `<li><p class="q">Onde ${/^(os|as) /.test(r.p[1]) ? "estão" : "está"} ${esc(r.p[1])}?</p><p class="porque">${esc(r.p[3])}</p></li>`,
  });
}

// =====================================================================
//  Sistema solar: preto e branco, só o Sol é dourado.
// =====================================================================
const SOL_X = -260, SOL_Y = 200;
// Distância no desenho: comprimida (raiz) para caber tudo.
const orbitaDe = (k) => 300 + k * 110;
// Cada planeta num ponto diferente da órbita, para não ficarem todos em linha.
const ALTURAS_PLANETAS = [-70, 40, -25, 75, -60, 55, -95, 15];
function svgSistemaSolar({ planetasVisiveis = true, classe = "", rotulos = false } = {}) {
  const planetas = PLANETAS.map((p, k) => {
    const r = orbitaDe(k), ang = Math.asin(ALTURAS_PLANETAS[k] / r);
    const x = SOL_X + r * Math.cos(ang), y = SOL_Y + r * Math.sin(ang);
    return { ...p, k, x, y, r };
  });
  const desenhoPlaneta = (p, x, y) => {
    let extra = "";
    if (p.id === "saturno") extra = `<ellipse class="anel" cx="${x}" cy="${y}" rx="${p.raio * 1.9}" ry="${p.raio * 0.55}" transform="rotate(-18 ${x} ${y})"/>`;
    if (p.id === "jupiter") extra = `<path class="deco" d="M${x - p.raio * 0.9} ${y - 6}h${p.raio * 1.8}M${x - p.raio} ${y + 2}h${p.raio * 2}M${x - p.raio * 0.85} ${y + 9}h${p.raio * 1.7}"/><ellipse class="deco" cx="${x + 6}" cy="${y + 6}" rx="4" ry="2.5"/>`;
    if (p.id === "urano") extra = `<ellipse class="anel fino" cx="${x}" cy="${y}" rx="${p.raio * 0.5}" ry="${p.raio * 1.6}"/>`;
    if (p.id === "terra") extra = `<path class="deco" d="M${x - 4} ${y - 5}c3 1 4 4 2 6s-4 4-1 6M${x + 3} ${y - 6}c2 2 1 5 3 6"/>`;
    return `<circle class="corpo-planeta" cx="${x}" cy="${y}" r="${p.raio}"/>${extra}`;
  };
  return {
    planetas,
    html: `<svg class="sistema-svg ${classe}" viewBox="0 0 1000 400" role="img" aria-label="Sistema solar">
      <circle class="sol" cx="${SOL_X}" cy="${SOL_Y}" r="300"/>
      ${planetas.map(p => `<circle class="orbita" data-orbita="${p.k}" cx="${SOL_X}" cy="${SOL_Y}" r="${p.r}"/><circle class="orbita-toque" data-orbita-toque="${p.k}" cx="${SOL_X}" cy="${SOL_Y}" r="${p.r}"/>`).join("")}
      ${planetas.map(p => `<g class="planeta${planetasVisiveis ? "" : " escondido"}" data-id="${p.id}" data-k="${p.k}"><title>${esc(p.nome)}</title>${desenhoPlaneta(p, p.x, p.y)}${rotulos ? `<text class="rotulo-planeta" x="${p.x}" y="${p.y + p.raio + 16}">${esc(p.nome)}</text>` : ""}<circle class="toque" cx="${p.x}" cy="${p.y}" r="${Math.max(p.raio + 10, 22)}"/></g>`).join("")}
      <g class="marcas"></g>
    </svg>`,
    desenhoPlaneta,
  };
}

function ecraSistemaSolar() {
  render(`
    ${migalhas([["Jogos", "#/jogos"], ["Sistema solar"]])}
    <h1 class="titulo">Sistema solar</h1>
    <p class="sub">Toca num planeta para o conheceres. As distâncias não estão à escala.</p>
    <div class="sistema-quadro">${svgSistemaSolar().html}</div>
    <div class="corpo-info" id="ss-info" aria-live="polite"><p class="sub">Toca num planeta.</p></div>
    <ul class="modos" style="margin-top:20px">
      <li><button class="modo" type="button" id="ss-ordem">${icone("orbit")}<span><b>Põe os planetas no sítio</b><span>Arrasta cada planeta (ou toca nele e depois na órbita) para a órbita certa.</span>${recordeDeJogo("ss-ordem") ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(recordeDeJogo("ss-ordem"))} pontos</span>` : ""}</span></button></li>
      <li><button class="modo" type="button" id="ss-luas">${icone("moon")}<span><b>As luas</b><span>Leva cada lua ao seu planeta: Titã, Io, Fobos, Tritão…</span>${recordeDeJogo("ss-luas") ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(recordeDeJogo("ss-luas"))} pontos</span>` : ""}</span></button></li>
      <li><button class="modo" type="button" id="ss-toca">${icone("star")}<span><b>Toca no planeta</b><span>Qual é o maior? E o mais quente? Responde a tocar no desenho.</span>${recordeDeJogo("ss-toca") ? `<span class="recorde">${icone("trophy")}Recorde: ${fmt(recordeDeJogo("ss-toca"))} de 10</span>` : ""}</span></button></li>
    </ul>`, { titulo: "Sistema solar" });
  main.querySelectorAll(".sistema-svg .planeta").forEach(g => g.onclick = () => {
    main.querySelectorAll(".sistema-svg .planeta.sel").forEach(x => x.classList.remove("sel"));
    g.classList.add("sel");
    const p = PLANETAS.find(x => x.id === g.dataset.id);
    const luas = LUAS.filter(l => l[1] === p.id).map(l => l[0]);
    document.getElementById("ss-info").innerHTML = `<p class="corpo-nome">${esc(p.nome)}</p><p class="sub">${+g.dataset.k + 1}.º planeta a contar do Sol, a cerca de ${fmt(p.dist)} milhões de km. ${esc(p.facto)}${luas.length ? ` Luas: ${esc(listaPt(luas))}${p.id === "jupiter" || p.id === "saturno" ? " e muitas outras" : ""}.` : " Não tem luas."}</p>`;
  });
  document.getElementById("ss-ordem").onclick = iniciarOrdemPlanetas;
  document.getElementById("ss-luas").onclick = iniciarLuas;
  document.getElementById("ss-toca").onclick = iniciarTocaPlaneta;
}

// Arrastar ou tocar-e-tocar: liga peças (data-peca) a alvos (data-alvo). verificar(peca, alvo) → true/false.
function ligarArrastar(raiz, { verificar, aoCerto, aoErrado }) {
  let sel = null;
  const pecas = () => [...raiz.querySelectorAll("[data-peca]:not(.colocada)")];
  const escolher = el => { pecas().forEach(x => x.classList.toggle("sel", x === el)); sel = el; };
  const largar = alvo => {
    if (!sel || !alvo) return;
    const peca = sel;
    if (verificar(peca.dataset.peca, alvo.dataset.alvo)) { peca.classList.add("colocada"); peca.classList.remove("sel"); sel = null; aoCerto(peca, alvo); }
    else { aoErrado(peca, alvo); abanarEl(peca); }
  };
  raiz.addEventListener("click", e => {
    const p = e.target.closest("[data-peca]:not(.colocada)");
    if (p) return escolher(p === sel ? null : p);
    if (!jogo) return;
    const a = e.target.closest("[data-alvo]");
    if (a) largar(a);
  });
  // Arrastar com o dedo ou o rato: um fantasma segue o ponteiro.
  let fantasma = null;
  raiz.addEventListener("pointerdown", e => {
    const p = e.target.closest("[data-peca]:not(.colocada)");
    if (!p || e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY;
    const mover = ev => {
      if (!fantasma && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
      if (!fantasma) { escolher(p); fantasma = p.cloneNode(true); fantasma.classList.add("fantasma"); document.body.appendChild(fantasma); }
      fantasma.style.left = ev.clientX + "px"; fantasma.style.top = ev.clientY + "px";
      raiz.querySelectorAll("[data-alvo].sobre").forEach(x => x.classList.remove("sobre"));
      fantasma.hidden = true;
      const debaixo = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-alvo]");
      fantasma.hidden = false;
      if (debaixo) debaixo.classList.add("sobre");
    };
    const soltar = ev => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      if (!fantasma) return;
      fantasma.remove(); fantasma = null;
      raiz.querySelectorAll("[data-alvo].sobre").forEach(x => x.classList.remove("sobre"));
      const alvo = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-alvo]");
      if (alvo && raiz.contains(alvo)) largar(alvo);
      raiz.addEventListener("click", ev2 => ev2.stopPropagation(), { capture: true, once: true });
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
  });
}

function iniciarOrdemPlanetas() {
  const ss = svgSistemaSolar({ planetasVisiveis: false, classe: "a-colocar" });
  const j = novoJogo({ modo: "sistema-solar", nome: "Sistema solar: planetas", erros: 0, colocados: 0 });
  j.terminar = () => terminarOrdemPlanetas(false);
  render(`
    ${topoJogo({ progresso: 0, contador: `<span id="ss-conta">0 de 8</span>`, contexto: "Sistema solar", icone: "orbit" })}
    <div id="area-arrastar">
    <h1 class="pergunta">Põe cada planeta na sua órbita</h1>
    <p class="sub pequeno">Arrasta o planeta para a órbita, ou toca no planeta e depois na órbita. A primeira órbita é a mais perto do Sol.</p>
    <div class="sistema-quadro">${ss.html.replace(/data-orbita-toque="(\d)"/g, 'data-orbita-toque="$1" data-alvo="$1"')}</div>
    <ul class="bandeja" id="bandeja">${baralhar(PLANETAS).map(p => `<li><button class="peca-planeta" type="button" data-peca="${p.id}">
      <svg viewBox="-30 -30 60 60" aria-hidden="true">${ss.desenhoPlaneta(p, 0, 0)}</svg><span>${esc(p.nome)}</span></button></li>`).join("")}</ul>
    </div>
    <div class="ronda-fb" id="ronda-fb" aria-live="polite"></div>`, { titulo: "Sistema solar", sessao: true, foco: true });
  document.getElementById("sair").onclick = () => terminarOrdemPlanetas(false);
  ligarArrastar(document.getElementById("area-arrastar"), {
    verificar: (id, k) => PLANETAS[+k].id === id,
    aoCerto: (peca, alvo) => {
      const k = +alvo.dataset.alvo;
      main.querySelector(`.sistema-svg .planeta[data-k="${k}"]`).classList.remove("escondido");
      main.querySelector(`.sistema-svg .planeta[data-k="${k}"]`).classList.add("novo");
      alvo.removeAttribute("data-alvo");
      main.querySelector(`.orbita[data-orbita="${k}"]`).classList.add("feita");
      j.colocados++; j.certas++; j.feitas++;
      ganharXpJogo(6);
      document.getElementById("ss-conta").textContent = `${j.colocados} de 8`;
      document.querySelector(".quiz-barra > i").style.width = `${j.colocados / 8 * 100}%`;
      anunciar(`${PLANETAS[k].nome}: certo.`);
      if (j.colocados === 8) terminarOrdemPlanetas(true);
    },
    aoErrado: (peca, alvo) => {
      j.erros++; j.feitas++;
      const p = PLANETAS.find(x => x.id === peca.dataset.peca);
      dicaSistema(`${p.nome} não é o ${+alvo.dataset.alvo + 1}.º planeta.`);
    },
  });
}
function dicaSistema(t) {
  const fb = document.getElementById("ronda-fb");
  if (fb) fb.innerHTML = `<p class="estado ko">${icone("circle-x")}<span>${esc(t)}</span></p>`;
  anunciar(t);
}
function terminarOrdemPlanetas(completo) {
  const j = jogo;
  if (!j || j.acabou) return;
  j.acabou = true;
  const pontos = completo ? Math.max(1, 16 - j.erros * 2) : j.colocados;
  const antes = recordeDeJogo("ss-ordem"), novo = completo && guardarRecorde("ss-ordem", pontos);
  fimDeJogo({ nome: "Sistema solar: planetas", titulo: completo ? (j.erros ? "Todos no sítio." : "Perfeito.") : "Fica para a próxima.",
    numero: fmt(pontos), legenda: `pontos, com ${plural(j.erros, "erro", "erros")}`, recordeNovo: novo, recordeAntes: antes, unidade: ["ponto", "pontos"],
    recomecar: iniciarOrdemPlanetas, extra: `<p class="sub" style="margin-top:8px">A ordem: ${PLANETAS.map(p => esc(p.nome)).join(", ")}.</p>` });
}

function iniciarLuas() {
  const ss = svgSistemaSolar({ classe: "a-ligar", rotulos: true });
  const luas = baralhar(LUAS).slice(0, 8);
  const j = novoJogo({ modo: "sistema-solar", nome: "Sistema solar: luas", erros: 0, colocados: 0, total: luas.length });
  j.terminar = () => terminarLuas(false);
  render(`
    ${topoJogo({ progresso: 0, contador: `<span id="ss-conta">0 de ${luas.length}</span>`, contexto: "Sistema solar", icone: "moon" })}
    <div id="area-arrastar">
    <h1 class="pergunta">Leva cada lua ao seu planeta</h1>
    <p class="sub pequeno">Arrasta a lua para o planeta, ou toca na lua e depois no planeta.</p>
    <div class="sistema-quadro">${ss.html.replace(/<g class="planeta" data-id="(\w+)"/g, '<g class="planeta" data-id="$1" data-alvo="$1"')}</div>
    <ul class="bandeja" id="bandeja">${luas.map(([nome, p]) => `<li><button class="peca-lua" type="button" data-peca="${esc(nome)}">${icone("moon")}<span>${esc(nome)}</span></button></li>`).join("")}</ul>
    </div>
    <div class="ronda-fb" id="ronda-fb" aria-live="polite"></div>`, { titulo: "Sistema solar", sessao: true, foco: true });
  document.getElementById("sair").onclick = () => terminarLuas(false);
  ligarArrastar(document.getElementById("area-arrastar"), {
    verificar: (lua, planeta) => LUAS.find(l => l[0] === lua)[1] === planeta,
    aoCerto: (peca, alvo) => {
      j.colocados++; j.certas++; j.feitas++;
      ganharXpJogo(6);
      alvo.classList.add("acerto"); setTimeout(() => alvo.classList.remove("acerto"), 700);
      const p = PLANETAS.find(x => x.id === alvo.dataset.alvo);
      document.getElementById("ronda-fb").innerHTML = `<p class="estado ok">${icone("circle-check")}<span>${esc(peca.dataset.peca)} é uma lua ${esc(prep("de", p.nome))}.</span></p>`;
      document.getElementById("ss-conta").textContent = `${j.colocados} de ${j.total}`;
      document.querySelector(".quiz-barra > i").style.width = `${j.colocados / j.total * 100}%`;
      if (j.colocados === j.total) terminarLuas(true);
    },
    aoErrado: (peca, alvo) => {
      j.erros++; j.feitas++;
      const p = PLANETAS.find(x => x.id === alvo.dataset.alvo);
      dicaSistema(`${peca.dataset.peca} não é uma lua ${prep("de", p.nome)}.`);
    },
  });
}
function terminarLuas(completo) {
  const j = jogo;
  if (!j || j.acabou) return;
  j.acabou = true;
  const pontos = completo ? Math.max(1, 16 - j.erros * 2) : j.colocados;
  const antes = recordeDeJogo("ss-luas"), novo = completo && guardarRecorde("ss-luas", pontos);
  fimDeJogo({ nome: "Sistema solar: luas", titulo: completo ? (j.erros ? "Todas no sítio." : "Perfeito.") : "Fica para a próxima.",
    numero: fmt(pontos), legenda: `pontos, com ${plural(j.erros, "erro", "erros")}`, recordeNovo: novo, recordeAntes: antes, unidade: ["ponto", "pontos"],
    recomecar: iniciarLuas,
    extra: `<p class="sub" style="margin-top:8px">${PLANETAS.map(p => { const l = LUAS.filter(x => x[1] === p.id).map(x => x[0]); return l.length ? `${esc(p.nome)}: ${esc(listaPt(l))}` : ""; }).filter(Boolean).join(". ")}.</p>` });
}

function iniciarTocaPlaneta() {
  iniciarRondas({
    id: "ss-toca", nome: "Sistema solar: toca no planeta", icone: "orbit", recomecar: iniciarTocaPlaneta,
    gerar: () => baralhar(PERGUNTAS_PLANETAS).slice(0, RONDAS).map(([q, id]) => ({ q, id })),
    html: r => `<h1 class="pergunta">${esc(r.q)}</h1><p class="sub pequeno">Toca no planeta.</p>
      <div class="sistema-quadro">${svgSistemaSolar({ classe: "a-escolher" }).html}</div>`,
    ligar: r => main.querySelectorAll(".sistema-svg .planeta").forEach(g => g.onclick = () => {
      if (jogo.respondida) return;
      const certo = g.dataset.id === r.id;
      main.querySelector(`.sistema-svg .planeta[data-id="${r.id}"]`).classList.add("alvo");
      if (!certo) g.classList.add("errado");
      const p = PLANETAS.find(x => x.id === r.id);
      respostaRonda(certo, { texto: `${esc(p.nome)}: ${esc(p.facto)}` });
    }),
    falha: r => `<li><p class="q">${esc(r.q)}</p><p class="a">${esc(PLANETAS.find(x => x.id === r.id).nome)}</p></li>`,
  });
}

// =====================================================================
//  Duelo em direto: as mesmas perguntas ao mesmo tempo, em telemóveis
//  diferentes. Quem acertar primeiro ganha o ponto. O servidor dá o relógio.
// =====================================================================
const CHAVE_DUELOS = "mestre-cg-duelos";
function chavesDuelo() { try { return JSON.parse(localStorage.getItem(CHAVE_DUELOS)) || {}; } catch (_) { return {}; } }
function guardarChaveDuelo(id, dados) {
  const t = chavesDuelo();
  t[id] = { ...dados, quando: Date.now() };
  // Só os duelos das últimas 24 horas.
  for (const k of Object.keys(t)) if (Date.now() - (t[k].quando || 0) > DIA) delete t[k];
  try { localStorage.setItem(CHAVE_DUELOS, JSON.stringify(t)); } catch (_) {}
  memoriaDuelos[id] = t[id];
}
const memoriaDuelos = {};
const chaveDuelo = id => chavesDuelo()[id] || memoriaDuelos[id] || null;
const linkDuelo = id => `${location.origin}${location.pathname}#/duelo/${id}`;

function ecraDuelo(id) {
  if (id) return abrirDuelo(id);
  render(`
    ${migalhas([["Jogos", "#/jogos"], ["Duelo em direto"]])}
    <h1 class="titulo">Duelo em direto</h1>
    <p class="sub">Crias uma sala e envias o link. Quando todos tiverem entrado, começas: aparecem as mesmas 10 perguntas a toda a gente ao mesmo tempo. Quem acertar primeiro ganha o ponto. Até 8 pessoas.</p>
    <form class="formulario largo" id="form" novalidate>
      <fieldset class="campo">
        <legend>Tema</legend>
        <div class="escolhas">
          <label class="escolha"><input type="radio" name="tema" value="" checked><span>${icone("shuffle")}Tudo misturado</span></label>
          ${Object.entries(CATEGORIAS).map(([cid, c]) => `<label class="escolha"><input type="radio" name="tema" value="${cid}"><span>${iconeCat(cid)}${esc(c.nome)}</span></label>`).join("")}
        </div>
      </fieldset>
      <div style="max-width:28rem">${campoNomeDesafio()}</div>
      <p class="erro" id="msg" role="alert"></p>
      <div class="botoes"><button class="btn principal grande" type="submit">${icone("zap")}Criar a sala</button></div>
    </form>`, { titulo: "Duelo em direto" });
  const form = document.getElementById("form");
  form.onsubmit = ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg");
    const nome = lerNome(msg);
    if (!nome) return;
    const cat = new FormData(form).get("tema") || "";
    const lista = baralhar(cat ? BANCO.filter(p => p.cat === cat) : BANCO).slice(0, 10);
    submeter(form, msg, async () => {
      const r = await api("duelo", { method: "POST", body: { nome, perguntas: lista.map(p => ({ id: p.id, opcoes: opcoesPara(p) })) } });
      guardarChaveDuelo(r.id, { nome: r.nome, chave: r.chave });
      irPara("duelo/" + r.id);
    });
  };
}

async function abrirDuelo(id) {
  const nav = navId;
  render(`<h1 class="titulo">Duelo em direto</h1><p class="sub" role="status" style="margin-top:12px">A ligar…</p>`, { titulo: "Duelo" });
  let d;
  try { d = await api("duelo/" + encodeURIComponent(id)); }
  catch (e) {
    if (nav !== navId) return;
    render(`<h1 class="titulo">${e.status === 404 ? "Não encontrámos este duelo" : "Não foi possível abrir o duelo"}</h1>
      <p class="sub">${e.status === 404 ? "O link pode estar incompleto, ou o duelo já tem mais de um dia." : esc(e.message)}</p>
      <div class="botoes" style="margin-top:28px"><a class="btn principal grande" href="#/duelo">Criar um duelo</a></div>`, { titulo: "Duelo" });
    return;
  }
  if (nav !== navId) return;
  const meu = chaveDuelo(id);
  if (!meu && d.estado === "espera") return entrarNoDuelo(d);
  if (!meu) return placarDuelo(d, null, d.estado === "fim" ? "Este duelo já acabou." : "Este duelo já começou sem ti.");
  if (d.estado === "espera") return salaDuelo(d, meu);
  if (d.estado === "fim") return placarDuelo(d, meu);
  jogarDuelo(d, meu);
}

function entrarNoDuelo(d) {
  render(`
    <h1 class="titulo"><span translate="no">${esc(d.criador)}</span> desafia-te para um duelo</h1>
    <p class="sub">${plural(d.total, "pergunta", "perguntas")} ao mesmo tempo para todos. Quem acertar primeiro ganha o ponto.
      ${d.jogadores.length > 1 ? `Já estão na sala: <span translate="no">${esc(listaPt(d.jogadores))}</span>.` : ""}</p>
    <form class="formulario" id="form" novalidate>
      ${campoNomeDesafio()}
      <p class="erro" id="msg" role="alert"></p>
      <div class="botoes"><button class="btn principal grande" type="submit">${icone("zap")}Entrar no duelo</button></div>
    </form>`, { titulo: "Duelo em direto" });
  const form = document.getElementById("form");
  form.onsubmit = ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg");
    const nome = lerNome(msg);
    if (!nome) return;
    submeter(form, msg, async () => {
      const r = await api(`duelo/${d.id}/entrar`, { method: "POST", body: { nome } });
      guardarChaveDuelo(d.id, { nome: r.nome, chave: r.chave });
      abrirDuelo(d.id);
    });
  };
}

function salaDuelo(d, meu) {
  const souCriador = meu.nome.toLowerCase() === d.criador.toLowerCase();
  const j = novoJogo({ nome: "Duelo em direto", duelo: d.id });
  render(`
    <h1 class="titulo">Sala de duelo</h1>
    <p class="sub">${souCriador ? "Envia o link a quem quiseres desafiar. Quando todos estiverem na sala, começa." : `À espera que <span translate="no">${esc(d.criador)}</span> comece o duelo…`}</p>
    <div class="campo" style="margin-top:24px">
      <label for="link-duelo">Link do duelo</label>
      <div class="link-partilha">
        <input class="entrada" id="link-duelo" readonly value="${esc(linkDuelo(d.id))}">
        <button class="btn" type="button" id="copiar">${icone("copy")}Copiar link</button>
      </div>
    </div>
    <div class="botoes" style="margin-top:12px">
      ${navigator.share ? `<button class="btn" type="button" id="partilhar">${icone("share")}Partilhar</button>` : ""}
      <a class="btn" href="https://wa.me/?text=${encodeURIComponent(`Duelo em direto no ${MARCA}: entra e vê quem sabe mais! ${linkDuelo(d.id)}`)}" target="_blank" rel="noopener">${icone("message")}Enviar por WhatsApp</a>
    </div>
    <section class="secao"><h2>Na sala</h2><ul class="sala-jogadores" id="sala-jogadores" aria-live="polite"></ul></section>
    ${souCriador ? `<p class="erro" id="msg" role="alert"></p><div class="botoes"><button class="btn principal grande" type="button" id="comecar" disabled>${icone("play")}Começar o duelo</button></div>` : ""}`,
    { titulo: "Sala de duelo" });
  document.getElementById("copiar").onclick = async ev => {
    const b = ev.currentTarget;
    try { await navigator.clipboard.writeText(linkDuelo(d.id)); } catch (_) { document.getElementById("link-duelo").select(); }
    b.innerHTML = `${icone("check")}Link copiado`;
  };
  const pb = document.getElementById("partilhar");
  if (pb) pb.onclick = () => navigator.share({ title: MARCA, text: "Duelo em direto: entra e vê quem sabe mais!", url: linkDuelo(d.id) }).catch(() => {});
  const desenhar = dd => {
    document.getElementById("sala-jogadores").innerHTML = dd.jogadores.map(n => `<li translate="no">${icone("user")}${esc(n)}${n.toLowerCase() === dd.criador.toLowerCase() ? ` <span class="sub pequeno">criou a sala</span>` : ""}${n.toLowerCase() === meu.nome.toLowerCase() ? ` <span class="sub pequeno">(tu)</span>` : ""}</li>`).join("");
    const b = document.getElementById("comecar");
    if (b) { b.disabled = dd.jogadores.length < 2; b.title = dd.jogadores.length < 2 ? "À espera de mais alguém" : ""; }
  };
  desenhar(d);
  const b = document.getElementById("comecar");
  if (b) b.onclick = async () => {
    b.disabled = true;
    try { await api(`duelo/${d.id}/comecar`, { method: "POST", body: { chave: meu.chave } }); verificar(); }
    catch (e) { document.getElementById("msg").textContent = e.message; b.disabled = false; }
  };
  const verificar = async () => {
    if (jogo !== j) return;
    try {
      const dd = await api("duelo/" + d.id);
      if (jogo !== j) return;
      if (dd.estado !== "espera") { sairJogo(); return jogarDuelo(dd, meu); }
      desenhar(dd);
    } catch (_) {}
  };
  j.timer = setInterval(verificar, 1500);
}

function jogarDuelo(d, meu) {
  const perguntas = d.perguntas.map(q => BANCO_POR_ID.get(q.id) && { ...BANCO_POR_ID.get(q.id), opcoesFixas: q.opcoes }).filter(Boolean);
  const j = novoJogo({ modo: "duelo", nome: "Duelo em direto", d, meu, perguntas, desvio: d.agora - Date.now(), atual: -1, fase: "", minhas: {}, ultimo: d });
  const ciclo = d.duracao + d.pausa;
  const relogio = () => Date.now() + j.desvio;
  j.terminar = () => { if (confirm("Sair do duelo? Os outros continuam a jogar.")) { sairJogo(); irPara("jogos"); } };
  const tick = () => {
    if (jogo !== j) return;
    const t = relogio() - d.inicio;
    if (t < 0) return contagem(Math.ceil(-t / 1000));
    const idx = Math.floor(t / ciclo), dentro = t - idx * ciclo;
    if (idx >= perguntas.length) { if (!j.acabou) { j.acabou = true; setTimeout(() => terminarDuelo(j), 600); } return; }
    if (idx !== j.atual) { j.atual = idx; j.fase = ""; perguntaDuelo(j, idx); }
    if (dentro < d.duracao) {
      const resta = Math.ceil((d.duracao - dentro) / 1000);
      const el = document.getElementById("tempo"); if (el) el.textContent = `${resta} s`;
      const b = document.querySelector(".quiz-barra > i"); if (b) b.style.width = `${(d.duracao - dentro) / d.duracao * 100}%`;
    } else if (j.fase !== "revelar") { j.fase = "revelar"; revelarDuelo(j, idx); }
  };
  const contagem = n => {
    if (j.fase === `contagem${n}`) return;
    j.fase = `contagem${n}`;
    render(`<div class="duelo-contagem"><p class="sub">O duelo vai começar</p><p class="duelo-num">${n}</p>
      <p class="sub">Contra <span translate="no">${esc(listaPt(d.jogadores.filter(x => x.toLowerCase() !== meu.nome.toLowerCase())))}</span></p></div>`, { titulo: "Duelo", sessao: true, foco: true });
  };
  j.timer = setInterval(tick, 200);
  // Vai buscar as respostas dos outros a cada segundo.
  const puxar = async () => {
    if (jogo !== j) return;
    try { const dd = await api("duelo/" + d.id); if (jogo !== j) return; j.ultimo = dd; j.desvio = dd.agora - Date.now(); mostrarQuemRespondeu(j); } catch (_) {}
    if (jogo === j) j.espera = setTimeout(puxar, 1000);
  };
  puxar();
  j.aoSair = () => clearTimeout(j.espera);
  tick();
}
function perguntaDuelo(j, idx) {
  const p = j.perguntas[idx];
  render(`
    <div class="quiz-topo">
      <button class="fechar" type="button" id="sair" aria-label="Sair do duelo" title="Sair do duelo (Esc)">${icone("x")}</button>
      ${barra(100, "barra quiz-barra")}
      <span class="contador"><span class="tempo" id="tempo">${Math.round(j.d.duracao / 1000)} s</span> <span class="sub">${fmt(idx + 1)} de ${fmt(j.perguntas.length)}</span></span>
    </div>
    <p class="quiz-contexto">${icone("zap")}<span>Duelo: ${placarCurto(j)}</span></p>
    <div class="pergunta-bloco">
      <h1 class="pergunta">${esc(p.q)}</h1>
      <ul class="opcoes">${p.opcoesFixas.map((o, k) => `<li><button class="opcao" type="button" data-k="${k}"><span class="tecla" aria-hidden="true">${k + 1}</span><span>${esc(maiuscula(o))}</span></button></li>`).join("")}</ul>
      <p class="sub pequeno duelo-quem" id="duelo-quem" aria-live="polite"></p>
    </div>`, { titulo: "Duelo", sessao: true, foco: true });
  document.getElementById("sair").onclick = j.terminar;
  j.tecla = e => { if (/^[1-4]$/.test(e.key)) { const b = main.querySelector(`[data-k="${+e.key - 1}"]`); if (b && !b.disabled) { e.preventDefault(); b.click(); } } };
  main.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => {
    if (j.minhas[idx] || j.fase === "revelar") return;
    const k = +b.dataset.k, certo = p.opcoesFixas[k] === p.a;
    j.minhas[idx] = { k, certo };
    main.querySelectorAll("[data-k]").forEach(x => { x.disabled = true; if (x !== b) x.classList.add("apagada"); });
    b.classList.add("escolhida");
    document.getElementById("duelo-quem").textContent = "Resposta enviada. À espera dos outros…";
    try { await api(`duelo/${j.d.id}/responder`, { method: "POST", body: { chave: j.meu.chave, idx, opcao: k, certo } }); }
    catch (e) { document.getElementById("duelo-quem").textContent = e.status === 409 ? "Chegou tarde: o tempo acabou." : "Não foi possível enviar a resposta."; }
  });
  mostrarQuemRespondeu(j);
}
function mostrarQuemRespondeu(j) {
  const el = document.getElementById("duelo-quem");
  if (!el || j.fase === "revelar" || j.atual < 0) return;
  const ja = (j.ultimo.respondidas || []).filter(r => r.idx === j.atual && r.nome.toLowerCase() !== j.meu.nome.toLowerCase()).map(r => r.nome);
  const minha = j.minhas[j.atual];
  el.textContent = `${minha ? "Resposta enviada. " : ""}${ja.length ? `${listaPt(ja)} já ${ja.length === 1 ? "respondeu" : "responderam"}.` : minha ? "À espera dos outros…" : ""}`;
}
// Pontos: em cada pergunta, quem acertar primeiro ganha 1 ponto. Empate desfaz-se pelas certas.
function pontosDuelo(dd) {
  const r = {};
  for (const n of dd.jogadores) r[n.toLowerCase()] = { nome: n, pontos: 0, certas: 0 };
  const primeiro = {};
  for (const x of (dd.respostas || []).slice().sort((a, b) => a.t - b.t)) {
    const q = r[x.nome.toLowerCase()];
    if (!q || !x.certo) continue;
    q.certas++;
    if (!(x.idx in primeiro)) { primeiro[x.idx] = x.nome; q.pontos++; }
  }
  return { tabela: Object.values(r).sort((a, b) => b.pontos - a.pontos || b.certas - a.certas), primeiro };
}
const placarCurto = j => pontosDuelo(j.ultimo).tabela.map(x => `${x.nome} ${x.pontos}`).join(" · ");
async function revelarDuelo(j, idx) {
  const p = j.perguntas[idx];
  main.querySelectorAll("[data-k]").forEach(x => {
    x.disabled = true;
    const o = p.opcoesFixas[+x.dataset.k];
    if (o === p.a) x.classList.add("certa");
    else if (j.minhas[idx]?.k === +x.dataset.k) { x.classList.remove("escolhida"); x.classList.add("errada"); }
  });
  let dd = j.ultimo;
  try { dd = await api("duelo/" + j.d.id); if (jogo !== j) return; j.ultimo = dd; } catch (_) {}
  const { primeiro } = pontosDuelo(dd);
  const quem = primeiro[idx];
  const el = document.getElementById("duelo-quem");
  if (el) el.innerHTML = `<span class="duelo-revela">${quem ? `${icone("zap")}<b translate="no">${esc(quem)}</b> acertou primeiro e ganha o ponto.` : "Ninguém acertou."} A resposta é ${esc(maiuscula(p.a))}.</span>`;
  const ctx = main.querySelector(".quiz-contexto span");
  if (ctx) ctx.textContent = `Duelo: ${placarCurto(j)}`;
}
async function terminarDuelo(j) {
  if (jogo !== j) return;
  let dd = j.ultimo;
  try { dd = await api("duelo/" + j.d.id); } catch (_) {}
  const minhasCertas = Object.values(j.minhas).filter(x => x.certo).length;
  j.certas = minhasCertas; j.feitas = Object.keys(j.minhas).length;
  if (!j.xpDado && minhasCertas) { j.xpDado = true; ganharXpJogo(minhasCertas * 10, minhasCertas); }
  const { tabela } = pontosDuelo(dd);
  if (tabela[0] && tabela[0].nome.toLowerCase() === j.meu.nome.toLowerCase() && tabela.length > 1) marcar("duelos-ganhos", "+1");
  sairJogo();
  placarDuelo(dd, j.meu);
}
function placarDuelo(dd, meu, aviso = "") {
  const { tabela } = pontosDuelo(dd);
  const eu = meu ? meu.nome.toLowerCase() : "";
  const pos = tabela.findIndex(x => x.nome.toLowerCase() === eu);
  const titulo = aviso || (pos === 0 ? (tabela[1] && tabela[1].pontos === tabela[0].pontos && tabela[1].certas === tabela[0].certas ? "Empate!" : "Ganhaste o duelo!") : pos > 0 ? `Ficaste em ${pos + 1}.º lugar` : "Resultado do duelo");
  render(`
    <div class="resultado">
      <p class="sub">Duelo em direto de <span translate="no">${esc(dd.criador)}</span></p>
      <h1 class="titulo" style="margin-top:8px">${esc(titulo)}</h1>
      ${dd.estado === "fim" || meu ? `<table class="tabela" style="margin-top:28px">
        <caption>Placar</caption>
        <thead><tr><th class="pos" scope="col"><span class="so-leitor">Posição</span></th><th scope="col">Nome</th><th class="n" scope="col">Pontos</th><th class="n" scope="col">Certas</th></tr></thead>
        <tbody>${tabela.map((x, i) => `<tr class="${i < 3 ? "topo3" : ""} ${x.nome.toLowerCase() === eu ? "eu" : ""}"><td class="pos">${i + 1}</td><td translate="no">${esc(x.nome)}</td><td class="n">${fmt(x.pontos)}</td><td class="n">${fmt(x.certas)} de ${fmt(dd.total)}</td></tr>`).join("")}</tbody>
      </table>
      <p class="sub pequeno" style="margin-top:8px">Em cada pergunta, quem acerta primeiro ganha o ponto.</p>` : ""}
      <div class="botoes">
        <a class="btn principal grande" href="#/duelo">${icone("zap")}Novo duelo</a>
        <a class="btn grande" href="#/jogos">Outros jogos</a>
      </div>
    </div>`, { titulo: "Duelo", sessao: true });
}

// =====================================================================
//  Modo festa: um só telemóvel passa de mão em mão. Não conta XP.
// =====================================================================
function ecraFesta() {
  let nomes = (estado.festaNomes || ["", ""]).slice(0, 6);
  if (nomes.length < 2) nomes = ["", ""];
  const desenhar = () => {
    render(`
      ${migalhas([["Jogos", "#/jogos"], ["Modo festa"]])}
      <h1 class="titulo">Modo festa</h1>
      <p class="sub">Para jogar com amigos num só telemóvel: cada um responde à sua pergunta e passa o telemóvel ao seguinte. No fim, vê-se quem ganhou. Não conta para o XP nem para o ranking.</p>
      <form class="formulario" id="form" novalidate>
        <fieldset class="campo"><legend>Jogadores</legend>
          ${nomes.map((n, k) => `<div class="festa-nome"><label class="so-leitor" for="fn-${k}">Jogador ${k + 1}</label>
            <input class="entrada" id="fn-${k}" maxlength="20" value="${esc(n)}" placeholder="Jogador ${k + 1}" autocomplete="off">
            ${nomes.length > 2 ? `<button class="fechar" type="button" data-tirar="${k}" aria-label="Tirar o jogador ${k + 1}">${icone("x")}</button>` : ""}</div>`).join("")}
          ${nomes.length < 6 ? `<button class="botao-texto" type="button" id="mais-jogador">+ Mais um jogador</button>` : ""}
        </fieldset>
        <fieldset class="campo"><legend>Rondas</legend>
          <div class="escolhas">${[3, 5, 10].map(n => `<label class="escolha"><input type="radio" name="rondas" value="${n}" ${n === 5 ? "checked" : ""}><span>${n} perguntas cada</span></label>`).join("")}</div>
        </fieldset>
        <fieldset class="campo"><legend>Tema</legend>
          <div class="escolhas">
            <label class="escolha"><input type="radio" name="tema" value="" checked><span>${icone("shuffle")}Tudo misturado</span></label>
            ${Object.entries(CATEGORIAS).map(([cid, c]) => `<label class="escolha"><input type="radio" name="tema" value="${cid}"><span>${iconeCat(cid)}${esc(c.nome)}</span></label>`).join("")}
          </div>
        </fieldset>
        <p class="erro" id="msg" role="alert"></p>
        <div class="botoes"><button class="btn principal grande" type="submit">${icone("party")}Começar a festa</button></div>
      </form>`, { titulo: "Modo festa" });
    const ler = () => { nomes = nomes.map((_, k) => document.getElementById(`fn-${k}`).value.trim()); };
    main.querySelectorAll("[data-tirar]").forEach(b => b.onclick = () => { ler(); nomes.splice(+b.dataset.tirar, 1); desenhar(); });
    const mais = document.getElementById("mais-jogador");
    if (mais) mais.onclick = () => { ler(); nomes.push(""); desenhar(); document.getElementById(`fn-${nomes.length - 1}`).focus(); };
    document.getElementById("form").onsubmit = ev => {
      ev.preventDefault();
      ler();
      const lista = nomes.map((n, k) => n || `Jogador ${k + 1}`);
      if (new Set(lista.map(n => n.toLowerCase())).size !== lista.length) { document.getElementById("msg").textContent = "Há nomes repetidos. Muda um deles."; return; }
      estado.festaNomes = nomes; guardar();
      const f = new FormData(ev.target);
      iniciarFesta(lista, +f.get("rondas") || 5, f.get("tema") || "");
    };
  };
  desenhar();
}
function iniciarFesta(nomes, rondas, cat) {
  const pool = baralhar(cat ? BANCO.filter(p => p.cat === cat) : BANCO).slice(0, nomes.length * rondas);
  const j = novoJogo({ modo: "festa", nome: "Modo festa", nomes, rondas, cat, pool, vez: 0, pontos: nomes.map(() => 0), certasDe: nomes.map(() => 0) });
  j.terminar = () => { if (confirm("Acabar a festa agora?")) fimFesta(); };
  passarTelemovel();
}
function passarTelemovel() {
  const j = jogo;
  if (j.vez >= j.pool.length) return fimFesta();
  const quem = j.nomes[j.vez % j.nomes.length], ronda = Math.floor(j.vez / j.nomes.length) + 1;
  j.tecla = e => { if (e.key === "Enter") { e.preventDefault(); document.getElementById("pronto")?.click(); } };
  render(`
    ${topoJogo({ progresso: j.vez / j.pool.length * 100, contador: `Ronda ${ronda} de ${j.rondas}` })}
    <div class="festa-vez">
      <p class="sub">Passa o telemóvel a</p>
      <h1 class="titulo" translate="no">${esc(quem)}</h1>
      <div class="botoes"><button class="btn principal grande" type="button" id="pronto">${icone("play")}Sou eu, mostrar a pergunta</button></div>
      <ul class="festa-placar">${j.nomes.map((n, k) => `<li class="${k === j.vez % j.nomes.length ? "atual" : ""}"><span translate="no">${esc(n)}</span><b>${fmt(j.pontos[k])}</b></li>`).join("")}</ul>
    </div>`, { titulo: "Modo festa", sessao: true, foco: true });
  document.getElementById("sair").onclick = j.terminar;
  document.getElementById("pronto").onclick = perguntaFesta;
  document.getElementById("pronto").focus();
}
function perguntaFesta() {
  const j = jogo, p = j.pool[j.vez], k0 = j.vez % j.nomes.length;
  const opcoes = opcoesPara(p);
  j.tecla = e => {
    if (/^[1-4]$/.test(e.key)) { const b = main.querySelector(`[data-k="${+e.key - 1}"]`); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
    else if (e.key === "Enter" && document.getElementById("seguinte")) { e.preventDefault(); document.getElementById("seguinte").click(); }
  };
  render(`
    ${topoJogo({ progresso: j.vez / j.pool.length * 100, contador: `<span translate="no">${esc(j.nomes[k0])}</span>` })}
    <p class="quiz-contexto">${iconeCat(p.cat)}<span>${esc(nomeCat(p.cat))}</span></p>
    <div class="pergunta-bloco">
      <h1 class="pergunta">${esc(p.q)}</h1>
      ${opcoesTexto(opcoes.map(maiuscula))}
    </div>
    <div class="ronda-fb" id="ronda-fb" aria-live="polite"></div>`, { titulo: "Modo festa", sessao: true, foco: true });
  document.getElementById("sair").onclick = j.terminar;
  main.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    const k = +b.dataset.k, certo = opcoes[k] === p.a;
    main.querySelectorAll("[data-k]").forEach((x, i) => { x.disabled = true; x.classList.add(opcoes[i] === p.a ? "certa" : i === k ? "errada" : "apagada"); });
    if (certo) { j.pontos[k0]++; j.certasDe[k0]++; }
    const fb = document.getElementById("ronda-fb");
    fb.innerHTML = `<p class="estado ${certo ? "ok" : "ko"}">${icone(certo ? "circle-check" : "circle-x")}<span>${certo ? "Certo!" : `Errado. A resposta é ${esc(maiuscula(p.a))}.`}</span></p>
      ${p.e ? `<p class="porque" style="margin-top:8px">${esc(p.e)}</p>` : ""}
      <div class="botoes"><button class="btn principal grande" type="button" id="seguinte">${j.vez + 1 >= j.pool.length ? "Ver quem ganhou" : "Passar ao seguinte"}</button></div>`;
    document.getElementById("seguinte").onclick = () => { j.vez++; passarTelemovel(); };
    document.getElementById("seguinte").focus({ preventScroll: true });
  });
}
function fimFesta() {
  const j = jogo;
  if (!j) return;
  const tabela = j.nomes.map((n, k) => ({ nome: n, pontos: j.pontos[k] })).sort((a, b) => b.pontos - a.pontos);
  const empate = tabela[1] && tabela[1].pontos === tabela[0].pontos;
  const nomes = j.nomes, rondas = j.rondas, cat = j.cat;
  sairJogo();
  render(`
    <div class="resultado">
      <p class="sub">Modo festa</p>
      <h1 class="titulo" style="margin-top:8px">${empate ? "Empate!" : `Ganhou <span translate="no">${esc(tabela[0].nome)}</span>!`}</h1>
      <table class="tabela" style="margin-top:28px">
        <caption>Placar</caption>
        <thead><tr><th class="pos" scope="col"><span class="so-leitor">Posição</span></th><th scope="col">Nome</th><th class="n" scope="col">Certas</th></tr></thead>
        <tbody>${tabela.map((x, i) => `<tr class="${i < 3 ? "topo3" : ""}"><td class="pos">${i + 1}</td><td translate="no">${esc(x.nome)}</td><td class="n">${fmt(x.pontos)} de ${fmt(rondas)}</td></tr>`).join("")}</tbody>
      </table>
      <div class="botoes">
        <button class="btn principal grande" type="button" id="denovo">${icone("rotate")}Jogar outra vez</button>
        <a class="btn grande" href="#/jogos">Outros jogos</a>
      </div>
    </div>`, { titulo: "Modo festa", sessao: true });
  document.getElementById("denovo").onclick = () => iniciarFesta(nomes, rondas, cat);
}

// =====================================================================
//  Quadros ao pormenor: um bocadinho de um quadro famoso, muito ampliado,
//  que se vai afastando. Quanto mais cedo acertares, mais pontos.
// =====================================================================
const ZOOM_INICIAL = 7, ZOOM_SEGUNDOS = 14;
function iniciarQuadros() {
  iniciarRondas({
    id: "quadros", nome: "Quadros ao pormenor", icone: "palette", pontos: true, xp: 12,
    gerar: () => baralhar(QUADROS).slice(0, 8).map(q => {
      const pintor = Math.random() < 0.35;
      const outros = baralhar(QUADROS.filter(x => x[0] !== q[0] && (!pintor || x[2] !== q[2])));
      const unicos = [...new Map(outros.map(x => [pintor ? x[2] : x[1], x])).values()].slice(0, 3);
      return { q, pintor, opcoes: baralhar([q, ...unicos]).map(x => pintor ? x[2] : x[1]), foco: [15 + Math.random() * 70, 15 + Math.random() * 70] };
    }),
    html: r => `<h1 class="pergunta">${r.pintor ? "Quem pintou este quadro?" : "Que quadro é este?"}</h1>
      <div class="quadro-lupa" id="lupa" style="background-image:url('img/quadros/${r.q[0]}.jpg');background-position:${r.foco[0]}% ${r.foco[1]}%;background-size:${ZOOM_INICIAL * 100}%" role="img" aria-label="Pormenor de um quadro famoso, a afastar-se aos poucos"></div>
      ${opcoesTexto(r.opcoes)}
      <p class="sub pequeno credito">Imagens do domínio público, da Wikimedia Commons.</p>`,
    ligar: r => {
      const j = jogo, lupa = document.getElementById("lupa");
      const t0 = Date.now();
      // Carrega a imagem antes de começar a contar.
      const img = new Image();
      img.src = `img/quadros/${r.q[0]}.jpg`;
      const comecar = () => {
        const prop = img.naturalWidth / img.naturalHeight || 1.3;
        lupa.style.aspectRatio = String(Math.max(0.75, Math.min(1.8, prop)));
        j.timerRonda = setInterval(() => {
          const k = Math.min(1, (Date.now() - t0) / (ZOOM_SEGUNDOS * 1000));
          const z = ZOOM_INICIAL - (ZOOM_INICIAL - 1) * (1 - Math.pow(1 - k, 2));
          lupa.style.backgroundSize = `${z * 100}%`;
          if (k >= 1) clearInterval(j.timerRonda);
        }, 50);
      };
      img.complete ? comecar() : (img.onload = comecar);
      ligarOpcoes(r.opcoes, r.pintor ? r.q[2] : r.q[1], certo => {
        clearInterval(j.timerRonda);
        lupa.style.transition = "background-size .6s var(--curva-saida)";
        lupa.style.backgroundSize = "100%";
        const k = Math.min(1, (Date.now() - t0) / (ZOOM_SEGUNDOS * 1000));
        const pontos = Math.max(1, Math.round(10 * (1 - k * 0.8)));
        respostaRonda(certo, { pontos, texto: `<i>${esc(r.q[1])}</i>, de ${esc(r.q[2])} (${esc(r.q[3])}).` });
      });
    },
    falha: r => `<li><div class="rever-bandeira"><img class="quadro-mini" src="img/quadros/${r.q[0]}.jpg" alt="" loading="lazy"><div><p class="q">${esc(r.q[1])}</p><p class="a">${esc(r.q[2])}, ${esc(r.q[3])}</p></div></div></li>`,
  });
}
