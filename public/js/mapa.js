// =====================================================================
//  Mapa do mundo, em camadas: mundo → continente → país → distrito/região.
//  Em cada nível aparece o jogo desse nível:
//    mundo      → Jogar continentes · Jogar países
//    continente → Jogar países da Europa
//    país       → Jogar distritos de Portugal (· todos os concelhos)
//    distrito   → Jogar concelhos de Lisboa
//  Rotas: #/mapa, #/mapa/<continente>, #/mapa/<continente>/<país>, #/mapa/<continente>/<país>/<região>
//  As fronteiras do mundo (js/mapa-geo.js) e de cada país (dados/mapa/<código>.json)
//  só são descarregadas quando são precisas. Carregado antes de app.js.
// =====================================================================

const normPais = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
if (typeof ARTIGO !== "undefined") Object.assign(ARTIGO, { "Guarda": "a", "Antártida": "a", "América do Norte e Central": "a" });
const deNome = x => typeof prep === "function" ? prep("de", x) : "de " + x;
const emNome = x => typeof prep === "function" ? prep("em", x) : "em " + x;

const INDICE_PAISES = (() => {
  const m = new Map();
  for (const [c, [nome, , ...outros]] of Object.entries(PAISES_MAPA)) for (const n of [nome, ...outros]) m.set(normPais(n), c);
  return m;
})();
const paisesDe = e => Object.keys(PAISES_MAPA).filter(c => e === "mundo" || PAISES_MAPA[c][1] === e);
const CONTINENTES_JOGO = {
  europa: ["Europa"], asia: ["Ásia"], africa: ["África"],
  "america-norte": ["América do Norte", "América do Norte e Central", "América Central", "Norte-América"],
  "america-sul": ["América do Sul", "Sul-América"], oceania: ["Oceânia", "Oceania"],
  antartida: ["Antártida", "Antártica", "Antárctida", "Antárctica"],
};
const NOME_CONT_JOGO = { ...CONTINENTES_MAPA, "america-norte": "América do Norte", antartida: "Antártida" };
const CENTRO_CONT = { europa: [497, 92], "america-norte": [205, 120], oceania: [880, 330], asia: [700, 150], africa: [512, 250], "america-sul": [330, 330] };

// ---------- Carregar dados ----------
let geoPromessa = null;
function carregarGeo() {
  if (typeof MAPA_GEO !== "undefined") return Promise.resolve();
  if (!geoPromessa) geoPromessa = new Promise((ok, falha) => {
    const s = document.createElement("script");
    s.src = "js/mapa-geo.js";
    s.onload = ok;
    s.onerror = () => { geoPromessa = null; s.remove(); falha(new Error("sem mapa")); };
    document.head.appendChild(s);
  });
  return geoPromessa;
}
const dadosPais = {};
function carregarPais(cc) {
  if (!dadosPais[cc]) dadosPais[cc] = fetch(`dados/mapa/${cc}.json`).then(r => { if (!r.ok) throw new Error(); return r.json(); })
    .catch(e => { delete dadosPais[cc]; throw e; });
  return dadosPais[cc];
}

// ---------- Estado ----------
const jogosMapa = {};   // chave → jogo (só nesta visita): voltar a um nível continua o jogo
let mapa = null;        // ecrã aberto
const movimentoReduzido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const comRato = () => window.matchMedia("(hover: hover)").matches;
const fmtRelogio = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const tempoDe = j => j.decorrido + (j.desde ? Date.now() - j.desde : 0);
const ns = "http://www.w3.org/2000/svg";
const temSub = cc => typeof SUBDIVISOES !== "undefined" && !!SUBDIVISOES[cc];

function sairMapa() {
  if (!mapa) return;
  pausarJogo();
  mapa.passo++;
  cancelAnimationFrame(mapa.mundo.anim);
  if (mapa.pais) cancelAnimationFrame(mapa.pais.anim);
  clearTimeout(mapa.espera);
  clearInterval(mapa.timer);
  window.removeEventListener("resize", mapa.aoRedimensionar);
  mapa = null;
  document.body.classList.remove("modo-mapa");
}

function pausarJogo() {
  const j = mapa && mapa.jogo;
  if (j && j.desde) { j.decorrido += Date.now() - j.desde; j.desde = null; }
  fecharUso("mapa");
  if (mapa) clearInterval(mapa.timer);
}

// ---------- Ecrã ----------
function ecraMapa(partes = []) {
  let [cont = "", cc = "", sub = ""] = partes;
  if (cont === "mundo") cont = "";
  if (cc && !PAISES_MAPA[cc]) return ecraNaoEncontrado();
  if (cc) cont = PAISES_MAPA[cc][1];
  if (cont && !CONTINENTES_MAPA[cont]) return ecraNaoEncontrado();
  if (cc && !temSub(cc)) { cc = ""; sub = ""; }
  const nivel = { cont, cc, sub };
  if (mapa && mapa.mundo.svg && document.getElementById("mapa-mundo")) return mudarNivel(nivel);

  render(`
    <div id="mapa-cabeca"></div>
    <div id="mapa-acoes" class="mapa-acoes"></div>
    <div class="mapa-jogo" id="mapa-jogo" hidden>
      <div class="mapa-barra">
        <label class="so-leitor" for="mapa-entrada">Escreve um nome</label>
        <input class="entrada" id="mapa-entrada" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-describedby="mapa-dica">
        <span class="mapa-conta num" id="mapa-conta"></span>
        <span class="mapa-relogio num" id="mapa-relogio">${icone("timer")}<span>0:00</span></span>
        <button class="btn" type="button" id="mapa-desistir">Desistir</button>
      </div>
      <p class="mapa-dica" id="mapa-dica" aria-live="polite"></p>
    </div>
    <figure class="mapa-quadro" id="mapa-quadro">
      <div class="mapa-carregar" id="mapa-carregar">A carregar o mapa…</div>
      <button class="mapa-afastar" type="button" id="mapa-afastar" hidden>${icone("back")}<span></span></button>
      <figcaption class="mapa-legenda" id="mapa-legenda" aria-live="polite"></figcaption>
    </figure>
    <div id="mapa-baixo"></div>`, { titulo: "Mapa do mundo" });
  document.body.classList.add("modo-mapa");
  mapa = { nivel: null, mundo: { svg: null, vista: null, anim: 0, nome: "mundo" }, pais: null, jogo: null, passo: 0, timer: 0, espera: 0,
    aoRedimensionar: () => { if (mapa) { ajustarPontos(mapa.mundo); if (mapa.pais) ajustarPontos(mapa.pais); } } };
  window.addEventListener("resize", mapa.aoRedimensionar);
  const eu = mapa;
  carregarGeo().then(() => {
    if (mapa !== eu) return;
    desenharMundo();
    mudarNivel(mapa.pendente || nivel, { instantaneo: true });
  }).catch(() => {
    if (mapa !== eu) return;
    document.getElementById("mapa-carregar").textContent = "Não foi possível carregar o mapa. Verifica a ligação à internet e tenta outra vez.";
  });

  const entrada = document.getElementById("mapa-entrada");
  entrada.addEventListener("input", () => verificarEscrita(false));
  entrada.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); verificarEscrita(true); }
    if (e.key === "Escape") { e.preventDefault(); sairDoJogo(); }
  });
  document.getElementById("mapa-desistir").onclick = () => {
    const j = mapa.jogo;
    if (j && !j.fim && confirm("Desistir e ver o que faltou?")) terminarJogo(false);
  };
  document.getElementById("mapa-afastar").onclick = () => irPara(rotaDe(nivelAcima(mapa.nivel)));
}

