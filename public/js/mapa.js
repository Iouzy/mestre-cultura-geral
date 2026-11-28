// =====================================================================
//  Mapa do mundo: escreve todos os países de um continente (ou do mundo).
//  Clicar num continente aproxima o mapa; cada país que escreves acende.
//  Rotas: #/mapa (escolher), #/mapa/<continente>, #/mapa/mundo.
//  As fronteiras (js/mapa-geo.js) só são carregadas quando se abre o mapa.
//  Carregado antes de app.js (usa as funções dele só depois do arranque).
// =====================================================================

const normPais = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

// Nome escrito (normalizado) → código do país.
const INDICE_PAISES = (() => {
  const m = new Map();
  for (const [c, [nome, , ...outros]] of Object.entries(PAISES_MAPA)) for (const n of [nome, ...outros]) m.set(normPais(n), c);
  return m;
})();
const NOMES_NORM = Object.fromEntries(Object.entries(PAISES_MAPA).map(([c, [nome, , ...outros]]) => [c, [nome, ...outros].map(normPais)]));
const paisesDe = e => Object.keys(PAISES_MAPA).filter(c => e === "mundo" || PAISES_MAPA[c][1] === e);
const nomeEscopo = e => e === "mundo" ? "Mundo inteiro" : CONTINENTES_MAPA[e];
const CONT_CURTO = { europa: "na Europa", asia: "na Ásia", africa: "em África", "america-norte": "na América do Norte e Central", "america-sul": "na América do Sul", oceania: "na Oceânia" };

let geoPromessa = null;
function carregarGeo() {
  if (typeof MAPA_GEO !== "undefined") return Promise.resolve();
  if (!geoPromessa) geoPromessa = new Promise((ok, falha) => {
    const s = document.createElement("script");
    s.src = "js/mapa-geo.js";
    s.onload = ok;
    s.onerror = () => { geoPromessa = null; falha(new Error("sem mapa")); };
    document.head.appendChild(s);
  });
  return geoPromessa;
}

// Jogos em curso (só nesta visita): voltar a um continente continua onde ficaste.
const jogosMapa = {};
const novoJogo = () => ({ achados: [], decorrido: 0, desde: null, fim: null });
let mapa = null; // { svg, vista, escopo, timer, anim, espera }

const movimentoReduzido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmtRelogio = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const tempoDe = j => j.decorrido + (j.desde ? Date.now() - j.desde : 0);

function sairMapa() {
  if (!mapa) return;
  pausarJogo();
  cancelAnimationFrame(mapa.anim);
  clearTimeout(mapa.espera);
  clearInterval(mapa.timer);
  mapa = null;
  document.body.classList.remove("modo-mapa");
}

function pausarJogo() {
  const j = mapa && jogosMapa[mapa.escopo];
  if (j && j.desde) { j.decorrido += Date.now() - j.desde; j.desde = null; }
}

// ---------- Ecrã ----------
function ecraMapa(escopo) {
  escopo = escopo || "";
  if (escopo && escopo !== "mundo" && !CONTINENTES_MAPA[escopo]) return ecraNaoEncontrado();
  // Já estamos no mapa: não se volta a desenhar, só se muda a vista (com animação).
  if (mapa && document.getElementById("mapa-svg")) return mudarEscopo(escopo);

  render(`
    <div id="mapa-cabeca"></div>
    <div class="mapa-jogo" id="mapa-jogo" hidden>
      <div class="mapa-barra">
        <label class="so-leitor" for="mapa-entrada">Escreve o nome de um país</label>
        <input class="entrada" id="mapa-entrada" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escreve um país…" aria-describedby="mapa-dica">
        <span class="mapa-conta num" id="mapa-conta" aria-live="off"></span>
        <span class="mapa-relogio num" id="mapa-relogio">${icone("timer")}<span>0:00</span></span>
        <button class="btn" type="button" id="mapa-desistir">Desistir</button>
      </div>
      <p class="mapa-dica" id="mapa-dica" aria-live="polite"></p>
    </div>
    <figure class="mapa-quadro" id="mapa-quadro">
      <div class="mapa-carregar" id="mapa-carregar">A carregar o mapa…</div>
      <figcaption class="mapa-legenda" id="mapa-legenda" aria-live="polite"></figcaption>
    </figure>
    <div id="mapa-baixo"></div>`, { titulo: "Mapa do mundo" });
  document.body.classList.add("modo-mapa");
  mapa = { escopo: null, vista: null, svg: null, timer: null, anim: 0, espera: 0 };
  const eu = mapa;

  carregarGeo().then(() => {
    if (mapa !== eu) return;
    desenharSvg();
    mudarEscopo("pendente" in mapa ? mapa.pendente : escopo, { instantaneo: true });
  }).catch(() => {
    if (mapa !== eu) return;
    document.getElementById("mapa-carregar").textContent = "Não foi possível carregar o mapa. Verifica a ligação à internet e tenta outra vez.";
  });

  const entrada = document.getElementById("mapa-entrada");
  entrada.addEventListener("input", () => verificarEscrita(false));
  entrada.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); verificarEscrita(true); } });
  document.getElementById("mapa-desistir").onclick = () => {
    const j = jogosMapa[mapa.escopo];
    if (j && !j.fim && confirm("Desistir e ver os países que faltam?")) terminarJogo(false);
  };
}

