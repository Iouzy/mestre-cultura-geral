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
  { id: "onde-fica", grupo: "mapas", icone: "map-pin", nome: "Onde fica?", desc: "Aparece o nome de um país e tocas nele no mapa.",
    abrir: () => iniciarOndeFica(), areas: ["geografia"] },
  { id: "silhuetas", grupo: "mapas", icone: "shapes", nome: "Silhuetas", desc: "Só o contorno do país, sem mapa à volta. Qual é?",
    abrir: () => iniciarSilhuetas(), recorde: "silhuetas", unidade: ["certa", "certas"], areas: ["geografia"] },
  { id: "bandeira-aparecer", grupo: "mapas", icone: "eye", nome: "Bandeira a aparecer", desc: "A bandeira destapa-se aos bocados. Quanto mais cedo acertares, mais pontos.",
    abrir: () => iniciarBandeiraAparecer(), recorde: "bandeira-aparecer", unidade: ["ponto", "pontos"], areas: ["geografia"] },
  { id: "bandeira-errada", grupo: "mapas", icone: "flag", nome: "Bandeira certa", desc: "Quatro bandeiras parecidas. Qual é a do país?",
    abrir: () => iniciarBandeiraErrada(), recorde: "bandeira-errada", unidade: ["certa", "certas"], areas: ["geografia"] },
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
  if (certo) { j.certas++; j.pontos += pontos; j.seguidas++; ganharXpJogo(j.cfg.xp ?? 3); }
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
        <span class="tecla" aria-hidden="true">${k + 1}</span>${imgPais(c, "bandeira-escolha")}</button></li>`).join("")}</ul>`,
    ligar: r => main.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      if (jogo.respondida) return;
      const k = +b.dataset.k, certo = r.opcoes[k] === r.c;
      main.querySelectorAll("[data-k]").forEach((x, i) => {
        x.disabled = true;
        x.insertAdjacentHTML("beforeend", `<span class="bandeira-nome">${esc(nomePais(r.opcoes[i]))}</span>`);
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
    id: "bandeira-aparecer", nome: "Bandeira a aparecer", icone: "eye", pontos: true, xp: 4,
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
function svgMapaJogo(regiao, classe = "") {
  const G = MAPA_GEO;
  let vista = [0, 0, G.largura, G.altura];
  if (regiao !== "mundo") {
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