const rotaDe = n => ["mapa", n.cont, n.cc, n.sub].filter(Boolean).join("/");
const nivelAcima = n => n.sub ? { cont: n.cont, cc: n.cc } : n.cc ? { cont: n.cont } : {};
const tipoNivel = n => n.sub ? "sub" : n.cc ? "pais" : n.cont ? "cont" : "mundo";

// ---------- Mundo (SVG) ----------
function desenharMundo() {
  const G = MAPA_GEO;
  const porCont = {};
  for (const c of Object.keys(PAISES_MAPA)) (porCont[PAISES_MAPA[c][1]] = porCont[PAISES_MAPA[c][1]] || []).push(c);
  const titulo = c => `<title>${esc(PAISES_MAPA[c][0])}</title>`;
  const grupos = Object.keys(CONTINENTES_MAPA).map(k => `<g class="cont" data-cont="${k}">${porCont[k].map(c =>
    G.paises[c].d ? `<path class="pais" data-c="${c}" d="${G.paises[c].d}">${titulo(c)}</path>` : "").join("")}</g>`).join("");
  const pontos = Object.keys(PAISES_MAPA).filter(c => G.paises[c].a < 3).map(c =>
    `<circle class="pais ponto" data-c="${c}" data-cont="${PAISES_MAPA[c][1]}" cx="${G.paises[c].p[0]}" cy="${G.paises[c].p[1]}" r="1.5">${titulo(c)}</circle>`).join("");
  const rotulos = Object.keys(CONTINENTES_MAPA).map(k => {
    const [x, y] = CENTRO_CONT[k];
    return `<text x="${x}" y="${y}">${esc(NOME_CONT_JOGO[k])}</text>`;
  }).join("");
  const quadro = document.getElementById("mapa-quadro");
  document.getElementById("mapa-carregar").remove();
  quadro.insertAdjacentHTML("afterbegin", `
    <svg id="mapa-mundo" class="mapa-svg mapa-mundo" viewBox="0 0 ${G.largura} ${G.altura}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa do mundo">
      <path class="esfera" d="${G.esfera}"/>
      <g class="outros">${G.outros.map(d => `<path d="${d}"/>`).join("")}</g>
      <path class="pais antartida" data-cont="antartida" d="${G.antartida.d}"><title>Antártida</title></path>
      ${grupos}
      <g class="pontos">${pontos}</g>
      <g class="rotulos-cont" aria-hidden="true">${rotulos}</g>
      <g class="efeitos" aria-hidden="true"></g>
    </svg>`);
  const svg = mapa.mundo.svg = document.getElementById("mapa-mundo");
  mapa.mundo.vista = [0, 0, G.largura, G.altura];

  svg.addEventListener("click", e => {
    const el = e.target.closest(".pais");
    if (!el) return;
    const c = el.dataset.c, cont = c ? PAISES_MAPA[c][1] : el.dataset.cont;
    if (mapa.jogo) return legendaJogo(mapa.jogo.tipo === "continentes" ? cont : c || cont);
    if (cont === "antartida") return legendaMapa("Antártida");
    if (tipoNivel(mapa.nivel) === "mundo" || cont !== mapa.nivel.cont) return irPara(rotaDe({ cont }));
    if (temSub(c)) return irPara(rotaDe({ cont, cc: c }));
    legendaMapa(`${PAISES_MAPA[c][0]} (sem divisões no mapa)`);
  });
  svg.addEventListener("pointerover", e => {
    if (!comRato()) return;
    const el = e.target.closest(".pais");
    svg.querySelectorAll(".realce").forEach(x => x.classList.remove("realce"));
    if (!el) return legendaMapa("");
    const c = el.dataset.c, cont = c ? PAISES_MAPA[c][1] : el.dataset.cont;
    if (mapa.jogo) return legendaJogo(mapa.jogo.tipo === "continentes" ? cont : c || cont, true);
    if (tipoNivel(mapa.nivel) === "mundo" || cont !== mapa.nivel.cont) {
      svg.querySelectorAll(`.cont[data-cont="${cont}"], .ponto[data-cont="${cont}"], .antartida[data-cont="${cont}"]`).forEach(x => x.classList.add("realce"));
      legendaMapa(NOME_CONT_JOGO[cont]);
    } else {
      el.classList.add("realce");
      legendaMapa(PAISES_MAPA[c][0]);
    }
  });
  svg.addEventListener("pointerleave", () => { svg.querySelectorAll(".realce").forEach(x => x.classList.remove("realce")); legendaMapa(""); });
}