function desenharSvg() {
  const G = MAPA_GEO;
  const porCont = {};
  for (const c of Object.keys(PAISES_MAPA)) (porCont[PAISES_MAPA[c][1]] = porCont[PAISES_MAPA[c][1]] || []).push(c);
  const pais = c => {
    const p = G.paises[c], nome = esc(PAISES_MAPA[c][0]);
    const ponto = p.a < 3 ? `<circle class="pais ponto" data-c="${c}" cx="${p.p[0]}" cy="${p.p[1]}" r="1.5"><title>${nome}</title></circle>` : "";
    return (p.d ? `<path class="pais" data-c="${c}" d="${p.d}"><title>${nome}</title></path>` : "") + ponto;
  };
  // Os pontos (países pequenos) ficam por cima de tudo.
  const grupos = Object.keys(CONTINENTES_MAPA).map(k =>
    `<g class="cont" data-cont="${k}">${porCont[k].map(c => pais(c).replace(/<circle[\s\S]*?<\/circle>/, "")).join("")}</g>`).join("");
  const pontos = Object.keys(PAISES_MAPA).map(c => (pais(c).match(/<circle[\s\S]*?<\/circle>/) || [""])[0]).join("");
  const rotulos = Object.entries(CONTINENTES_MAPA).map(([k, nome]) => {
    const b = G.continentes[k], centro = { europa: [497, 92], "america-norte": [205, 120], oceania: [880, 330] }[k] || [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    return `<text class="rotulo-cont" x="${centro[0]}" y="${centro[1]}">${esc(nome.replace(" e Central", ""))}</text>`;
  }).join("");
  const quadro = document.getElementById("mapa-quadro");
  document.getElementById("mapa-carregar").remove();
  quadro.insertAdjacentHTML("afterbegin", `
    <svg id="mapa-svg" class="mapa-svg" viewBox="0 0 ${G.largura} ${G.altura}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa do mundo">
      <path class="esfera" d="${G.esfera}"/>
      <g class="outros">${G.outros.map(d => `<path d="${d}"/>`).join("")}</g>
      ${grupos}
      <g class="pontos">${pontos}</g>
      <g class="rotulos-cont" aria-hidden="true">${rotulos}</g>
      <g class="efeitos" aria-hidden="true"></g>
    </svg>`);
  const svg = mapa.svg = document.getElementById("mapa-svg");
  mapa.vista = [0, 0, G.largura, G.altura];

  svg.addEventListener("click", e => {
    const p = e.target.closest(".pais");
    if (!mapa.escopo) {
      const g = e.target.closest(".cont");
      if (g) return irPara("mapa/" + g.dataset.cont);
      if (p) return irPara("mapa/" + PAISES_MAPA[p.dataset.c][1]);
      return;
    }
    if (p) legendaPais(p.dataset.c);
  });
  if (window.matchMedia("(hover: hover)").matches) {
    svg.addEventListener("pointerover", e => {
      if (!mapa.escopo) {
        const g = e.target.closest(".cont") || (e.target.closest(".pais") && svg.querySelector(`.cont[data-cont="${PAISES_MAPA[e.target.closest(".pais").dataset.c][1]}"]`));
        svg.querySelectorAll(".cont.realce").forEach(x => x !== g && x.classList.remove("realce"));
        if (g) g.classList.add("realce");
        legendaMapa(g ? CONTINENTES_MAPA[g.dataset.cont] : "");
      }
    });
    svg.addEventListener("pointerleave", () => { svg.querySelectorAll(".cont.realce").forEach(x => x.classList.remove("realce")); if (!mapa.escopo) legendaMapa(""); });
  }
  window.addEventListener("resize", ajustarPontos);
}

function legendaMapa(texto) {
  const el = document.getElementById("mapa-legenda");
  if (el) el.textContent = texto;
}
function legendaPais(c) {
  const j = jogosMapa[mapa.escopo];
  const visivel = !j || j.fim || j.achados.includes(c) || !paisesDe(mapa.escopo).includes(c);
  legendaMapa(visivel ? PAISES_MAPA[c][0] : "Ainda não escreveste este país.");
}

// ---------- Vista e animação ----------
function vistaDe(escopo) {
  const G = MAPA_GEO;
  if (!escopo || escopo === "mundo") return [0, 0, G.largura, G.altura];
  const [x0, y0, x1, y1] = G.continentes[escopo];
  const m = Math.max(x1 - x0, y1 - y0) * .04;
  return [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m];
}
const pxPorUnidade = v => {
  const r = mapa.svg.getBoundingClientRect();
  return Math.min(r.width / v[2], r.height / v[3]) || 1;
};
function ajustarPontos() {
  if (!mapa || !mapa.svg) return;
  const k = pxPorUnidade(mapa.vista);
  const raio = (mapa.escopo && mapa.escopo !== "mundo" ? 4 : 2.6) / k;
  mapa.svg.querySelectorAll(".ponto").forEach(c => c.setAttribute("r", raio.toFixed(2)));
  mapa.svg.style.setProperty("--letra", (12 / k).toFixed(2) + "px");
}
function aplicarVista(v) {
  mapa.vista = v;
  mapa.svg.setAttribute("viewBox", v.map(n => n.toFixed(2)).join(" "));
  ajustarPontos();
}
const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function animarVista(destino, duracao = 1100) {
  cancelAnimationFrame(mapa.anim);
  const de = mapa.vista.slice(), t0 = performance.now();
  if (movimentoReduzido()) return Promise.resolve(aplicarVista(destino));
  // Zoom "por cima": interpola no espaço logarítmico da largura, para a aproximação parecer constante.
  const lw0 = Math.log(de[2]), lw1 = Math.log(destino[2]);
  return new Promise(ok => {
    const passo = agora => {
      if (!mapa || !mapa.svg) return ok();
      const t = Math.min(1, (agora - t0) / duracao), e = suave(t);
      const w = Math.exp(lw0 + (lw1 - lw0) * e), f = (de[2] === destino[2]) ? e : (w - de[2]) / (destino[2] - de[2]);
      const cx = (de[0] + de[2] / 2) + ((destino[0] + destino[2] / 2) - (de[0] + de[2] / 2)) * f;
      const cy = (de[1] + de[3] / 2) + ((destino[1] + destino[3] / 2) - (de[1] + de[3] / 2)) * f;
      const h = de[3] + (destino[3] - de[3]) * f;
      aplicarVista([cx - w / 2, cy - h / 2, w, h]);
      if (t < 1) mapa.anim = requestAnimationFrame(passo); else { aplicarVista(destino); ok(); }
    };
    mapa.anim = requestAnimationFrame(passo);
  });
}

// ---------- Mudar de continente ----------
function mudarEscopo(escopo, { instantaneo = false } = {}) {
  if (!mapa.svg) { mapa.pendente = escopo; return; }
  pausarJogo();
  clearInterval(mapa.timer);
  const antes = mapa.escopo;
  mapa.escopo = escopo;
  const svg = mapa.svg;
  svg.classList.toggle("mundo", !escopo);
  svg.classList.toggle("a-jogar", !!escopo);
  svg.querySelectorAll(".cont").forEach(g => g.classList.toggle("fora", !!escopo && escopo !== "mundo" && g.dataset.cont !== escopo));
  svg.querySelectorAll(".ponto").forEach(c => c.classList.toggle("fora", !!escopo && escopo !== "mundo" && PAISES_MAPA[c.dataset.c][1] !== escopo));
  svg.querySelectorAll(".realce").forEach(x => x.classList.remove("realce"));
  svg.querySelector(".efeitos").innerHTML = "";
  svg.setAttribute("aria-label", escopo ? `Mapa: ${nomeEscopo(escopo)}` : "Mapa do mundo. Escolhe um continente.");
  if (escopo) jogosMapa[escopo] = jogosMapa[escopo] || novoJogo();
  pintarJogo();
  desenharCabeca();
  legendaMapa("");
  document.title = `${escopo ? nomeEscopo(escopo) + " | Mapa do mundo" : "Mapa do mundo"} | ${MARCA}`;
  if (antes !== escopo && !instantaneo) {
    const h1 = main.querySelector("h1");
    if (h1) h1.focus({ preventScroll: true });
    const q = document.getElementById("mapa-quadro").getBoundingClientRect();
    if (q.top < 0 || q.top > innerHeight * .5) document.getElementById("mapa-cabeca").scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
  }
  const destino = vistaDe(escopo);
  const pronto = instantaneo ? Promise.resolve(aplicarVista(destino)) : animarVista(destino);
  if (escopo) {
    const j = jogosMapa[escopo];
    pronto.then(() => {
      if (!mapa || mapa.escopo !== escopo || j.fim) return;
      j.desde = Date.now();
      mapa.timer = setInterval(atualizarRelogio, 500);
      atualizarRelogio();
      const entrada = document.getElementById("mapa-entrada");
      if (entrada && window.matchMedia("(hover: hover)").matches) entrada.focus({ preventScroll: true });
    });
  }
}

function recordeDe(escopo) { return (estado.mapa || {})[escopo] || null; }

function desenharCabeca() {
  const escopo = mapa.escopo;
  const cabeca = document.getElementById("mapa-cabeca"), baixo = document.getElementById("mapa-baixo"), jogo = document.getElementById("mapa-jogo");
  if (!escopo) {
    jogo.hidden = true;
    cabeca.innerHTML = `
      ${migalhas([["Início", "#/"], ["Mapa do mundo"]])}
      <h1 class="titulo">Mapa do mundo</h1>
      <p class="sub">Escolhe um continente no mapa e escreve todos os países, um a um. Cada país que acertas acende no mapa.</p>`;
    baixo.innerHTML = `
      <ul class="mapa-continentes">
        ${[...Object.keys(CONTINENTES_MAPA), "mundo"].map(k => {
          const total = paisesDe(k).length, r = recordeDe(k), j = jogosMapa[k];
          const estadoTxt = j && !j.fim && j.achados.length ? `Em curso: ${fmt(j.achados.length)} de ${fmt(total)}`
            : r ? `Recorde: ${fmt(r.melhor)} de ${fmt(total)}${r.tempo ? ` · tudo em ${fmtRelogio(r.tempo)}` : ""}` : "Ainda não jogaste";
          return `<li><a class="mapa-cont${k === "mundo" ? " todos" : ""}" href="#/mapa/${k}" data-cont="${k}">
            <b>${k === "mundo" ? icone("globe") : ""}${esc(nomeEscopo(k))}</b>
            <span>${plural(total, "país", "países")}</span>
            <small>${esc(estadoTxt)}</small>
            ${barra(r ? r.melhor / total * 100 : 0)}</a></li>`;
        }).join("")}
      </ul>`;
    // Passar o rato por um continente na lista também o realça no mapa.
    baixo.querySelectorAll(".mapa-cont").forEach(a => {
      const k = a.dataset.cont, g = () => mapa.svg && mapa.svg.querySelectorAll(k === "mundo" ? ".cont" : `.cont[data-cont="${k}"]`);
      a.addEventListener("pointerenter", () => g() && g().forEach(x => x.classList.add("realce")));
      a.addEventListener("pointerleave", () => g() && g().forEach(x => x.classList.remove("realce")));
      a.addEventListener("focus", () => g() && g().forEach(x => x.classList.add("realce")));
      a.addEventListener("blur", () => g() && g().forEach(x => x.classList.remove("realce")));
    });
    return;
  }
  jogo.hidden = false;
  const r = recordeDe(escopo);
  cabeca.innerHTML = `
    ${migalhas([["Início", "#/"], ["Mapa do mundo", "#/mapa"], [nomeEscopo(escopo)]])}
    <h1 class="titulo">${esc(nomeEscopo(escopo))}</h1>
    <p class="sub">Escreve os ${fmt(paisesDe(escopo).length)} países${escopo === "mundo" ? " do mundo" : ""}. Não precisas de acentos nem de maiúsculas.${r ? ` O teu recorde é ${fmt(r.melhor)}.` : ""}</p>`;
  desenharBaixo();
}

function desenharBaixo() {
  const escopo = mapa.escopo, j = jogosMapa[escopo], baixo = document.getElementById("mapa-baixo");
  if (!escopo || !j) return;
  const todos = paisesDe(escopo), ordem = (a, b) => PAISES_MAPA[a][0].localeCompare(PAISES_MAPA[b][0], "pt");
  const faltam = todos.filter(c => !j.achados.includes(c)).sort(ordem);
  const fimHtml = j.fim ? (() => {
    const r = recordeDe(escopo), completo = !faltam.length;
    return `<div class="mapa-fim${completo ? " completo" : ""}" id="mapa-fim">
      <h2>${completo ? "Escreveste todos!" : `Encontraste ${fmt(j.achados.length)} de ${fmt(todos.length)}`}</h2>
      <p class="sub">${completo ? `${fmt(todos.length)} países em ${fmtRelogio(j.fim.tempo)}.` : `Em ${fmtRelogio(j.fim.tempo)}.`}
        ${j.fim.recorde ? " É o teu novo recorde." : r ? ` Recorde: ${fmt(r.melhor)}${r.tempo ? `, tudo em ${fmtRelogio(r.tempo)}` : ""}.` : ""}
        ${j.fim.xp ? ` Ganhaste ${fmt(j.fim.xp)} XP.` : ""}</p>
      <div class="botoes">
        <button class="btn principal" type="button" id="mapa-outra">${icone("refresh")}Jogar outra vez</button>
        <a class="btn" href="#/mapa">${icone("map")}Outro continente</a>
      </div>
    </div>`;
  })() : "";
  baixo.innerHTML = `${fimHtml}
    ${j.fim && faltam.length ? `<section class="secao mapa-lista-secao"><h2>Faltaram</h2><ul class="mapa-lista faltou">${faltam.map(c => `<li data-c="${c}">${esc(PAISES_MAPA[c][0])}</li>`).join("")}</ul></section>` : ""}
    <section class="secao mapa-lista-secao" aria-labelledby="h-achados">
      <h2 id="h-achados">Já escreveste</h2>
      ${j.achados.length ? "" : `<p class="sub" id="mapa-vazio">Ainda nenhum. Começa pelo mais fácil.</p>`}
      <ul class="mapa-lista" id="mapa-achados">${j.achados.slice().sort(ordem).map(c => `<li data-c="${c}">${esc(PAISES_MAPA[c][0])}</li>`).join("")}</ul>
    </section>`;
  const outra = document.getElementById("mapa-outra");
  if (outra) outra.onclick = () => { jogosMapa[escopo] = novoJogo(); mudarEscopo(escopo, { instantaneo: true }); };
  // Passar por um nome na lista mostra o país no mapa.
  baixo.querySelectorAll(".mapa-lista li").forEach(li => {
    li.addEventListener("pointerenter", () => mapa.svg.querySelectorAll(`.pais[data-c="${li.dataset.c}"]`).forEach(p => p.classList.add("apontado")));
    li.addEventListener("pointerleave", () => mapa.svg.querySelectorAll(".apontado").forEach(p => p.classList.remove("apontado")));
  });
  const jogo = document.getElementById("mapa-jogo");
  jogo.classList.toggle("terminado", !!j.fim);
  const entrada = document.getElementById("mapa-entrada");
  entrada.disabled = !!j.fim;
  document.getElementById("mapa-desistir").disabled = !!j.fim;
  if (!j.fim) entrada.value = "";
  atualizarConta();
  atualizarRelogio();
}

function pintarJogo() {
  const j = mapa.escopo && jogosMapa[mapa.escopo];
  const achados = new Set(j ? j.achados : []);
  const dentro = new Set(mapa.escopo ? paisesDe(mapa.escopo) : []);
  mapa.svg.querySelectorAll(".pais").forEach(p => {
    const c = p.dataset.c;
    p.classList.toggle("achado", achados.has(c));
    p.classList.remove("acendeu");
    p.classList.toggle("falta", !!(j && j.fim && dentro.has(c) && !achados.has(c)));
  });
  mapa.svg.classList.remove("festa");
}

function atualizarConta() {
  const j = jogosMapa[mapa.escopo], el = document.getElementById("mapa-conta");
  if (!j || !el) return;
  el.innerHTML = `<b>${fmt(j.achados.length)}</b> / ${fmt(paisesDe(mapa.escopo).length)}`;
}
function atualizarRelogio() {
  const j = mapa && jogosMapa[mapa.escopo], el = document.querySelector("#mapa-relogio span");
  if (!j || !el) return;
  el.textContent = fmtRelogio(j.fim ? j.fim.tempo : tempoDe(j));
}

// ---------- Escrever ----------
function dicaMapa(texto, tipo = "") {
  const el = document.getElementById("mapa-dica");
  if (!el) return;
  el.textContent = texto;
  el.className = "mapa-dica" + (tipo ? " " + tipo : "");
}

function verificarEscrita(enter) {
  clearTimeout(mapa.espera);
  const j = jogosMapa[mapa.escopo];
  const entrada = document.getElementById("mapa-entrada");
  if (!j || j.fim || !entrada) return;
  const v = normPais(entrada.value);
  if (!v) { dicaMapa(""); return; }
  const c = INDICE_PAISES.get(v);
  const alvo = paisesDe(mapa.escopo);
  const pendentes = alvo.filter(x => !j.achados.includes(x));
  // Ainda pode estar a meio de outro nome (ex.: "Guiné" → "Guiné-Bissau", "Níger" → "Nigéria").
  const aMeio = pendentes.some(x => x !== c && NOMES_NORM[x].some(n => n !== v && n.startsWith(v)));

  if (c && pendentes.includes(c)) {
    if (!aMeio || enter) return acertar(c);
    mapa.espera = setTimeout(() => acertar(c), 900);
    return;
  }
  const avisar = () => {
    if (c && j.achados.includes(c)) { dicaMapa(`Já escreveste ${PAISES_MAPA[c][0]}.`); entrada.value = ""; }
    else if (c) { dicaMapa(`${PAISES_MAPA[c][0]} fica ${CONT_CURTO[PAISES_MAPA[c][1]]}.`); entrada.value = ""; }
    else if (enter) { dicaMapa("Não conheço esse país. Verifica a ortografia.", "erro"); abanar(entrada); }
  };
  if (enter) return avisar();
  if (c && !aMeio) mapa.espera = setTimeout(avisar, 700);
}

function abanar(el) {
  el.classList.remove("abanar");
  void el.offsetWidth;
  el.classList.add("abanar");
}

function acertar(c) {
  clearTimeout(mapa.espera);
  const escopo = mapa.escopo, j = jogosMapa[escopo];
  if (!j || j.fim || j.achados.includes(c)) return;
  j.achados.push(c);
  const entrada = document.getElementById("mapa-entrada");
  entrada.value = "";
  dicaMapa("");
  const nome = PAISES_MAPA[c][0];
  anunciar(`${nome}. ${j.achados.length} de ${paisesDe(escopo).length}.`);

  // Acende o país, mostra o nome a subir e (nos pequenos) uma onda.
  mapa.svg.querySelectorAll(`.pais[data-c="${c}"]`).forEach(p => { p.classList.add("achado", "acendeu"); });
  const G = MAPA_GEO.paises[c], k = pxPorUnidade(mapa.vista);
  const efeitos = mapa.svg.querySelector(".efeitos");
  const ns = "http://www.w3.org/2000/svg";
  const onda = document.createElementNS(ns, "circle");
  onda.setAttribute("class", "onda");
  onda.setAttribute("cx", G.p[0]); onda.setAttribute("cy", G.p[1]); onda.setAttribute("r", (22 / k).toFixed(2));
  const rot = document.createElementNS(ns, "text");
  rot.setAttribute("class", "rotulo-voa");
  rot.setAttribute("x", G.p[0]); rot.setAttribute("y", G.p[1]);
  rot.style.setProperty("--sobe", (-18 / k).toFixed(2) + "px");
  rot.textContent = nome;
  efeitos.append(onda, rot);
  setTimeout(() => { onda.remove(); rot.remove(); }, 1700);

  // Contador e lista.
  atualizarConta();
  const conta = document.getElementById("mapa-conta");
  conta.classList.remove("subiu"); void conta.offsetWidth; conta.classList.add("subiu");
  document.getElementById("mapa-vazio")?.remove();
  const lista = document.getElementById("mapa-achados");
  if (lista) {
    const li = document.createElement("li");
    li.dataset.c = c;
    li.className = "novo";
    li.textContent = nome;
    const depois = [...lista.children].find(x => x.textContent.localeCompare(nome, "pt") > 0);
    lista.insertBefore(li, depois || null);
    li.addEventListener("pointerenter", () => mapa.svg.querySelectorAll(`.pais[data-c="${c}"]`).forEach(p => p.classList.add("apontado")));
    li.addEventListener("pointerleave", () => mapa.svg.querySelectorAll(".apontado").forEach(p => p.classList.remove("apontado")));
  }
  if (j.achados.length === paisesDe(escopo).length) terminarJogo(true);
}

function terminarJogo(completo) {
  const escopo = mapa.escopo, j = jogosMapa[escopo];
  pausarJogo();
  clearInterval(mapa.timer);
  const tempo = j.decorrido, n = j.achados.length;
  // Recorde e XP (2 por país, mais 25 por completar).
  estado.mapa = estado.mapa || {};
  const r = estado.mapa[escopo] || { melhor: 0, tempo: null };
  const recorde = n > r.melhor || (completo && (!r.tempo || tempo < r.tempo));
  r.melhor = Math.max(r.melhor, n);
  if (completo && (!r.tempo || tempo < r.tempo)) r.tempo = tempo;
  estado.mapa[escopo] = r;
  const xp = n * 2 + (completo ? 25 : 0);
  if (xp) ganharXP(xp);
  j.fim = { tempo, recorde: recorde && n > 0, xp };
  verificarConquistas();
  guardar();
  atualizarTopo();
  pintarJogo();
  desenharBaixo();
  if (completo) {
    // Onda de ouro de oeste para este.
    const v = mapa.vista;
    mapa.svg.querySelectorAll(".pais.achado").forEach(p => {
      const g = MAPA_GEO.paises[p.dataset.c];
      p.style.setProperty("--atraso", Math.round(Math.max(0, Math.min(1, (g.p[0] - v[0]) / v[2])) * 700) + "ms");
    });
    mapa.svg.classList.add("festa");
    anunciar(`Escreveste todos os países em ${fmtRelogio(tempo)}.`);
  } else anunciar(`Encontraste ${n} de ${paisesDe(escopo).length}. Os que faltam estão a vermelho no mapa.`);
  document.getElementById("mapa-fim")?.scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "nearest" });
}

// Junta os recordes do mapa (navegador + nuvem): o maior número e o menor tempo.
function juntarMapa(a = {}, b = {}) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const u = r[k];
    if (!u) { r[k] = v; continue; }
    const tempos = [u.tempo, v.tempo].filter(Boolean);
    r[k] = { melhor: Math.max(u.melhor || 0, v.melhor || 0), tempo: tempos.length ? Math.min(...tempos) : null };
  }
  return r;
}
