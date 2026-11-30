// =====================================================================
//  Jogos: a página com todos os modos de jogo (#/jogos) e os jogos novos.
//  Carregado antes de app.js: aqui só se definem funções e dados; tudo o
//  que é de app.js (estado, render, icone…) só se usa quando um jogo abre.
// =====================================================================

const GRUPOS_JOGOS = [
  { id: "relogio", nome: "Contra o relógio" },
  { id: "mapas", nome: "Mapas e bandeiras" },
  { id: "ciencias", nome: "Ciências e corpo" },
  { id: "pensar", nome: "Pensar" },
  { id: "amigos", nome: "Com amigos" },
];

// Catálogo. `areas`: áreas onde o jogo também aparece. `recorde`: chave em estado.recordes.
// `abrir` corre quando se escolhe o jogo; `href` é para jogos que já têm página própria.
const JOGOS = [
  { id: "relampago", grupo: "relogio", icone: "timer", nome: "Relâmpago", desc: "Quantas acertas em 60 segundos?",
    abrir: () => iniciarQuiz(null, 100, "Relâmpago", { segundos: 60 }), recordeMarco: "relampago", unidade: ["certa", "certas"] },
  { id: "sobrevivencia", grupo: "relogio", icone: "heart", nome: "Sobrevivência", desc: "Perguntas sem fim e três vidas. Cada erro tira uma.",
    abrir: () => iniciarSobrevivencia(), recorde: "sobrevivencia", unidade: ["certa", "certas"] },
  { id: "verdadeiro", grupo: "relogio", icone: "toggle", nome: "Verdadeiro ou falso", desc: "Uma frase de cada vez: certa ou errada? 60 segundos.",
    abrir: () => iniciarVerdadeiro(), recorde: "verdadeiro", unidade: ["certa", "certas"] },
  { id: "escada", grupo: "relogio", icone: "stairs", nome: "Escada", desc: "15 degraus, cada vez mais difíceis. Erras e voltas ao último patamar seguro.",
    abrir: () => iniciarEscada(), recorde: "escada", unidade: ["degrau", "degraus"] },
  { id: "mistura", grupo: "relogio", icone: "shuffle", nome: "Mistura de tudo", desc: "20 perguntas de todas as áreas.",
    abrir: () => iniciarQuiz(null, 20, "Mistura de tudo", { misturar: true }) },

  { id: "mapa", grupo: "mapas", icone: "map", nome: "Mapa do mundo", desc: "Escreve os países, distritos e concelhos e vê-os acender no mapa.",
    href: "#/mapa", areas: ["geografia", "portugal"] },
  { id: "bandeiras", grupo: "mapas", icone: "flag", nome: "Bandeiras do mundo", desc: "De que país é esta bandeira?",
    abrir: () => iniciarBandeiras(), areas: ["geografia"] },

  { id: "diario", grupo: "amigos", icone: "calendar", nome: "Desafio do dia", desc: "As mesmas 10 perguntas para toda a gente, com placar do dia.",
    href: "#/diario" },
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
  clearInterval(j.timer);
  clearTimeout(j.espera);
  if (j.aoSair) j.aoSair();
}
function novoJogo(dados) {
  sairJogo();
  jogo = { inicio: Date.now(), xp0: estado.xp, certas: 0, feitas: 0, conquistasNovas: [], ...dados };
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
                     recomecar, extra = "", erros = "" }) {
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
        <button class="btn principal grande" type="button" id="denovo">${icone("rotate")}Jogar outra vez</button>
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
function linhaJogo(j) {
  const rec = textoRecorde(j);
  const conteudo = `${icone(j.icone)}<span><b>${esc(j.nome)}</b><span>${esc(j.desc)}</span>${rec ? `<span class="recorde">${icone("trophy")}${esc(rec)}</span>` : ""}</span>`;
  return j.href ? `<li><a class="modo" href="${j.href}">${conteudo}</a></li>`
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
    <p class="sub">${plural(JOGOS.length, "jogo", "jogos")} para treinar de outras maneiras. Todos dão XP e contam para o ranking.</p>
    <nav class="filtros" aria-label="Grupos de jogos">
      <a class="filtro" href="#/jogos" ${!grupo ? `aria-current="page"` : ""}>Todos</a>
      ${GRUPOS_JOGOS.map(g => `<a class="filtro" href="#/jogos/${g.id}" ${grupo === g.id ? `aria-current="page"` : ""}>${esc(g.nome)}</a>`).join("")}
    </nav>
    ${grupos.map(g => {
      const lista = JOGOS.filter(j => j.grupo === g.id);
      return lista.length ? `<section class="secao" aria-labelledby="g-${g.id}">
        <h2 id="g-${g.id}">${esc(g.nome)}</h2>
        <ul class="modos">${lista.map(linhaJogo).join("")}</ul>
      </section>` : "";
    }).join("")}`, { titulo: "Jogos" });
  ligarJogos();
}

function abrirJogo(id) {
  const j = JOGO_POR_ID.get(id);
  if (!j) return ecraNaoEncontrado();
  if (j.href) { location.replace(j.href); return; }
  j.abrir();
}

// Três jogos em destaque no início: mudam todos os dias.
function jogosEmDestaque() {
  const lista = JOGOS.filter(j => !["mistura", "desafiar", "diario"].includes(j.id));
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
  novaSessao({ nome: "Sobrevivência", perguntas: baralhar(BANCO), vidas: 3, recomecar: iniciarSobrevivencia,
    fim: s => {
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
  novaSessao({ nome: "Escada", perguntas, escada: true, ajuda5050: true, recomecar: iniciarEscada,
    fim: s => {
      const subiu = s.degrauFinal;
      const antes = recordeDeJogo("escada");
      const novo = guardarRecorde("escada", subiu);
      const bonus = subiu * 3;
      if (bonus) ganharXP(bonus, 0);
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
  const j = novoJogo({ nome: "Verdadeiro ou falso", segundos: 60, erros: [], seguidas: 0, melhorSeguidas: 0 });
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
  if (certo) { j.certas++; j.seguidas++; ganharXpJogo(2); }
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