// ---------- País (SVG por cima do mundo) ----------
function desenharPais(cc, D) {
  document.getElementById("mapa-pais")?.remove();
  // Nos países com dois níveis, o desenho de cada região é a soma das suas divisões.
  if (D.n2) D.n1.forEach(u => { if (!u.d) u.d = D.n2.filter(x => x.pai === u.id).map(x => x.d).join(""); });
  const area = D.largura * D.altura;
  const titulo = u => `<title>${esc(u.n)}</title>`;
  const ponto = (u, nivel) => u.a < area * 3e-5 ? `<circle class="sub${nivel} ponto" data-u="${u.id}"${u.pai ? ` data-pai="${u.pai}"` : ""} cx="${u.p[0]}" cy="${u.p[1]}" r="2">${titulo(u)}</circle>` : "";
  const html = `
    <svg id="mapa-pais" class="mapa-svg mapa-pais${D.f1 ? " agrupado" : ""}" viewBox="0 0 ${D.largura} ${D.altura}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(PAISES_MAPA[cc][0])}">
      <g class="molduras">${D.molduras.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`).join("")}</g>
      <g class="n1">${D.n1.map(u => `<path class="sub1" data-u="${u.id}" d="${u.d}">${titulo(u)}</path>`).join("")}</g>
      ${D.n2 ? `<g class="n2">${D.n2.map(u => `<path class="sub2" data-u="${u.id}" data-pai="${u.pai}" d="${u.d}">${titulo(u)}</path>`).join("")}</g>` : ""}
      ${D.f1 ? `<path class="fronteiras" d="${D.f1}"/>` : ""}
      <g class="pontos">${D.n1.map(u => ponto(u, 1)).join("")}${(D.n2 || []).map(u => ponto(u, 2)).join("")}</g>
      <g class="efeitos" aria-hidden="true"></g>
    </svg>`;
  mapa.mundo.svg.insertAdjacentHTML("afterend", html);
  const svg = document.getElementById("mapa-pais");
  const camada = mapa.pais = { svg, cc, D, vista: [0, 0, D.largura, D.altura], anim: 0, nome: "pais",
    porId: Object.fromEntries([...D.n1, ...(D.n2 || [])].map(u => [u.id, u])) };
  ajustarPontos(camada);

  svg.addEventListener("click", e => {
    const el = e.target.closest("[data-u]");
    if (!el) return;
    const u = camada.porId[el.dataset.u];
    if (mapa.jogo) return legendaJogo(u.id);
    const n = mapa.nivel;
    if (el.classList.contains("sub1")) {
      if (D.n2 && n.sub !== u.id) return irPara(rotaDe({ ...n, sub: u.id }));
      return legendaMapa(u.n);
    }
    if (n.sub && u.pai !== n.sub) return irPara(rotaDe({ ...n, sub: u.pai }));
    if (!n.sub) return irPara(rotaDe({ ...n, sub: u.pai }));
    legendaMapa(u.n);
  });
  svg.addEventListener("pointerover", e => {
    if (!comRato()) return;
    const el = e.target.closest("[data-u]");
    svg.querySelectorAll(".realce").forEach(x => x.classList.remove("realce"));
    if (!el) return legendaMapa("");
    const u = camada.porId[el.dataset.u];
    if (mapa.jogo) return legendaJogo(u.id, true);
    // Fora do distrito aberto, realça o distrito inteiro.
    const n = mapa.nivel;
    const alvo = el.classList.contains("sub2") && (!n.sub || u.pai !== n.sub) ? svg.querySelector(`.sub1[data-u="${u.pai}"]`) : el;
    alvo.classList.add("realce");
    legendaMapa(camada.porId[alvo.dataset.u].n);
  });
  svg.addEventListener("pointerleave", () => { svg.querySelectorAll(".realce").forEach(x => x.classList.remove("realce")); legendaMapa(""); });
  return camada;
}

function legendaMapa(texto) {
  const el = document.getElementById("mapa-legenda");
  if (el) el.textContent = texto || "";
}
function legendaJogo(id, passagem) {
  const j = mapa.jogo;
  const alvo = j.alvos.find(a => a.id === id);
  if (!alvo) {
    // Fora do jogo: mostra o nome (não ajuda a responder).
    if (j.tipo === "n2" || j.tipo === "n1") return legendaMapa("");
    return legendaMapa(PAISES_MAPA[id]?.[0] || NOME_CONT_JOGO[id] || "");
  }
  if (j.fim || j.achados.includes(id)) return legendaMapa(alvo.nome);
  legendaMapa(passagem ? "" : "Ainda não escreveste este.");
}

// ---------- Vista e animação ----------
const pxPorUnidade = camada => {
  const r = camada.svg.getBoundingClientRect(), v = camada.vista;
  return Math.min(r.width / v[2], r.height / v[3]) || 1;
};
function ajustarPontos(camada) {
  if (!camada || !camada.svg) return;
  const k = pxPorUnidade(camada);
  const perto = camada.nome === "pais" || (mapa.nivel && mapa.nivel.cont);
  const raio = (perto ? 4 : 2.6) / k;
  camada.svg.querySelectorAll(".ponto").forEach(c => c.setAttribute("r", raio.toFixed(2)));
  camada.svg.style.setProperty("--letra", (12 / k).toFixed(2) + "px");
}
function aplicarVista(camada, v) {
  camada.vista = v;
  camada.svg.setAttribute("viewBox", v.map(n => n.toFixed(2)).join(" "));
  ajustarPontos(camada);
}
const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function animarVista(camada, destino, duracao = 1000) {
  cancelAnimationFrame(camada.anim);
  const ini = camada.vista.slice(), t0 = performance.now();
  if (movimentoReduzido() || !camada.svg.isConnected) { aplicarVista(camada, destino); return Promise.resolve(); }
  // Interpola a largura em escala logarítmica: a aproximação parece ter velocidade constante.
  const lw0 = Math.log(ini[2]), lw1 = Math.log(destino[2]);
  return new Promise(ok => {
    const passo = agora => {
      if (!mapa || !camada.svg.isConnected) return ok();
      const t = Math.min(1, (agora - t0) / duracao), e = suave(t);
      const w = Math.exp(lw0 + (lw1 - lw0) * e);
      const f = Math.abs(destino[2] - ini[2]) < 1e-6 ? e : (w - ini[2]) / (destino[2] - ini[2]);
      const cx = ini[0] + ini[2] / 2 + (destino[0] + destino[2] / 2 - ini[0] - ini[2] / 2) * f;
      const cy = ini[1] + ini[3] / 2 + (destino[1] + destino[3] / 2 - ini[1] - ini[3] / 2) * f;
      const h = ini[3] + (destino[3] - ini[3]) * f;
      aplicarVista(camada, [cx - w / 2, cy - h / 2, w, h]);
      if (t < 1) camada.anim = requestAnimationFrame(passo); else { aplicarVista(camada, destino); ok(); }
    };
    camada.anim = requestAnimationFrame(passo);
  });
}
const caixa = ([x0, y0, x1, y1], margem = .06, minimo = 0) => {
  const w = Math.max(x1 - x0, minimo), h = Math.max(y1 - y0, minimo), m = Math.max(w, h) * margem;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [cx - w / 2 - m, cy - h / 2 - m, w + 2 * m, h + 2 * m];
};
function vistaMundo(n) {
  const G = MAPA_GEO;
  if (n.cc) return caixa(G.paises[n.cc].m, .12, 6);
  if (n.cont) return caixa(G.continentes[n.cont], .04);
  return [0, 0, G.largura, G.altura];
}
const esperar = ms => new Promise(r => setTimeout(r, movimentoReduzido() ? 0 : ms));

// ---------- Mudar de nível (com as animações) ----------
async function mudarNivel(n, { instantaneo = false } = {}) {
  if (!mapa.mundo.svg) { mapa.pendente = n; return; }
  const passo = ++mapa.passo;
  const antes = mapa.nivel || {};
  if (mapa.jogo) sairDoJogo({ semDesenhar: true });
  mapa.nivel = n;
  const mundo = mapa.mundo, quadro = document.getElementById("mapa-quadro");
  const mudouPais = (antes.cc || "") !== (n.cc || "");
  legendaMapa("");
  marcarMundo();
  if (mudouPais && mapa.pais) {
    // Sair do país: o mapa do país desvanece e o mundo volta.
    const velho = mapa.pais;
    mapa.pais = null;
    quadro.classList.remove("em-pais");
    setTimeout(() => velho.svg.remove(), 500);
  }
  desenharCabeca();
  desenharAcoes();
  document.getElementById("mapa-baixo").innerHTML = "";
  if (!instantaneo && tipoNivel(antes) !== tipoNivel(n)) {
    main.querySelector("h1")?.focus({ preventScroll: true });
    const q = quadro.getBoundingClientRect();
    if (q.bottom < 80 || q.top > innerHeight * .6) document.getElementById("mapa-cabeca").scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
  }
  if (mudouPais && antes.cc && !instantaneo) await esperar(250);
  if (passo !== mapa.passo) return;

  if (!n.cc) {
    if (instantaneo) aplicarVista(mundo, vistaMundo(n)); else await animarVista(mundo, vistaMundo(n));
    return;
  }

  // Entrar num país: o mundo aproxima-se e o mapa detalhado do país aparece por cima.
  if (mudouPais) {
    const dados = carregarPais(n.cc);
    if (instantaneo) aplicarVista(mundo, vistaMundo(n)); else await animarVista(mundo, vistaMundo(n), 1100);
    let D;
    try { D = await dados; } catch (_) {
      if (passo === mapa.passo) legendaMapa("Não foi possível carregar este país. Verifica a ligação à internet.");
      return;
    }
    if (passo !== mapa.passo) return;
    const camada = desenharPais(n.cc, D);
    if (n.sub && !camada.porId[n.sub]) n.sub = "";
    marcarPais();
    if (n.sub) aplicarVista(camada, vistaSub(n.sub));
    void camada.svg.getBoundingClientRect();
    quadro.classList.add("em-pais");
    desenharCabeca();
    desenharAcoes();
    return;
  }
  if (!mapa.pais) return;
  marcarPais();
  const destino = n.sub ? vistaSub(n.sub) : [0, 0, mapa.pais.D.largura, mapa.pais.D.altura];
  if (instantaneo) aplicarVista(mapa.pais, destino); else await animarVista(mapa.pais, destino, 900);
}
function vistaSub(id) {
  const u = mapa.pais.porId[id];
  return u ? caixa(u.b, .08, 10) : [0, 0, mapa.pais.D.largura, mapa.pais.D.altura];
}

// Classes que dizem o que se vê em cada nível.
function marcarMundo() {
  const svg = mapa.mundo.svg, n = mapa.nivel, t = tipoNivel(n), j = mapa.jogo;
  svg.classList.toggle("no-mundo", t === "mundo");
  svg.classList.toggle("no-cont", t !== "mundo");
  svg.classList.toggle("a-jogar", !!j);
  svg.classList.toggle("jogo-continentes", !!j && j.tipo === "continentes");
  svg.querySelectorAll(".cont").forEach(g => g.classList.toggle("fora", t !== "mundo" && g.dataset.cont !== n.cont));
  svg.querySelectorAll(".ponto").forEach(c => c.classList.toggle("fora", t !== "mundo" && c.dataset.cont !== n.cont));
  svg.querySelector(".antartida").classList.toggle("fora", t !== "mundo");
  svg.querySelector(".efeitos").innerHTML = "";
  svg.querySelectorAll(".achado, .falta, .acendeu, .realce").forEach(x => x.classList.remove("achado", "falta", "acendeu", "realce"));
  svg.classList.remove("festa");
  ajustarPontos(mapa.mundo);
}
function marcarPais() {
  const c = mapa.pais;
  if (!c) return;
  const n = mapa.nivel, svg = c.svg, j = mapa.jogo;
  svg.classList.toggle("no-sub", !!n.sub);
  svg.classList.toggle("todos-n2", !!(j && j.chave.endsWith("+")));
  svg.classList.toggle("a-jogar", !!j);
  svg.querySelectorAll(".sub1").forEach(p => {
    p.classList.toggle("atual", p.dataset.u === n.sub);
    p.classList.toggle("fora", !!n.sub && p.dataset.u !== n.sub);
  });
  svg.querySelectorAll(".sub2").forEach(p => p.classList.toggle("dentro", !!n.sub && p.dataset.pai === n.sub));
  svg.querySelector(".efeitos").innerHTML = "";
  svg.querySelectorAll(".achado, .falta, .acendeu, .realce").forEach(x => x.classList.remove("achado", "falta", "acendeu", "realce"));
  svg.classList.remove("festa");
  ajustarPontos(c);
}

// ---------- Cabeça e opções de jogo ----------
function nomeNivel(n) {
  if (n.sub) return mapa.pais?.porId[n.sub]?.n || "";
  if (n.cc) return PAISES_MAPA[n.cc][0];
  if (n.cont) return CONTINENTES_MAPA[n.cont];
  return "Mapa do mundo";
}
function desenharCabeca() {
  const n = mapa.nivel, t = tipoNivel(n);
  const migas = [["Início", "#/"], ["Mapa do mundo", t === "mundo" ? null : "#/mapa"]];
  if (n.cont) migas.push([CONTINENTES_MAPA[n.cont], t === "cont" ? null : "#/" + rotaDe({ cont: n.cont })]);
  if (n.cc) migas.push([PAISES_MAPA[n.cc][0], t === "pais" ? null : "#/" + rotaDe({ cont: n.cont, cc: n.cc })]);
  if (n.sub) migas.push([nomeNivel(n) || "…"]);
  const S = n.cc && SUBDIVISOES[n.cc];
  const dica = {
    mundo: "Escolhe um jogo, ou toca num continente para te aproximares.",
    cont: "Escolhe o jogo, ou toca num país para te aproximares e jogares as regiões dele.",
    pais: S && S[2] ? "Escolhe o jogo, ou toca numa região para te aproximares." : "Escolhe o jogo.",
    sub: "Escolhe o jogo, ou toca noutra região ao lado.",
  }[t];
  document.getElementById("mapa-cabeca").innerHTML = `
    ${migalhas(migas.map(([a, b]) => b === null ? [a] : [a, b]))}
    <h1 class="titulo">${esc(nomeNivel(n) || "…")}</h1>
    <p class="sub" id="mapa-instrucao">${dica}</p>`;
  document.title = `${t === "mundo" ? "Mapa do mundo" : nomeNivel(n) + " | Mapa do mundo"} | ${MARCA}`;
  const afastar = document.getElementById("mapa-afastar");
  afastar.hidden = t === "mundo";
  const acima = nivelAcima(n), nomeAcima = tipoNivel(acima) === "mundo" ? "Mundo" : nomeNivel(acima);
  afastar.querySelector("span").textContent = nomeAcima;
  afastar.setAttribute("aria-label", `Afastar para ${tipoNivel(acima) === "mundo" ? "o mundo" : nomeAcima}`);
}

function opcoesDoNivel(n) {
  const t = tipoNivel(n), ops = [];
  if (t === "mundo") {
    ops.push({ chave: "continentes", titulo: "Jogar continentes", info: "7 continentes" });
    ops.push({ chave: "mundo", titulo: "Jogar países", info: "197 países do mundo" });
  } else if (t === "cont") {
    ops.push({ chave: n.cont, titulo: `Jogar países ${deNome(CONTINENTES_MAPA[n.cont])}`, info: plural(paisesDe(n.cont).length, "país", "países") });
  } else {
    const S = SUBDIVISOES[n.cc], D = mapa.pais?.D;
    if (!S || !D) return ops;
    const nome = PAISES_MAPA[n.cc][0];
    if (t === "pais") {
      ops.push({ chave: n.cc, titulo: `Jogar ${S[0]} ${deNome(nome)}`, info: `${fmt(S[1])} no total` });
      if (S[2]) ops.push({ chave: n.cc + "+", titulo: `Jogar todos os ${S[2]} ${deNome(nome)}`, info: `${fmt(S[3])} no total` });
    } else if (S[2]) {
      const u = mapa.pais.porId[n.sub];
      if (u) ops.push({ chave: `${n.cc}/${n.sub}`, titulo: `Jogar ${S[2]} ${deNome(u.n)}`, info: `${fmt(D.n2.filter(x => x.pai === n.sub).length)} ${S[2]}, ${nome}` });
    }
  }
  return ops;
}

function recordeDe(chave) { return (estado.mapa || {})[chave] || null; }

function desenharAcoes() {
  const el = document.getElementById("mapa-acoes");
  if (!el) return;
  if (mapa.jogo) { el.hidden = true; return; }
  el.hidden = false;
  const n = mapa.nivel;
  const carregando = n.cc && !mapa.pais;
  const ops = carregando ? [] : opcoesDoNivel(n);
  el.innerHTML = carregando ? `<p class="sub mapa-a-carregar">A carregar ${esc(PAISES_MAPA[n.cc][0])}…</p>` : ops.map((o, i) => {
    const r = recordeDe(o.chave), j = jogosMapa[o.chave];
    const emCurso = j && !j.fim && j.achados.length;
    const linha = emCurso ? `Em curso: ${fmt(j.achados.length)} de ${fmt(j.alvos.length)}`
      : r ? `Recorde: ${fmt(r.melhor)}${r.total ? ` de ${fmt(r.total)}` : ""}${r.tempo ? ` · tudo em ${fmtRelogio(r.tempo)}` : ""}` : o.info;
    return `<button class="mapa-opcao${i === 0 ? " principal" : ""}" type="button" data-chave="${esc(o.chave)}">
      ${icone("play")}<span><b>${esc(emCurso ? o.titulo.replace(/^Jogar/, "Continuar") : o.titulo)}</b><small>${esc(linha)}</small></span></button>`;
  }).join("");
  el.querySelectorAll(".mapa-opcao").forEach(b => b.onclick = () => iniciarJogo(b.dataset.chave));
}

// ---------- Jogos ----------
// Cada jogo: lista de alvos { id, nome, normas[], p (ponto onde aparece o nome) }.
function alvosDoJogo(chave) {
  if (chave === "continentes") return Object.keys(CONTINENTES_JOGO).map(k => ({
    id: k, nome: NOME_CONT_JOGO[k], normas: CONTINENTES_JOGO[k].map(normPais),
    p: k === "antartida" ? MAPA_GEO.antartida.p : CENTRO_CONT[k],
  }));
  if (chave === "mundo" || CONTINENTES_MAPA[chave]) return paisesDe(chave).map(c => ({
    id: c, nome: PAISES_MAPA[c][0], normas: [PAISES_MAPA[c][0], ...PAISES_MAPA[c].slice(2)].map(normPais), p: MAPA_GEO.paises[c].p,
  }));
  const D = mapa.pais.D;
  const lista = chave.endsWith("+") ? D.n2 : chave.includes("/") ? D.n2.filter(u => u.pai === chave.split("/")[1]) : D.n1;
  // Nomes repetidos (ex.: as duas Lagoas) mostram a região entre parênteses.
  const conta = {};
  lista.forEach(u => conta[u.n] = (conta[u.n] || 0) + 1);
  return lista.map(u => {
    const normas = [...new Set([u.n, ...(u.alt || [])].map(normPais).filter(Boolean))];
    // Um nome alternativo que é o início do principal (ex.: "Minas") deixaria texto a meio na caixa.
    const uteis = normas.filter(nm => !normas.some(o => o !== nm && o.startsWith(nm)));
    return { id: u.id, nome: conta[u.n] > 1 && u.pai ? `${u.n} (${D.n1.find(x => x.id === u.pai).n})` : u.n, normas: uteis, p: u.p };
  });
}
const tipoJogo = chave => chave === "continentes" ? "continentes" : (chave === "mundo" || CONTINENTES_MAPA[chave]) ? "paises"
  : (chave.endsWith("+") || chave.includes("/")) ? "n2" : "n1";

const XP_POR_NOME = 2;
// Identifica o nome em todos os jogos: Portugal em "Europa" e em "Mundo" é o mesmo; os concelhos
// de "Aveiro" e de "todos os concelhos" também.
const chaveXpNome = (j, id) => ({ continentes: `c:${id}`, paises: `p:${id}` }[j.tipo] || `${j.cc}:${j.tipo}:${id}`);

function iniciarJogo(chave) {
  let j = jogosMapa[chave];
  if (!j || j.fim) {
    const alvos = alvosDoJogo(chave);
    const indice = new Map();
    alvos.forEach(a => a.normas.forEach(nm => { if (!indice.has(nm)) indice.set(nm, []); if (!indice.get(nm).includes(a.id)) indice.get(nm).push(a.id); }));
    j = jogosMapa[chave] = { chave, tipo: tipoJogo(chave), cc: mapa.pais?.cc || "", alvos, indice, achados: [], decorrido: 0, desde: null, fim: null };
    j.novo = true;
  }
  abrirUso("mapa", { nova: !!j.novo });
  j.novo = false;
  mapa.jogo = j;
  marcarMundo();
  marcarPais();
  pintarJogo();
  desenharAcoes();
  const caixaJogo = document.getElementById("mapa-jogo");
  caixaJogo.hidden = false;
  caixaJogo.classList.remove("terminado");
  const entrada = document.getElementById("mapa-entrada");
  entrada.disabled = false;
  entrada.value = "";
  entrada.placeholder = { continentes: "Escreve um continente…", paises: "Escreve um país…" }[j.tipo] || "Escreve um nome…";
  document.getElementById("mapa-desistir").disabled = false;
  document.getElementById("mapa-instrucao").textContent = instrucaoJogo(j);
  dicaMapa("");
  desenharBaixo();
  j.desde = Date.now();
  clearInterval(mapa.timer);
  mapa.timer = setInterval(atualizarRelogio, 500);
  atualizarRelogio();
  entrada.focus({ preventScroll: true });
  const r = caixaJogo.getBoundingClientRect();
  if (r.top < 60 || r.bottom > innerHeight) caixaJogo.scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
}
function instrucaoJogo(j) {
  const S = mapa.nivel.cc && SUBDIVISOES[mapa.nivel.cc];
  const o = { continentes: "os 7 continentes", paises: `os ${fmt(j.alvos.length)} países${j.chave === "mundo" ? " do mundo" : ""}`,
    n1: S ? `os ${fmt(j.alvos.length)} ${S[0]}` : "todos", n2: S ? `os ${fmt(j.alvos.length)} ${S[2]}` : "todos" }[j.tipo];
  return `Escreve ${o}. Não precisas de acentos nem de maiúsculas.`;
}

function sairDoJogo({ semDesenhar = false } = {}) {
  if (!mapa.jogo) return;
  pausarJogo();
  mapa.jogo = null;
  document.getElementById("mapa-jogo").hidden = true;
  dicaMapa("");
  if (semDesenhar) return;
  marcarMundo();
  marcarPais();
  desenharCabeca();
  desenharAcoes();
  document.getElementById("mapa-baixo").innerHTML = "";
}

const elementosDe = (j, id) => {
  if (j.tipo === "continentes") return id === "antartida" ? [mapa.mundo.svg.querySelector(".antartida")]
    : [...mapa.mundo.svg.querySelectorAll(`.cont[data-cont="${id}"] .pais, .ponto[data-cont="${id}"]`)];
  if (j.tipo === "paises") return [...mapa.mundo.svg.querySelectorAll(`.pais[data-c="${id}"]`)];
  return mapa.pais ? [...mapa.pais.svg.querySelectorAll(`[data-u="${id}"]`)] : [];
};
const camadaDe = j => j.tipo === "continentes" || j.tipo === "paises" ? mapa.mundo : mapa.pais;

function pintarJogo() {
  const j = mapa.jogo;
  if (!j) return;
  const achados = new Set(j.achados);
  for (const a of j.alvos) elementosDe(j, a.id).forEach(el => {
    el.classList.toggle("achado", achados.has(a.id));
    el.classList.remove("acendeu");
    el.classList.toggle("falta", !!j.fim && !achados.has(a.id));
  });
}

function desenharBaixo() {
  const j = mapa.jogo, baixo = document.getElementById("mapa-baixo");
  if (!j) { baixo.innerHTML = ""; return; }
  const ordem = (a, b) => a.nome.localeCompare(b.nome, "pt");
  const achados = j.alvos.filter(a => j.achados.includes(a.id)).sort(ordem);
  const faltam = j.alvos.filter(a => !j.achados.includes(a.id)).sort(ordem);
  let fimHtml = "";
  if (j.fim) {
    const r = recordeDe(j.chave), completo = !faltam.length;
    fimHtml = `<div class="mapa-fim${completo ? " completo" : ""}" id="mapa-fim">
      <h2>${completo ? "Escreveste todos!" : `Encontraste ${fmt(achados.length)} de ${fmt(j.alvos.length)}`}</h2>
      <p class="sub">${completo ? `${fmt(j.alvos.length)} em ${fmtRelogio(j.fim.tempo)}.` : `Em ${fmtRelogio(j.fim.tempo)}.`}${j.fim.recorde ? " É o teu novo recorde." : r ? ` Recorde: ${fmt(r.melhor)}${r.tempo ? `, tudo em ${fmtRelogio(r.tempo)}` : ""}.` : ""}${j.fim.xp ? ` Ganhaste ${fmt(j.fim.xp)} XP.` : ""}${j.repetidos
        ? ` ${j.repetidos === 1 ? "1 nome já tinha" : `${fmt(j.repetidos)} nomes já tinham`} dado XP esta semana; voltam a dar na segunda-feira.` : ""}</p>
      <div class="botoes">
        <button class="btn principal" type="button" id="mapa-outra">${icone("refresh")}Jogar outra vez</button>
        <button class="btn" type="button" id="mapa-explorar">${icone("map")}Voltar a explorar o mapa</button>
      </div>
    </div>`;
  }
  const chip = a => `<li data-id="${esc(a.id)}">${esc(a.nome)}</li>`;
  baixo.innerHTML = `${fimHtml}
    ${j.fim && faltam.length ? `<section class="secao mapa-lista-secao"><h2>Faltaram</h2><ul class="mapa-lista faltou">${faltam.map(chip).join("")}</ul></section>` : ""}
    <section class="secao mapa-lista-secao" aria-labelledby="h-achados">
      <h2 id="h-achados">Já escreveste</h2>
      ${achados.length ? "" : `<p class="sub" id="mapa-vazio">Ainda nenhum. Começa pelo mais fácil.</p>`}
      <ul class="mapa-lista" id="mapa-achados">${achados.map(chip).join("")}</ul>
    </section>
    ${j.fim ? "" : `<p class="mapa-sair"><button class="botao-texto" type="button" id="mapa-sair">Sair do jogo e explorar o mapa</button></p>`}`;
  const outra = document.getElementById("mapa-outra");
  if (outra) outra.onclick = () => { delete jogosMapa[j.chave]; iniciarJogo(j.chave); };
  const explorar = document.getElementById("mapa-explorar");
  if (explorar) explorar.onclick = () => sairDoJogo();
  const sair = document.getElementById("mapa-sair");
  if (sair) sair.onclick = () => sairDoJogo();
  baixo.querySelectorAll(".mapa-lista li").forEach(ligarChip);
  atualizarConta();
  atualizarRelogio();
}
function ligarChip(li) {
  li.addEventListener("pointerenter", () => mapa.jogo && elementosDe(mapa.jogo, li.dataset.id).forEach(p => p.classList.add("apontado")));
  li.addEventListener("pointerleave", () => document.querySelectorAll(".apontado").forEach(p => p.classList.remove("apontado")));
}

function atualizarConta() {
  const j = mapa && mapa.jogo, el = document.getElementById("mapa-conta");
  if (!j || !el) return;
  el.innerHTML = `<b>${fmt(j.achados.length)}</b> / ${fmt(j.alvos.length)}`;
}
function atualizarRelogio() {
  const j = mapa && mapa.jogo, el = document.querySelector("#mapa-relogio span");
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

// Se o nome escrito não é deste jogo, diz onde fica (ou null).
function foraDoJogo(j, v) {
  if (j.tipo === "continentes") return v === "america" ? "Qual delas? América do Norte ou América do Sul." : null;
  if (j.tipo === "paises") {
    const c = INDICE_PAISES.get(v);
    return c && PAISES_MAPA[c][1] !== j.chave ? `${PAISES_MAPA[c][0]} fica ${emNome(CONTINENTES_MAPA[PAISES_MAPA[c][1]])}.` : null;
  }
  if (j.tipo === "n2" && mapa.pais?.D.n2) {
    const u = mapa.pais.D.n2.find(x => [x.n, ...(x.alt || [])].some(nm => normPais(nm) === v));
    if (u) {
      const sub = mapa.nivel.sub && mapa.pais.porId[mapa.nivel.sub];
      return sub ? `${u.n} não é ${deNome(sub.n)}: fica ${emNome(mapa.pais.porId[u.pai].n)}.` : null;
    }
  }
  return null;
}

function verificarEscrita(enter) {
  clearTimeout(mapa.espera);
  const j = mapa.jogo;
  const entrada = document.getElementById("mapa-entrada");
  if (!j || j.fim || !entrada) return;
  const v = normPais(entrada.value);
  if (!v) { dicaMapa(""); return; }
  const ids = j.indice.get(v) || [];
  const livre = ids.find(id => !j.achados.includes(id));
  const pendentes = j.alvos.filter(a => !j.achados.includes(a.id));
  // Pode estar a meio de outro nome (ex.: "Guiné" → "Guiné-Bissau", "Níger" → "Nigéria").
  const aMeio = pendentes.some(a => a.id !== livre && a.normas.some(nm => nm !== v && nm.startsWith(v)));
  if (livre) {
    if (!aMeio || enter) return acertar(livre);
    mapa.espera = setTimeout(() => acertar(livre), 900);
    return;
  }
  const avisar = () => {
    if (ids.length) { dicaMapa(`Já escreveste ${j.alvos.find(a => a.id === ids[0]).nome}.`); entrada.value = ""; return; }
    const fora = foraDoJogo(j, v);
    if (fora) { dicaMapa(fora); entrada.value = ""; }
    else if (enter) { dicaMapa("Não está na lista. Verifica a ortografia.", "erro"); abanar(entrada); }
  };
  if (enter) return avisar();
  if (!aMeio && (ids.length || foraDoJogo(j, v))) mapa.espera = setTimeout(avisar, 700);
}

function abanar(el) {
  el.classList.remove("abanar");
  void el.offsetWidth;
  el.classList.add("abanar");
}

function acertar(id) {
  clearTimeout(mapa.espera);
  const j = mapa.jogo;
  if (!j || j.fim || j.achados.includes(id)) return;
  j.achados.push(id);
  anotarUso({ r: 1, c: 1 });
  // Cada nome certo dá XP logo, para não se perder se a pessoa sair a meio do jogo,
  // mas só uma vez por semana (também conta se o nome já saiu noutro jogo, ex.: Europa e Mundo).
  const chaveXp = chaveXpNome(j, id);
  if (xpMapaLivre(chaveXp)) {
    gastarXpMapa(chaveXp);
    ganharXP(XP_POR_NOME, 1);
    j.xp = (j.xp || 0) + XP_POR_NOME;
  } else j.repetidos = (j.repetidos || 0) + 1;
  guardar();
  atualizarTopo();
  const alvo = j.alvos.find(a => a.id === id);
  document.getElementById("mapa-entrada").value = "";
  dicaMapa("");
  anunciar(`${alvo.nome}. ${j.achados.length} de ${j.alvos.length}.`);

  elementosDe(j, id).forEach(el => el.classList.add("achado", "acendeu"));
  const camada = camadaDe(j), k = pxPorUnidade(camada);
  const efeitos = camada.svg.querySelector(".efeitos");
  const onda = document.createElementNS(ns, "circle");
  onda.setAttribute("class", "onda");
  onda.setAttribute("cx", alvo.p[0]); onda.setAttribute("cy", alvo.p[1]); onda.setAttribute("r", (22 / k).toFixed(2));
  const rot = document.createElementNS(ns, "text");
  rot.setAttribute("class", "rotulo-voa");
  rot.setAttribute("x", alvo.p[0]); rot.setAttribute("y", alvo.p[1]);
  rot.style.setProperty("--sobe", (-18 / k).toFixed(2) + "px");
  rot.textContent = alvo.nome;
  efeitos.append(onda, rot);
  setTimeout(() => { onda.remove(); rot.remove(); }, 1700);

  atualizarConta();
  const conta = document.getElementById("mapa-conta");
  conta.classList.remove("subiu"); void conta.offsetWidth; conta.classList.add("subiu");
  document.getElementById("mapa-vazio")?.remove();
  const lista = document.getElementById("mapa-achados");
  if (lista) {
    const li = document.createElement("li");
    li.dataset.id = id;
    li.className = "novo";
    li.textContent = alvo.nome;
    lista.insertBefore(li, [...lista.children].find(x => x.textContent.localeCompare(alvo.nome, "pt") > 0) || null);
    ligarChip(li);
  }
  if (j.achados.length === j.alvos.length) terminarJogo(true);
}

function terminarJogo(completo) {
  const j = mapa.jogo;
  pausarJogo();
  const tempo = j.decorrido, n = j.achados.length;
  estado.mapa = estado.mapa || {};
  const r = estado.mapa[j.chave] || { melhor: 0, tempo: null };
  const melhorTempo = completo && (!r.tempo || tempo < r.tempo);
  const recorde = n > 0 && (n > r.melhor || melhorTempo);
  r.melhor = Math.max(r.melhor, n);
  r.total = j.alvos.length;
  if (melhorTempo) r.tempo = tempo;
  estado.mapa[j.chave] = r;
  // Bónus por escrever todos: também só uma vez por semana em cada jogo.
  const chaveBonus = `bonus:${j.cc || ""}:${j.chave}`;
  const bonus = completo && xpMapaLivre(chaveBonus) ? Math.min(50, 10 + j.alvos.length) : 0;
  if (bonus) { gastarXpMapa(chaveBonus); ganharXP(bonus); linhaUso("mapa").xp += bonus; }
  j.fim = { tempo, recorde, xp: (j.xp || 0) + bonus };
  verificarConquistas();
  guardar();
  atualizarTopo();
  pintarJogo();
  document.getElementById("mapa-jogo").classList.add("terminado");
  document.getElementById("mapa-entrada").disabled = true;
  document.getElementById("mapa-desistir").disabled = true;
  desenharBaixo();
  if (completo) {
    const camada = camadaDe(j), v = camada.vista;
    j.alvos.forEach(a => elementosDe(j, a.id).forEach(el =>
      el.style.setProperty("--atraso", Math.round(Math.max(0, Math.min(1, (a.p[0] - v[0]) / v[2])) * 700) + "ms")));
    camada.svg.classList.add("festa");
    anunciar(`Escreveste todos em ${fmtRelogio(tempo)}.`);
  } else anunciar(`Encontraste ${n} de ${j.alvos.length}. O que faltou está a vermelho no mapa.`);
  document.getElementById("mapa-fim")?.scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "nearest" });
}

// Junta os recordes do mapa (navegador + nuvem): o maior número e o menor tempo.
function juntarMapa(a = {}, b = {}) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const u = r[k];
    if (!u) { r[k] = v; continue; }
    const tempos = [u.tempo, v.tempo].filter(Boolean);
    r[k] = { melhor: Math.max(u.melhor || 0, v.melhor || 0), total: u.total || v.total, tempo: tempos.length ? Math.min(...tempos) : null };
  }
  return r;
}
