// =====================================================================
//  MESTRE DA CULTURA GERAL — lógica da app
//  Repetição espaçada (sistema de Leitner): cada pergunta tem uma "caixa".
//  Acertas e sobe de caixa, voltando mais tarde. Erras e volta à caixa 0.
// =====================================================================

const BANCO = construirBanco();
const BANCO_POR_ID = new Map(BANCO.map(p => [p.id, p]));
const INTERVALOS_DIAS = [0, 1, 3, 7, 16, 35, 90]; // por caixa
const CAIXA_DOMINADA = 3;
const DIA = 86400000;
const CHAVE = "mestre-cg-v1";
const MARCA = "Mestre da Cultura Geral";

const ICONE_CAT = {
  geografia: "globe", historia: "landmark", ciencias: "flask", corpo: "heart-pulse", animais: "paw",
  pessoas: "users", arte: "palette", entretenimento: "clapper", desporto: "volleyball", psicologia: "brain",
  psiquiatria: "stethoscope", portugal: "flag", mitologia: "zap", linguas: "languages", economia: "coins",
};
const iconeCat = cat => icone(ICONE_CAT[cat] || "book");
const nomeCat = cat => CATEGORIAS[cat]?.nome || "";

let estado = carregar();
const main = document.getElementById("conteudo");

// ---------- Persistência ----------
function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE));
    if (s && s.prog) {
      // Progresso de antes de se contarem os nomes do mapa: parte dos recordes de cada jogo.
      if (s.mapaNomes == null && s.mapa) s.mapaNomes = Object.values(s.mapa).reduce((t, r) => t + (r?.melhor | 0), 0);
      return s;
    }
  } catch (_) {}
  return { prog: {}, xp: 0, streak: 0, ultimoDia: null };
}
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) {}
  agendarSync();
}

// ---------- Utilitários ----------
const baralhar = arr => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = n => Number(n || 0).toLocaleString("pt-PT");
// Dia pela hora local de quem joga (não UTC): no verão, jogar à meia-noite e meia já conta para o dia novo.
const dataLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hoje = () => dataLocal(new Date());
const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dataLocal(d); };
const nivelDe = xp => Math.floor(Math.sqrt(xp / 50)) + 1;
const fmtTempo = ms => (ms / 1000).toFixed(1).replace(".", ",") + " s";
const plural = (n, um, varios) => `${fmt(n)} ${n === 1 ? um : varios}`;
// "A, B e C"
const listaPt = xs => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " e " + xs[xs.length - 1];

function titulo(nivel) {
  const t = ["Curioso", "Aprendiz", "Estudante", "Conhecedor", "Erudito", "Sábio", "Enciclopédia Viva", "Mestre da Cultura Geral"];
  return t[Math.min(Math.floor((nivel - 1) / 2), t.length - 1)];
}

function anunciar(texto) {
  const el = document.getElementById("anuncio");
  if (!el) return;
  el.textContent = "";
  setTimeout(() => { el.textContent = texto; }, 50);
}

// ---------- Desenhar ecrãs ----------
let silencioso = true;     // no primeiro desenho não se mexe no foco
let ecraDeRota = true;     // false durante quiz, lição, cartões e resultados
let navId = 0;             // muda a cada navegação (para ignorar respostas antigas da rede)

function render(html, { titulo: t = "", sessao: emSessao = false, foco = false, largo = false } = {}) {
  main.innerHTML = html;
  main.classList.toggle("largo", largo);
  main.style.paddingBottom = "";
  document.body.classList.toggle("modo-foco", foco);
  ecraDeRota = !emSessao;
  document.title = t ? `${t} | ${MARCA}` : MARCA;
  window.scrollTo(0, 0);
  const h1 = main.querySelector("h1");
  if (h1) {
    h1.setAttribute("tabindex", "-1");
    if (!silencioso) h1.focus({ preventScroll: true });
  }
}

const migalhas = itens => `<nav class="migalhas" aria-label="Estás aqui">${itens.map(([texto, href], i) =>
  (i ? `<span aria-hidden="true">/</span>` : "") +
  (href ? `<a href="${href}">${esc(texto)}</a>` : `<span aria-current="page">${esc(texto)}</span>`)).join("")}</nav>`;

const barra = (pct, classe = "barra") => `<div class="${classe}" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;

// ---------- Conta e sincronização com a nuvem (Cloudflare D1) ----------
const CHAVE_CONTA = "mestre-cg-conta";
let conta = (() => { try { return JSON.parse(localStorage.getItem(CHAVE_CONTA)) || null; } catch (_) { return null; } })();
let syncTimer = null;
let semCodigo = false; // conta antiga sem código de recuperação

function guardarConta() {
  try { conta ? localStorage.setItem(CHAVE_CONTA, JSON.stringify(conta)) : localStorage.removeItem(CHAVE_CONTA); } catch (_) {}
  atualizarBotaoConta();
}

async function api(caminho, opcoes = {}) {
  const headers = { "content-type": "application/json" };
  if (conta?.token) headers.authorization = "Bearer " + conta.token;
  let res;
  try {
    res = await fetch("/api/" + caminho, { ...opcoes, headers, body: opcoes.body ? JSON.stringify(opcoes.body) : undefined });
  } catch (_) {
    const e = new Error("Sem ligação à internet. Tenta outra vez daqui a pouco.");
    e.status = 0;
    throw e;
  }
  let dados = {};
  try { dados = await res.json(); } catch (_) {}
  if (!res.ok) {
    const e = new Error(dados.erro || "O servidor não respondeu como esperado. Tenta outra vez daqui a pouco.");
    e.status = res.status;
    throw e;
  }
  return dados;
}

function infoSync(texto) {
  const el = document.getElementById("sync-info");
  if (el) el.textContent = texto;
}

// Enquanto se joga, o progresso vai para a nuvem no máximo uma vez a cada 2 minutos: cada gravação gasta
// da quota diária do Cloudflare (pedidos e linhas escritas na D1). Neste navegador fica guardado logo.
// Antes dos 2 minutos também se envia ao sair da página, ao abrir o ranking e ao terminar a sessão.
const SYNC_INTERVALO = 2 * 60 * 1000;
function agendarSync() {
  if (!conta) return;
  infoSync("Guardado neste navegador. Vai para a nuvem dentro de momentos.");
  if (syncTimer) return; // já há uma gravação marcada: as respostas novas vão nela
  syncTimer = setTimeout(enviarProgresso, SYNC_INTERVALO);
}

async function enviarProgresso() {
  if (!conta) return;
  syncTimer = null;
  try {
    estado.areas = resumoAreas();
    await api("progress", { method: "PUT", body: { estado } });
    infoSync(`Progresso guardado na nuvem, na conta ${conta.nome}.`);
  } catch (e) {
    if (e.status === 401) {
      conta = null; guardarConta();
      infoSync("A sessão expirou. Entra outra vez para guardar o progresso na nuvem.");
    } else infoSync("Sem ligação. O progresso fica guardado neste navegador e é enviado mais tarde.");
  }
}

// Junta dois progressos (ex.: o do navegador e o da nuvem) sem perder nada.
function juntar(a, b) {
  a = a && a.prog ? a : { prog: {}, xp: 0, streak: 0, ultimoDia: null };
  b = b && b.prog ? b : { prog: {}, xp: 0, streak: 0, ultimoDia: null };
  const prog = { ...a.prog };
  for (const [id, rb] of Object.entries(b.prog)) {
    const ra = prog[id];
    const n = r => (r.certas || 0) + (r.erradas || 0);
    if (!ra || n(rb) > n(ra) || (n(rb) === n(ra) && (rb.proxima || 0) > (ra.proxima || 0))) prog[id] = rb;
  }
  const recente = (a.ultimoDia || "") >= (b.ultimoDia || "") ? a : b;
  return { prog, xp: Math.max(a.xp || 0, b.xp || 0), streak: recente.streak || 0, ultimoDia: recente.ultimoDia || null,
           licoes: { ...(a.licoes || {}), ...(b.licoes || {}) },
           melhor: Math.max(a.melhor || 0, b.melhor || 0, a.streak || 0, b.streak || 0),
           dias: juntarDias(a.dias, b.dias),
           marcos: juntarMarcos(a.marcos, b.marcos),
           conquistas: juntarConquistas(a.conquistas, b.conquistas),
           mapa: juntarMapa(a.mapa, b.mapa),
           mapaNomes: Math.max(a.mapaNomes || 0, b.mapaNomes || 0),
           mapaXp: juntarMapaXp(a.mapaXp, b.mapaXp),
           uso: juntarUso(a.uso, b.uso),
           recordes: juntarRecordes(a.recordes, b.recordes),
           diario: (a.diario?.dia || "") >= (b.diario?.dia || "") ? a.diario : b.diario,
           jogosDia: juntarJogosDia(a.jogosDia, b.jogosDia) };
}
function juntarDias(a = {}, b = {}) {
  const r = { ...a };
  for (const [d, v] of Object.entries(b)) {
    const u = r[d];
    r[d] = u ? { r: Math.max(u.r, v.r), c: Math.max(u.c, v.c), xp: Math.max(u.xp, v.xp) } : v;
  }
  return r;
}

// Volta a desenhar o ecrã atual sem mexer no foco (só ecrãs que mostram progresso).
function redesenharSeLivre() {
  if (sessao || !ecraDeRota) return;
  if (!["", "area", "licoes", "ler"].includes(partesRota()[0])) return;
  silencioso = true;
  rota();
  silencioso = false;
}

async function carregarDaNuvem() {
  if (!conta) return;
  try {
    const { estado: remoto } = await api("progress");
    api("conta").then(i => { semCodigo = !i.tem_codigo; if (semCodigo) redesenharSeLivre(); }).catch(() => {});
    estado = juntar(estado, remoto);
    verificarConquistas({ silencioso: true });
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) {}
    await enviarProgresso();
    atualizarTopo();
    redesenharSeLivre();
  } catch (e) {
    if (e.status === 401) { conta = null; guardarConta(); }
    infoSync("Não foi possível ligar à nuvem agora. O progresso fica guardado neste navegador.");
  }
}

// ---------- Topo ----------
function atualizarBotaoConta() {
  const a = document.getElementById("nav-conta");
  if (a) {
    a.innerHTML = `${icone("user")}<span class="rotulo" translate="no">${conta ? esc(conta.nome) : "Entrar"}</span>`;
    if (conta) a.setAttribute("aria-label", `A tua conta, ${conta.nome}`); else a.removeAttribute("aria-label");
  }
  if (!conta) infoSync("O progresso fica guardado só neste navegador. Cria uma conta para o guardar na nuvem e entrar no ranking.");
}

function atualizarTopo() {
  const ativo = estado.ultimoDia === hoje() || estado.ultimoDia === ontem();
  const streak = ativo ? estado.streak : 0;
  const nivel = nivelDe(estado.xp);
  const s = document.getElementById("estat-streak");
  const x = document.getElementById("estat-xp");
  const n = document.getElementById("estat-nivel");
  s.title = "Dias seguidos";
  s.innerHTML = `${icone("flame")}<b>${fmt(streak)}</b><span class="so-leitor">${streak === 1 ? "dia seguido" : "dias seguidos"}</span>`;
  x.title = "Pontos de experiência";
  x.innerHTML = `${icone("star")}<b>${fmt(estado.xp)}</b><span class="xp-sufixo"> XP</span><span class="so-leitor"> pontos de experiência</span>`;
  n.title = titulo(nivel);
  n.innerHTML = `${icone("cap")}<span><span class="so-leitor">Nível </span><b>${fmt(nivel)}</b></span>`;
}

function marcarNav(r) {
  for (const [id, nome] of [["nav-jogos", "jogos"], ["nav-conquistas", "conquistas"], ["nav-estatisticas", "estatisticas"], ["nav-ranking", "ranking"], ["nav-conta", "conta"]]) {
    const a = document.getElementById(id);
    if (!a) continue;
    if (r === nome || (nome === "jogos" && ["jogo", "duelo", "diario"].includes(r)) || (nome === "estatisticas" && r === "dominadas")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
}

// ---------- Progresso e escolha de perguntas ----------
function opcoesPara(p) {
  const erradas = Array.isArray(p.erradas) ? p.erradas : baralhar(p.erradas.pool).slice(0, 3);
  return baralhar([p.a, ...erradas.slice(0, 3)]);
}

function progressoCat(cat) {
  const lista = cat ? BANCO.filter(p => p.cat === cat) : BANCO;
  const agora = Date.now();
  let vistas = 0, dominadas = 0, devidas = 0;
  for (const p of lista) {
    const r = estado.prog[p.id];
    if (!r) continue;
    vistas++;
    if ((r.caixa || 0) >= CAIXA_DOMINADA) dominadas++;
    if (r.proxima <= agora) devidas++;
  }
  return { total: lista.length, vistas, dominadas, devidas,
           pct: lista.length ? Math.round(dominadas / lista.length * 100) : 0 };
}

// Escolhe perguntas: primeiro as devidas para revisão, depois novas, depois o resto.
function escolher(cat, n) {
  const lista = cat ? BANCO.filter(p => p.cat === cat) : BANCO;
  const agora = Date.now();
  const devidas = baralhar(lista.filter(p => estado.prog[p.id] && estado.prog[p.id].proxima <= agora));
  const novas = baralhar(lista.filter(p => !estado.prog[p.id]));
  const resto = baralhar(lista.filter(p => estado.prog[p.id] && estado.prog[p.id].proxima > agora));
  const nNovas = Math.max(Math.ceil(n * 0.5), n - devidas.length);
  return [...devidas.slice(0, n), ...novas.slice(0, nNovas), ...resto].slice(0, n);
}

function registar(p, certo) {
  const r = estado.prog[p.id] || { caixa: 0, certas: 0, erradas: 0 };
  const caixaAntes = r.caixa || 0;
  let ganho;
  if (certo) { r.caixa = Math.min(r.caixa + 1, INTERVALOS_DIAS.length - 1); r.certas++; ganho = 10 + r.caixa * 2; }
  else { r.caixa = 0; r.erradas++; ganho = 1; }
  estado.xp += ganho;
  r.proxima = Date.now() + INTERVALOS_DIAS[r.caixa] * DIA;
  estado.prog[p.id] = r;
  if (sessao?.novasDominadas && caixaAntes < CAIXA_DOMINADA && r.caixa >= CAIXA_DOMINADA) sessao.novasDominadas.push(p);

  contarDia();
  anotarDia({ r: 1, c: certo ? 1 : 0, xp: ganho });
  anotarUso({ r: 1, c: certo ? 1 : 0, xp: ganho });
  const hora = new Date().getHours();
  if (hora >= 5 && hora < 8) marcar("madrugador", true);
  if (hora < 5) marcar("coruja", true);
  verificarConquistas();
  guardar();
  atualizarTopo();
}

// Registo por dia (para as estatísticas): respostas, certas e XP.
// Hoje conta para a sequência de dias.
function contarDia() {
  const d = hoje();
  if (estado.ultimoDia !== d) {
    estado.streak = estado.ultimoDia === ontem() ? estado.streak + 1 : 1;
    estado.ultimoDia = d;
  }
  estado.melhor = Math.max(estado.melhor || 0, estado.streak);
}

// XP ganho fora das perguntas (ex.: no mapa do mundo). `nomes` conta os nomes certos no mapa,
// que o servidor usa (como as respostas) para aceitar o XP.
function ganharXP(n, nomes = 0) {
  estado.xp += n;
  if (nomes) estado.mapaNomes = (estado.mapaNomes || 0) + nomes;
  contarDia();
  anotarDia({ xp: n });
  anotarUso({ xp: n });
}

// ---------- Uso: o que se joga em cada modo (para as estatísticas do site) ----------
// estado.uso[modo] = { v: vezes que abriu, r: respostas, c: certas, xp, ms: tempo, u: último dia }
let usoAtual = null; // { modo, inicio, j: jogo aberto (opcional), f, c: respostas e certas do jogo já contadas }
const USO_MAX_MS = 30 * 60000; // um ecrã parado não conta mais do que 30 minutos de cada vez
function linhaUso(modo) {
  estado.uso = estado.uso || {};
  return estado.uso[modo] || (estado.uso[modo] = { v: 0, r: 0, c: 0, xp: 0, ms: 0, u: hoje() });
}
// `j`: jogo que conta as respostas em j.feitas / j.certas em vez de as anotar uma a uma.
function abrirUso(modo, { nova = true, j = null } = {}) {
  fecharUso();
  if (!modo) return;
  usoAtual = { modo, inicio: Date.now(), j, f: j?.feitas || 0, c: j?.certas || 0 };
  const l = linhaUso(modo);
  if (nova) l.v++;
  l.u = hoje();
}
function anotarUso({ r = 0, c = 0, xp = 0 }) {
  if (!usoAtual) return;
  const l = linhaUso(usoAtual.modo);
  l.r += r; l.c += c; l.xp += xp; l.u = hoje();
}
// Junta ao modo aberto o tempo e as respostas desde a última vez (também quando se fecha a página).
function acumularUso() {
  const a = usoAtual;
  if (!a) return;
  const l = linhaUso(a.modo), agora = Date.now();
  l.ms += Math.min(Math.max(0, agora - a.inicio), USO_MAX_MS);
  a.inicio = agora;
  if (a.j) {
    l.r += Math.max(0, (a.j.feitas || 0) - a.f); l.c += Math.max(0, (a.j.certas || 0) - a.c);
    a.f = a.j.feitas || 0; a.c = a.j.certas || 0;
  }
}
function fecharUso(soModo = null) {
  if (!usoAtual || (soModo && usoAtual.modo !== soModo)) return;
  acumularUso();
  usoAtual = null;
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden" || !usoAtual) return;
  acumularUso();
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) {}
});
function juntarUso(a = {}, b = {}) {
  const r = { ...a };
  for (const [m, v] of Object.entries(b || {})) {
    const u = r[m];
    r[m] = !u ? v : { v: Math.max(u.v || 0, v.v || 0), r: Math.max(u.r || 0, v.r || 0), c: Math.max(u.c || 0, v.c || 0),
                      xp: Math.max(u.xp || 0, v.xp || 0), ms: Math.max(u.ms || 0, v.ms || 0), u: (u.u || "") > (v.u || "") ? u.u : v.u };
  }
  return r;
}
// Respostas, certas e dominadas por área (vai para a nuvem com o progresso; o servidor não conhece as perguntas).
function resumoAreas() {
  const r = {};
  for (const [id, x] of Object.entries(estado.prog || {})) {
    const p = BANCO_POR_ID.get(id);
    if (!p) continue;
    const a = r[p.cat] || (r[p.cat] = { r: 0, c: 0, d: 0 });
    a.r += (x.certas || 0) + (x.erradas || 0); a.c += x.certas || 0;
    if ((x.caixa || 0) >= CAIXA_DOMINADA) a.d++;
  }
  return r;
}

// No mapa, cada nome (e o bónus de cada jogo) só dá XP uma vez por semana, para não se repetir
// o mesmo jogo só pelo XP. A semana começa à segunda-feira (UTC), como no ranking semanal.
function semanaAtual(agora = new Date()) {
  const d = new Date(Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
function xpMapaLivre(chave) {
  const m = estado.mapaXp;
  return !(m && m.semana === semanaAtual() && m.ids && m.ids[chave]);
}
function gastarXpMapa(chave) {
  const sem = semanaAtual();
  if (!estado.mapaXp || estado.mapaXp.semana !== sem) estado.mapaXp = { semana: sem, ids: {} };
  estado.mapaXp.ids[chave] = 1;
}
function juntarMapaXp(a, b) {
  if (!a?.semana) return b || undefined;
  if (!b?.semana) return a;
  if (a.semana !== b.semana) return a.semana > b.semana ? a : b;
  return { semana: a.semana, ids: { ...(a.ids || {}), ...(b.ids || {}) } };
}

function anotarDia({ r = 0, c = 0, xp = 0 }) {
  estado.dias = estado.dias || {};
  const dia = estado.dias[hoje()] || (estado.dias[hoje()] = { r: 0, c: 0, xp: 0 });
  dia.r += r; dia.c += c; dia.xp += xp;
}

// ---------- Lições ----------
const TAMANHO_LICAO = 6;
const TITULO_FONTE = Object.fromEntries(TABELAS.map(t => [t.id, t.titulo]));

// Lições por área: perguntas (sem as inversas) agrupadas por tema, em blocos de 6.
const LICOES = (() => {
  const lista = [];
  for (const cat of Object.keys(CATEGORIAS)) {
    const porFonte = new Map();
    for (const p of BANCO) {
      if (p.cat !== cat || p.inv) continue;
      if (!porFonte.has(p.fonte)) porFonte.set(p.fonte, []);
      porFonte.get(p.fonte).push(p);
    }
    for (const [fonte, ps] of porFonte) {
      const partes = Math.ceil(ps.length / TAMANHO_LICAO);
      for (let i = 0; i < partes; i++) {
        lista.push({
          id: `${cat}|${fonte}|${i}`, cat, fonte, parte: i + 1, partes,
          titulo: fonte === "manual" ? "Essenciais" : TITULO_FONTE[fonte] || fonte,
          perguntas: ps.slice(i * TAMANHO_LICAO, (i + 1) * TAMANHO_LICAO),
        });
      }
    }
  }
  return lista;
})();
const licaoFeita = l => !!(estado.licoes && estado.licoes[l.id]);
const nomeLicao = l => l.partes > 1 ? `${l.titulo}, parte ${l.parte} de ${l.partes}` : l.titulo;

// Próxima lição: alterna entre áreas para variar (1.ª lição de cada área, depois a 2.ª...).
function proximaLicao(cat = null) {
  const pendentes = LICOES.filter(l => !licaoFeita(l) && (!cat || l.cat === cat));
  if (!pendentes.length) return null;
  if (cat) return pendentes[0];
  const porCat = {};
  pendentes.forEach(l => (porCat[l.cat] = porCat[l.cat] || []).push(l));
  const feitasPorCat = c => LICOES.filter(l => l.cat === c && licaoFeita(l)).length;
  const cats = Object.keys(porCat).sort((a, b) => feitasPorCat(a) - feitasPorCat(b));
  return porCat[cats[0]][0];
}

// ---------- Router (por hash, para os links e o botão Voltar funcionarem) ----------
const partesRota = () => {
  const h = location.hash;
  if (!h || h === "#" || h === "#/") return [""];
  return h.replace(/^#\/?/, "").split("/").map(s => { try { return decodeURIComponent(s); } catch (_) { return s; } });
};

let comecarDesafioJa = null;

function irPara(caminho) {
  const alvo = "#/" + caminho;
  if ((location.hash || "#/") === alvo) rota(); else location.hash = alvo;
}

function rota() {
  sairSessao();
  sairJogo();
  navId++;
  const [r, a] = partesRota();
  marcarNav(r);
  if (r !== "mapa") sairMapa();
  switch (r) {
    case "": return ecraInicio();
    case "mapa": return ecraMapa(partesRota().slice(1));
    case "area": return CATEGORIAS[a] ? ecraArea(a) : ecraNaoEncontrado();
    case "licoes": return CATEGORIAS[a] ? ecraLicoes(a) : ecraNaoEncontrado();
    case "ler": return CATEGORIAS[a] ? ecraLista(a) : ecraNaoEncontrado();
    case "dominadas": return !a || CATEGORIAS[a] ? ecraDominadas(a || "") : ecraNaoEncontrado();
    case "ranking": return ecraRanking();
    case "estatisticas": return ecraEstatisticas();
    case "admin": return ecraAdmin(a);
    case "conquistas": return ecraConquistas();
    case "jogos": return ecraJogos(a);
    case "jogo": return abrirJogo(a, partesRota().slice(2));
    case "diario": return abrirDesafioDoDia();
    case "duelo": return ecraDuelo(a);
    case "conta":
      if (conta) return ecraMinhaConta();
      if (a === "recuperar") return ecraRecuperar();
      return ecraEntrar(a === "criar");
    case "desafiar": return ecraCriarDesafio();
    case "desafio": {
      const ja = comecarDesafioJa === a;
      comecarDesafioJa = null;
      return a ? ecraDesafio(a, ja) : ecraNaoEncontrado();
    }
    default: return ecraNaoEncontrado();
  }
}

function ecraNaoEncontrado() {
  render(`
    <h1 class="titulo">Esta página não existe</h1>
    <p class="sub">O link pode estar incompleto.</p>
    <div class="botoes" style="margin-top:28px"><a class="btn principal grande" href="#/">Ir para o início</a></div>`,
    { titulo: "Página não encontrada" });
}

// ---------- Ecrã inicial ----------
// Só tabelas com curiosidades a sério (evita factos secos como "A Ortopedia trata: ossos").
const FONTES_CURIOSAS = new Set(["elementos", "invencoes", "latim", "origem-palavras", "grego-romano", "alcunhas", "cognomes",
  "olimpicos", "estadios", "linguas-oficiais", "moedas", "monumentos-pais", "montanhas", "anos", "vieses", "personagens-livros",
  "vozes", "classes", "ola", "rios-cidades", "formulas", "figuras", "deuses-outros", "livros-sagrados", "termos-desporto"]);
const ITENS_FACTO = BANCO.filter(p => !p.inv && FONTES_CURIOSAS.has(p.fonte) && p.e && p.e.length >= 30 && factoDe(p) && !/[→·]/.test(factoDe(p)));

function factoDoDia() {
  const lista = ITENS_FACTO.length ? ITENS_FACTO : BANCO.filter(p => !p.inv && p.e);
  const dia = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DIA);
  // Passo primo para os factos seguidos não serem da mesma tabela.
  return lista[(dia * 7919) % lista.length];
}

function ecraInicio() {
  const g = progressoCat(null);
  const nivel = nivelDe(estado.xp);
  const f = factoDoDia();
  const prox = proximaLicao();
  render(`
    <div class="inicio">
    <div class="inicio-principal">
    <section class="arranque" aria-labelledby="h-inicio">
      <h1 class="titulo" id="h-inicio">Treina a tua cultura geral</h1>
      <div class="resumo">
        <p>${g.vistas
          ? `Dominas <strong class="num">${fmt(g.dominadas)}</strong> de ${fmt(g.total)} perguntas e és <strong>${titulo(nivel)}</strong>.${g.devidas ? ` Tens <strong class="num">${fmt(g.devidas)}</strong> para rever: entram primeiro.` : ""}`
          : `${fmt(g.total)} perguntas em ${Object.keys(CATEGORIAS).length} áreas. O site lembra-se do que erras e volta a perguntar no momento certo.`}</p>
        ${g.vistas ? barra(g.pct) : ""}
        ${g.vistas ? `<p class="pequeno links-resumo"><a class="link" href="#/conquistas">${icone("award")} ${plural(medalhasGanhas(), "medalha", "medalhas")} de ${fmt(totalMedalhas())}</a>${g.dominadas ? `<a class="link" href="#/dominadas">${icone("circle-check")} Ver as que dominas</a>` : ""}</p>` : ""}
      </div>
      <div class="botoes">
        <button class="btn principal grande" type="button" id="perguntas">${icone("play")}Começar perguntas${g.devidas ? ` (${fmt(Math.min(g.devidas, 15))} para rever)` : ""}</button>
        ${prox ? `<button class="btn grande" type="button" id="aprender">${icone("book")}Aprender com uma lição</button>` : ""}
      </div>
    </section>

    <section class="secao areas-secao" aria-labelledby="h-areas">
      <h2 id="h-areas">Escolhe uma área</h2>
      <ul class="indice">
        ${Object.entries(CATEGORIAS).map(([id, c]) => {
          const p = progressoCat(id);
          return `<li><a href="#/area/${id}"><span class="mini-gravura">${gravura(id)}</span><span class="nome">${iconeCat(id)}${esc(c.nome)}</span>
            <span class="info">${fmt(p.dominadas)} de ${fmt(p.total)}<span class="so-leitor"> dominadas</span>${p.devidas ? `, ${fmt(p.devidas)} para rever` : ""}</span>
            ${barra(p.pct)}</a></li>`;
        }).join("")}
      </ul>
    </section>
    </div>

    <aside class="inicio-lado" aria-label="Hoje">
    <section class="dia-secao" aria-labelledby="h-dia">
      <h2 id="h-dia">Todos os dias</h2>
      <div class="cartoes-dia">${cartoesDoDia()}</div>
    </section>

    <section class="secao" aria-labelledby="h-jogos">
      <div class="secao-cabeca"><h2 id="h-jogos">Sugestões de hoje</h2><a class="link" href="#/jogos">Ver todos os jogos</a></div>
      <ul class="modos">${jogosEmDestaque().map(linhaJogo).join("")}</ul>
    </section>

    ${conta && semCodigo ? `<div class="aviso">${icone("key")}<div>
      <p><strong>Protege a tua conta.</strong> Ainda não tens código de recuperação. Sem ele, se te esqueceres da palavra-passe, perdes a conta.</p>
      <p style="margin-top:6px"><a class="link" href="#/conta">Gerar código de recuperação</a></p></div></div>` : ""}

    ${f ? `<figure class="facto-dia">
      <div class="gravura facto-gravura">${gravura(f.cat)}</div>
      <blockquote>
        <p class="frase">${esc(factoDe(f).replace(/^(["“«]?)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase()))}</p>
        <p class="porque">${esc(f.e)}</p>
      </blockquote>
      <figcaption>Facto do dia, de <a class="link" href="#/area/${f.cat}">${esc(nomeCat(f.cat))}</a></figcaption>
    </figure>` : ""}
    </aside>
    </div>

    <section class="secao como-secao" aria-labelledby="h-como">
      <h2 id="h-como">Como funciona</h2>
      <div class="como">
        <p><strong>Responde a perguntas.</strong> Depois de cada resposta vês a explicação. O que erras volta no fim da sessão.</p>
        <p><strong>Revê um pouco todos os dias.</strong> Cada pergunta que acertas volta mais tarde: daqui a 1, 3, 7, 16, 35 e 90 dias. Cada erro volta ao início.</p>
        <p><strong>Aprende com lições curtas.</strong> Lês seis factos com explicação e respondes logo a seguir, até acertares tudo.</p>
        <p><strong>Domina.</strong> Uma pergunta fica dominada quando a acertas três vezes seguidas.</p>
      </div>
    </section>`, { largo: true });
  document.getElementById("perguntas").onclick = () => iniciarQuiz(null, 15, "Treino do dia");
  const ap = document.getElementById("aprender");
  if (ap) ap.onclick = () => ecraEstudo(proximaLicao());
  ligarJogos();
}

// ---------- Ecrã da área ----------
function ecraArea(cat) {
  const c = CATEGORIAS[cat];
  const p = progressoCat(cat);
  const minhas = LICOES.filter(l => l.cat === cat);
  const prox = proximaLicao(cat);
  render(`
    ${migalhas([["Início", "#/"], [c.nome]])}
    <div class="gravura">${gravura(cat)}</div>
    <h1 class="titulo">${esc(c.nome)}</h1>
    <p class="estado-area">
      <span><strong>${fmt(p.total)}</strong> perguntas</span>
      ${p.dominadas ? `<a class="link" href="#/dominadas/${cat}"><strong>${fmt(p.dominadas)}</strong> dominadas</a>` : `<span><strong>0</strong> dominadas</span>`}
      <span><strong>${fmt(p.vistas)}</strong> já vistas</span>
      <span><strong>${fmt(p.devidas)}</strong> para rever</span>
    </p>
    <div style="margin-top:16px">${barra(p.pct)}</div>

    <div class="proxima-licao">
      ${prox
        ? `<p>Lição ${fmt(minhas.indexOf(prox) + 1)} de ${fmt(minhas.length)}: <strong>${esc(nomeLicao(prox))}</strong></p>
           <div class="botoes"><button class="btn principal grande" type="button" id="comecar">${icone("play")}Começar lição</button></div>`
        : `<p>Concluíste todas as lições desta área. Faz o quiz ou o Treino do dia para não esquecer.</p>`}
    </div>

    <section class="secao" aria-labelledby="h-praticar">
      <h2 id="h-praticar">Praticar</h2>
      <ul class="modos">
        <li><button class="modo" type="button" id="m-quiz">${icone("list")}<span><b>Quiz de 10 perguntas</b><span>Escolha múltipla, com explicação depois de cada resposta.</span></span></button></li>
        <li><button class="modo" type="button" id="m-longo">${icone("dumbbell")}<span><b>Treino intenso de 25 perguntas</b><span>Para avançar depressa nesta área.</span></span></button></li>
        <li><button class="modo" type="button" id="m-cartoes">${icone("layers")}<span><b>Cartões</b><span>Lê a pergunta, pensa, vira o cartão e diz se sabias.</span></span></button></li>
        ${JOGOS.filter(j => j.areas && j.areas.includes(cat)).map(linhaJogo).join("")}
        <li><a class="modo" href="#/ler/${cat}">${icone("book")}<span><b>Ler tudo</b><span>Todas as respostas desta área, como apontamentos.</span></span></a></li>
        ${p.dominadas ? `<li><a class="modo" href="#/dominadas/${cat}">${icone("circle-check")}<span><b>As que já dominas</b><span>${plural(p.dominadas, "pergunta dominada", "perguntas dominadas")}, com as respostas.</span></span></a></li>` : ""}
        <li><a class="modo" href="#/licoes/${cat}">${icone("cap")}<span><b>Todas as lições</b><span>${fmt(minhas.filter(licaoFeita).length)} de ${fmt(minhas.length)} concluídas.</span></span></a></li>
      </ul>
    </section>`, { titulo: c.nome });
  const b = document.getElementById("comecar");
  if (b) b.onclick = () => ecraEstudo(prox);
  document.getElementById("m-quiz").onclick = () => iniciarQuiz(cat, 10, c.nome);
  document.getElementById("m-longo").onclick = () => iniciarQuiz(cat, 25, c.nome);
  document.getElementById("m-cartoes").onclick = () => iniciarCartoes(cat);
  ligarJogos();
}

// ---------- Sessões (quiz, lição, cartões) ----------
let sessao = null;

function sairSessao() {
  if (sessao) fecharUso();
  if (sessao?.timer) clearInterval(sessao.timer);
  sessao = null;
}

function novaSessao(dados) {
  sairSessao();
  sessao = { tipo: "quiz", i: 0, certas: 0, feitas: 0, erros: [], respondida: false, tempo: 0, segundos: 0,
             seguidas: 0, melhorSeguidas: 0, xp0: estado.xp, inicio: Date.now(), novasDominadas: [], conquistasNovas: [], ...dados };
  abrirUso(sessao.modo || "perguntas");
  if (sessao.segundos) {
    sessao.fim = Date.now() + sessao.segundos * 1000;
    sessao.timer = setInterval(tick, 250);
  }
}

function iniciarQuiz(cat, n, nome, { misturar = false, segundos = 0 } = {}) {
  const perguntas = misturar ? baralhar(escolher(cat, BANCO.length)).slice(0, n) : escolher(cat, n);
  if (!perguntas.length) return rota();
  novaSessao({ cat, nome, perguntas, segundos, modo: segundos ? "relampago" : misturar ? "mistura" : "perguntas",
               recomecar: () => iniciarQuiz(cat, n, nome, { misturar, segundos }) });
  mostrarPergunta();
}

// Quiz só de bandeiras: primeiro as que estão para rever, depois as novas.
function iniciarBandeiras() {
  const lista = BANCO.filter(p => p.fonte === "bandeiras");
  const agora = Date.now(), r = p => estado.prog[p.id];
  const perguntas = [
    ...baralhar(lista.filter(p => r(p) && r(p).proxima <= agora)),
    ...baralhar(lista.filter(p => !r(p))),
    ...baralhar(lista.filter(p => r(p) && r(p).proxima > agora)),
  ].slice(0, 10);
  novaSessao({ cat: "geografia", nome: "Bandeiras do mundo", modo: "bandeiras", perguntas, recomecar: iniciarBandeiras });
  mostrarPergunta();
}

function tick() {
  if (!sessao || !sessao.segundos) return;
  const resta = Math.max(0, Math.ceil((sessao.fim - Date.now()) / 1000));
  const el = document.getElementById("tempo");
  if (el) el.textContent = `${resta} s`;
  const b = document.querySelector(".quiz-barra > i");
  if (b) b.style.width = `${resta / sessao.segundos * 100}%`;
  if (resta === 10) anunciar("Faltam 10 segundos.");
  if (resta <= 0) mostrarResultado();
}

function topoSessao(p, contador, progresso) {
  const ctx = sessao.cat || sessao.licao ? sessao.nome : nomeCat(p.cat);
  const pode = !sessao.desafio;
  return `<div class="quiz-topo">
      ${pode ? `<button class="fechar" type="button" id="sair" aria-keyshortcuts="Escape" aria-label="${sessao.licao ? "Sair da lição" : "Terminar"}" title="${sessao.licao ? "Sair da lição" : "Terminar"} (Esc)">${icone("x")}</button>` : `<span class="fechar" aria-hidden="true"></span>`}
      ${barra(progresso, "barra quiz-barra")}
      <span class="contador">${contador}</span>
    </div>
    <p class="quiz-contexto">${iconeCat(p.cat)}<span>${esc(ctx)}</span></p>`;
}

// Bandeiras: tabelas onde o país está na pergunta (A) ou na resposta (B).
const FONTES_PAIS_A = new Set(["capitais", "moedas", "linguas-oficiais", "gentilicos", "continentes", "bandeiras"]);
const FONTES_PAIS_B = new Set(["monumentos-pais", "lideres", "mundiais", "origem-desportos"]);
function paisDe(p) {
  if (!p.par) return null;
  if (FONTES_PAIS_A.has(p.fonte)) return p.par[0];
  if (FONTES_PAIS_B.has(p.fonte)) return p.par[1];
  return null;
}
const imgBandeira = (pais, classe = "bandeira-peq", alt = "") => {
  const src = bandeiraDe(pais);
  return src ? `<img class="${classe}" src="${src}" alt="${esc(alt)}" width="64" height="48" loading="lazy" decoding="async">` : "";
};

function mostrarPergunta() {
  const p = sessao.perguntas[sessao.i];
  sessao.opcoes = p.opcoesFixas || opcoesPara(p);
  sessao.respondida = false;
  sessao.t0 = Date.now();
  const r = estado.prog[p.id];
  const nota = p.repeticao ? "Outra vez" : !r ? "Nova" : (r.caixa === 0 && r.erradas) ? "Já erraste esta" : "";
  const contador = sessao.segundos
    ? `<span class="tempo" id="tempo">${Math.max(0, Math.ceil((sessao.fim - Date.now()) / 1000))} s</span> <span class="sub">${plural(sessao.certas, "certa", "certas")}</span>`
    : sessao.vidas != null
    ? `<span class="vidas" aria-label="${plural(sessao.vidas, "vida", "vidas")}">${[0, 1, 2].map(k => `<span class="vida${k < sessao.vidas ? "" : " perdida"}">${icone("heart")}</span>`).join("")}</span> <span class="sub">${plural(sessao.certas, "certa", "certas")}</span>`
    : sessao.escada ? `Degrau ${fmt(sessao.i + 1)} de ${fmt(sessao.perguntas.length)}`
    : `${fmt(sessao.i + 1)} de ${fmt(sessao.perguntas.length)}`;
  const progresso = sessao.segundos ? (sessao.fim - Date.now()) / (sessao.segundos * 10)
    : sessao.vidas != null ? sessao.vidas / 3 * 100 : sessao.i / sessao.perguntas.length * 100;
  const pais = paisDe(p);
  const imagem = p.fonte === "bandeiras" ? imgBandeira(pais, "bandeira-grande", "Bandeira por identificar")
    : (!p.inv && pais && FONTES_PAIS_A.has(p.fonte)) ? imgBandeira(pais) : "";
  render(`
    ${topoSessao(p, contador, progresso)}
    <div class="pergunta-bloco">
      ${imagem}
      <h1 class="pergunta">${esc(p.q)}</h1>
      ${nota ? `<p class="nota">${nota}</p>` : ""}
      ${sessao.escada ? `<p class="nota">${[5, 10, 15].includes(sessao.i + 1) ? `${icone("shield")}Patamar seguro: se acertares, já não desces abaixo do degrau ${sessao.i + 1}.` : patamarSeguro(sessao.i) ? `Patamar seguro: degrau ${fmt(patamarSeguro(sessao.i))}.` : "Ainda sem patamar seguro: o primeiro é o degrau 5."}</p>` : ""}
      <ul class="opcoes">
        ${sessao.opcoes.map((o, k) => `<li><button class="opcao" type="button" data-k="${k}" aria-keyshortcuts="${k + 1}"><span class="tecla" aria-hidden="true">${k + 1}</span><span>${esc(maiuscula(o))}</span></button></li>`).join("")}
      </ul>
      ${sessao.ajuda5050 ? `<div class="botoes" style="margin-top:16px"><button class="btn" type="button" id="ajuda5050">${icone("split")}50/50<span class="sub pequeno">tira duas erradas, uma vez por jogo</span></button></div>` : ""}
    </div>
    <div id="fb" class="painel" aria-live="polite"></div>`, { titulo: sessao.nome, sessao: true, foco: true });
  main.querySelectorAll(".opcao").forEach(b => b.onclick = () => responder(+b.dataset.k));
  const ajuda = document.getElementById("ajuda5050");
  if (ajuda) ajuda.onclick = () => {
    sessao.ajuda5050 = false;
    ajuda.parentElement.remove();
    const erradas = baralhar([...main.querySelectorAll(".opcao")].filter(b => sessao.opcoes[+b.dataset.k] !== p.a)).slice(0, 2);
    erradas.forEach(b => { b.disabled = true; b.classList.add("apagada", "tirada"); });
    anunciar("Tirámos duas respostas erradas.");
    main.querySelector(".opcao:not(:disabled)")?.focus();
  };
  const sair = document.getElementById("sair");
  if (sair) sair.onclick = terminarSessao;
}

function responder(k) {
  if (!sessao || sessao.respondida || sessao.terminada) return;
  const s = sessao;
  s.respondida = true;
  s.tempo += Date.now() - s.t0;
  const p = s.perguntas[s.i];
  const certo = s.opcoes[k] === p.a;
  if (!p.repeticao) {
    registar(p, certo);
    s.feitas++;
    if (certo) s.certas++; else s.erros.push(p);
  }
  if (s.vidas != null && !certo) s.vidas--;
  if (s.escada) {
    if (!certo) { s.caiu = s.i + 1; s.degrauFinal = patamarSeguro(s.i); }
    else if (s.i + 1 >= s.perguntas.length) s.degrauFinal = s.perguntas.length;
  }
  // Sobrevivência sem fim: junta mais perguntas quando estão a acabar.
  if (s.vidas != null && s.i + 5 > s.perguntas.length) s.perguntas.push(...baralhar(BANCO).slice(0, 50));
  s.seguidas = certo ? s.seguidas + 1 : 0;
  s.melhorSeguidas = Math.max(s.melhorSeguidas, s.seguidas);
  // Erros voltam no fim da sessão (nas lições, até acertares).
  let volta = false;
  if (!certo && !s.desafio && !s.segundos && s.vidas == null && !s.escada && (s.licao || !p.repeticao)) {
    s.perguntas.push({ ...p, repeticao: true });
    volta = true;
  }

  main.querySelectorAll(".opcao").forEach((b, j) => {
    b.disabled = true;
    if (s.opcoes[j] === p.a) { b.classList.add("certa"); if (certo) b.classList.add("acerto"); b.insertAdjacentHTML("beforeend", icone("check")); }
    else if (j === k) { b.classList.add("errada", "falha"); b.insertAdjacentHTML("beforeend", icone("x")); }
    else b.classList.add("apagada");
  });

  if (s.segundos) {
    anunciar(certo ? "Certo." : `Errado. Era ${p.a}.`);
    setTimeout(() => { if (sessao === s && !s.terminada) avancar(); }, certo ? 350 : 1100);
    return;
  }

  const facto = factoDe(p);
  const ultima = s.i + 1 >= s.perguntas.length || s.vidas === 0 || (s.escada && !certo);
  const texto = !ultima ? "Seguinte" : s.licao ? "Terminar a lição" : "Ver resultado";
  const pais = paisDe(p);
  const bandeiraFb = pais && (p.inv || p.fonte === "bandeiras" || FONTES_PAIS_B.has(p.fonte)) ? imgBandeira(pais, "bandeira-peq", `Bandeira ${prep("de", pais)}`) : "";
  const fb = document.getElementById("fb");
  fb.innerHTML = `
    <div class="painel-conteudo">
      <div class="feedback">
        ${certo
          ? `<p class="estado ok">${icone("circle-check")}Certo.${s.seguidas >= 3 ? ` <span class="combo">${fmt(s.seguidas)} seguidas</span>` : ""}</p>`
          : `<p class="estado ko">${icone("circle-x")}Errado. <span>A resposta certa é ${esc(maiuscula(p.a))}.</span></p>`}
        <div class="feedback-texto">
          ${bandeiraFb}
          <div>
            ${facto ? `<p class="facto">${esc(facto)}</p>` : ""}
            ${p.e ? `<p class="porque">${esc(p.e)}</p>` : ""}
          </div>
        </div>
        ${volta ? `<p class="volta">${icone("repeat")}Vais ver esta outra vez no fim${s.licao ? ", até acertares" : ""}.</p>` : ""}
      </div>
      <div class="painel-acoes"><button class="btn principal grande" type="button" id="seguinte">${texto}<span class="tecla dica-teclado" aria-hidden="true">Enter</span></button></div>
    </div>`;
  fb.classList.add("aberto", certo ? "ok" : "ko");
  main.style.paddingBottom = `${fb.offsetHeight + 24}px`;
  // As opções (com a certa a verde) ficam visíveis por cima do painel.
  const opcoes = main.querySelector(".opcoes");
  const limite = window.innerHeight - fb.offsetHeight - 16;
  const fundo = opcoes.getBoundingClientRect().bottom;
  if (fundo > limite) window.scrollBy({ top: fundo - limite, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const seg = document.getElementById("seguinte");
  seg.onclick = avancar;
  seg.focus({ preventScroll: true });
}

function avancar() {
  if (!sessao || sessao.terminada) return;
  if (sessao.vidas === 0 || (sessao.escada && sessao.caiu)) return mostrarResultado();
  sessao.i++;
  if (sessao.i >= sessao.perguntas.length) return mostrarResultado();
  mostrarPergunta();
}

// "Terminar" ou Escape
function terminarSessao() {
  if (!sessao || sessao.desafio) return;
  if (sessao.licao) { const cat = sessao.licao.cat; sairSessao(); return irPara("licoes/" + cat); }
  mostrarResultado();
}

function listaRever(erros, tituloSecao = "Para rever") {
  if (!erros.length) return "";
  return `<section class="secao" aria-labelledby="h-rever"><h2 id="h-rever">${tituloSecao}</h2><ul class="rever">${erros.map(p => {
    const facto = factoDe(p);
    return `<li><p class="q">${esc(p.q)}</p><p class="a">${esc(maiuscula(p.a))}</p>${facto ? `<p class="porque">${esc(facto)}</p>` : ""}${p.e ? `<p class="porque">${esc(p.e)}</p>` : ""}</li>`;
  }).join("")}</ul></section>`;
}

function mostrarResultado() {
  if (!sessao || sessao.terminada) return;
  const s = sessao;
  s.terminada = true;
  clearInterval(s.timer);
  fecharUso();
  if (s.desafio) return terminarDesafio(s);
  if (s.licao) return terminarLicao(s);
  sessao = null;
  const n = s.feitas;
  const pct = n ? Math.round(s.certas / n * 100) : 0;
  if (s.melhorSeguidas) marcar("serie", s.melhorSeguidas);
  if (s.segundos) marcar("relampago", s.certas);
  else if (n >= 10 && s.certas === n) marcar("perfeitos", "+1");
  if (s.nome === "Pontos fracos" && n) marcar("fracos", "+1");
  verificarConquistas({ silencioso: true, destino: s });
  guardar();
  if (s.escada && s.degrauFinal == null) s.degrauFinal = patamarSeguro(s.i);
  const extra = s.aoTerminar ? s.aoTerminar(s) : "";
  if (extra) guardar();
  const msg = !n ? "Não respondeste a nenhuma pergunta." : pct >= 90 ? "Excelente." : pct >= 70 ? "Muito bem." : pct >= 50 ? "Bom caminho." : "Os erros também ensinam.";
  const erros = s.erros;
  render(`
    <div class="resultado">
      <p class="sub">${esc(s.nome)}</p>
      <h1 class="titulo" style="margin-top:8px">${msg}</h1>
      <p class="resultado-num" style="margin-top:20px">${fmt(s.certas)} <small>de ${fmt(n)} ${n === 1 ? "certa" : "certas"}</small></p>
      ${extra}
      ${blocoConquistas(s)}
      <div class="botoes">
        ${erros.length && s.vidas == null && !s.escada
          ? `<button class="btn principal grande" type="button" id="erros">${icone("rotate")}Repetir os erros (${fmt(erros.length)})</button>
             <button class="btn grande" type="button" id="denovo">Jogar outra vez</button>`
          : `<button class="btn principal grande" type="button" id="denovo">Jogar outra vez</button>`}
        <a class="btn grande" href="#/">Voltar ao início</a>
      </div>
      ${blocoNovasConquistas(s.conquistasNovas)}
      ${listaRever(erros)}
    </div>`, { titulo: "Resultado", sessao: true });
  document.getElementById("denovo").onclick = s.recomecar;
  const be = document.getElementById("erros");
  if (be) be.onclick = () => {
    novaSessao({ cat: s.cat, nome: "Repetir os erros", modo: "repetir-erros", perguntas: baralhar(erros), recomecar: s.recomecar });
    mostrarPergunta();
  };
  animarConquistas();
  anunciar(`${msg} ${s.certas} de ${n} certas.`);
}

// Resumo da sessão: XP ganho, acerto, tempo, nível e perguntas que passaram a dominadas.
const xpDoNivel = n => 50 * (n - 1) * (n - 1);
function blocoConquistas(s) {
  const ganho = Math.max(0, estado.xp - s.xp0);
  const n = s.feitas, pctAcerto = n ? Math.round(s.certas / n * 100) : 0;
  const seg = Math.max(1, Math.round((Date.now() - s.inicio) / 1000));
  const tempo = seg < 60 ? `${seg}<small> s</small>` : `${Math.floor(seg / 60)}<small> min</small> ${seg % 60}<small> s</small>`;
  const nivelAntes = nivelDe(s.xp0), nivel = nivelDe(estado.xp);
  const fracao = xp => { const nv = nivelDe(xp); return (xp - xpDoNivel(nv)) / (xpDoNivel(nv + 1) - xpDoNivel(nv)) * 100; };
  const de = nivel > nivelAntes ? 0 : fracao(s.xp0), ate = fracao(estado.xp);
  const faltam = xpDoNivel(nivel + 1) - estado.xp;
  return `
    <dl class="numeros conquistas">
      <div><dt>XP ganho</dt><dd class="num">+<span data-contar="${ganho}">${fmt(ganho)}</span></dd></div>
      <div><dt>Acerto</dt><dd class="num">${pctAcerto}%</dd></div>
      <div><dt>Tempo</dt><dd class="num">${tempo}</dd></div>
    </dl>
    <div class="nivel-progresso">
      <p>${nivel > nivelAntes ? `<strong class="subiu">${icone("star")}Subiste ao nível ${nivel}: ${titulo(nivel)}.</strong>` : `Nível ${nivel}, ${titulo(nivel)}.`}
        <span class="sub">Faltam ${fmt(faltam)} XP para o nível ${nivel + 1}.</span></p>
      <div class="barra grossa" role="img" aria-label="Progresso no nível ${nivel}: ${Math.round(ate)}%"><i data-de="${r1(de)}" data-ate="${r1(ate)}" style="width:${r1(de)}%"></i></div>
    </div>
    ${s.melhorSeguidas >= 3 ? `<p class="sub pequeno" style="margin-top:12px">Melhor série: ${fmt(s.melhorSeguidas)} certas seguidas.</p>` : ""}
    ${s.novasDominadas.length ? `<section class="secao novas" aria-labelledby="h-novas"><h2 id="h-novas">Novas dominadas (${fmt(s.novasDominadas.length)})</h2>
      <ul class="rever">${s.novasDominadas.map(p => `<li><p class="q">${esc(p.q)}</p><p class="a">${esc(maiuscula(p.a))}</p></li>`).join("")}</ul>
      <p class="pequeno" style="margin-top:12px"><a class="link" href="#/dominadas">Ver todas as que dominas</a></p></section>` : ""}`;
}
function animarConquistas() {
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const barraNivel = main.querySelector(".nivel-progresso .barra > i");
  if (barraNivel) requestAnimationFrame(() => requestAnimationFrame(() => { barraNivel.style.width = barraNivel.dataset.ate + "%"; }));
  const el = main.querySelector("[data-contar]");
  if (!el || reduzir) return;
  const alvo = +el.dataset.contar, t0 = performance.now(), dur = 700;
  const passo = t => {
    if (!el.isConnected) return;
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(alvo * e));
    if (k < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

// ---------- Lições ----------
function ecraLicoes(cat) {
  const c = CATEGORIAS[cat];
  const minhas = LICOES.filter(l => l.cat === cat);
  const feitas = minhas.filter(licaoFeita).length;
  const prox = proximaLicao(cat);
  const temas = [...new Set(minhas.map(l => l.fonte))];
  render(`
    ${migalhas([["Início", "#/"], [c.nome, `#/area/${cat}`], ["Lições"]])}
    <div class="gravura baixa">${gravura(cat)}</div>
    <h1 class="titulo">Lições de ${esc(c.nome)}</h1>
    <p class="sub">Concluíste ${fmt(feitas)} de ${fmt(minhas.length)}. Em cada lição lês ${TAMANHO_LICAO} factos e respondes logo a seguir.</p>
    <div style="margin-top:16px">${barra(minhas.length ? feitas / minhas.length * 100 : 0)}</div>
    <div class="botoes" style="margin-top:24px">
      ${prox ? `<button class="btn principal grande" type="button" id="proxima">${icone("play")}Começar a lição ${fmt(minhas.indexOf(prox) + 1)}</button>`
             : `<p>Concluíste todas as lições desta área. Faz o Treino do dia para manter tudo fresco.</p>`}
    </div>
    ${temas.map((f, ti) => {
      const ls = minhas.filter(l => l.fonte === f);
      return `<section class="tema" aria-labelledby="tema-${ti}">
        <h2 id="tema-${ti}">${esc(ls[0].titulo)} <span class="sub">${fmt(ls.filter(licaoFeita).length)} de ${fmt(ls.length)}</span></h2>
        <ul class="partes">${ls.map(l => `<li><button class="parte ${licaoFeita(l) ? "feita" : ""}" type="button" data-l="${esc(l.id)}">${licaoFeita(l) ? icone("check") : ""}Parte ${l.parte}${licaoFeita(l) ? `<span class="so-leitor">, concluída</span>` : ""}</button></li>`).join("")}</ul>
      </section>`;
    }).join("")}`, { titulo: `Lições de ${c.nome}` });
  const b = document.getElementById("proxima");
  if (b) b.onclick = () => ecraEstudo(prox);
  main.querySelectorAll("[data-l]").forEach(x => x.onclick = () => ecraEstudo(LICOES.find(l => l.id === x.dataset.l)));
}

function ecraEstudo(licao) {
  sairSessao();
  sessao = { tipo: "estudo", licao };
  render(`
    <div class="quiz-topo">
      <button class="fechar" type="button" id="fechar-estudo" aria-label="Voltar às lições" title="Voltar às lições (Esc)">${icone("x")}</button>
      ${barra(0, "barra quiz-barra")}
      <span class="contador">Passo 1 de 2</span>
    </div>
    <p class="quiz-contexto">${iconeCat(licao.cat)}<span>${esc(nomeCat(licao.cat))}, ${esc(nomeLicao(licao))}</span></p>
    <h1 class="titulo" style="margin-top:20px">Lê com atenção</h1>
    <p class="sub">A seguir vais responder a perguntas sobre estes ${plural(licao.perguntas.length, "facto", "factos")}.</p>
    <ul class="factos">${licao.perguntas.map(p => {
      const facto = factoDe(p);
      const pais = paisDe(p);
      return `<li>${pais ? imgBandeira(pais, p.fonte === "bandeiras" ? "bandeira-media" : "bandeira-peq") : ""}<p class="frase">${facto ? esc(facto) : `${esc(p.q)} <strong>${esc(maiuscula(p.a))}</strong>`}</p>${p.e ? `<p class="porque">${esc(p.e)}</p>` : ""}</li>`;
    }).join("")}</ul>
    <div class="acao-fixa">
      <button class="btn grande" type="button" id="voltar">Voltar às lições</button>
      <button class="btn principal grande" type="button" id="testar">Testar-me</button>
    </div>`, { titulo: "Lição", sessao: true, foco: true });
  document.getElementById("voltar").onclick = () => { sairSessao(); irPara("licoes/" + licao.cat); };
  document.getElementById("fechar-estudo").onclick = () => { sairSessao(); irPara("licoes/" + licao.cat); };
  document.getElementById("testar").onclick = () => testarLicao(licao);
}

function testarLicao(licao) {
  novaSessao({ licao, modo: "licoes", cat: licao.cat, nome: nomeLicao(licao), perguntas: baralhar(licao.perguntas) });
  mostrarPergunta();
}

function terminarLicao(s) {
  sessao = null;
  const { licao, certas, feitas, erros } = s;
  estado.licoes = estado.licoes || {};
  estado.licoes[licao.id] = true;
  estado.xp += 15; // bónus por concluir a lição
  anotarDia({ xp: 15 });
  linhaUso("licoes").xp += 15;
  verificarConquistas({ silencioso: true, destino: s });
  guardar(); atualizarTopo();
  const seguinte = proximaLicao(licao.cat) || proximaLicao();
  render(`
    <div class="resultado">
      <p class="sub">${esc(nomeCat(licao.cat))}, ${esc(nomeLicao(licao))}</p>
      <h1 class="titulo" style="margin-top:8px">Lição concluída</h1>
      <p class="resultado-num" style="margin-top:20px">${fmt(certas)} <small>de ${fmt(feitas)} à primeira</small></p>
      <p style="margin-top:12px">${erros.length ? "Repetiste as outras até acertar." : "Sem erros."} Ganhaste 15 XP de bónus.</p>
      <p class="sub" style="margin-top:8px">Estes factos voltam amanhã no Treino do dia e depois cada vez mais espaçados, para não os esqueceres.</p>
      ${blocoConquistas(s)}
      <div class="botoes">
        ${seguinte ? `<button class="btn principal grande" type="button" id="seguinte-licao">${icone("play")}Próxima lição${seguinte.cat !== licao.cat ? ` de ${esc(nomeCat(seguinte.cat))}` : ""}</button>` : ""}
        <a class="btn grande" href="#/licoes/${licao.cat}">Lições de ${esc(nomeCat(licao.cat))}</a>
        <a class="btn grande" href="#/">Início</a>
      </div>
      ${blocoNovasConquistas(s.conquistasNovas)}
      ${listaRever(erros, "Os que custaram mais")}
    </div>`, { titulo: "Lição concluída", sessao: true });
  const b = document.getElementById("seguinte-licao");
  if (b) b.onclick = () => ecraEstudo(seguinte);
  animarConquistas();
  anunciar(`Lição concluída. ${certas} de ${feitas} à primeira.`);
}

// ---------- Cartões ----------
function iniciarCartoes(cat) {
  const perguntas = escolher(cat, 20);
  if (!perguntas.length) return rota();
  novaSessao({ tipo: "cartoes", modo: "cartoes", cat, nome: `${nomeCat(cat)}, cartões`, perguntas, recomecar: () => iniciarCartoes(cat) });
  mostrarCartao();
}

function mostrarCartao() {
  const p = sessao.perguntas[sessao.i];
  sessao.respondida = false;
  sessao.virado = false;
  const facto = factoDe(p);
  render(`
    ${topoSessao(p, `${fmt(sessao.i + 1)} de ${fmt(sessao.perguntas.length)}`, sessao.i / sessao.perguntas.length * 100)}
    <h1 class="so-leitor">Cartão ${sessao.i + 1} de ${sessao.perguntas.length}</h1>
    <div class="cartao" id="cartao">
      <button class="cartao-btn" type="button" id="virar" aria-keyshortcuts="Space">
        <span class="cartao-inner">
          <span class="face" id="frente">
            ${p.fonte === "bandeiras" ? imgBandeira(paisDe(p), "bandeira-media", "Bandeira por identificar") : ""}
            <span class="frente">${esc(p.q)}</span>
            <span class="dica">Pensa na resposta e toca para virar o cartão.</span>
          </span>
          <span class="face tras" id="tras" aria-hidden="true">
            <span class="resposta">${esc(maiuscula(p.a))}</span>
            ${facto ? `<span class="porque">${esc(facto)}</span>` : ""}
            ${p.e ? `<span class="porque">${esc(p.e)}</span>` : ""}
          </span>
        </span>
      </button>
    </div>
    <div class="botoes" id="acoes-cartao" style="margin-top:20px" hidden>
      <button class="btn grande" type="button" id="nao" aria-keyshortcuts="1">${icone("x")}Não sabia<span class="tecla dica-teclado" aria-hidden="true">1</span></button>
      <button class="btn principal grande" type="button" id="sim" aria-keyshortcuts="2">${icone("check")}Sabia<span class="tecla dica-teclado" aria-hidden="true">2</span></button>
    </div>`, { titulo: sessao.nome, sessao: true, foco: true });
  document.getElementById("virar").onclick = virarCartao;
  document.getElementById("sim").onclick = () => marcarCartao(true);
  document.getElementById("nao").onclick = () => marcarCartao(false);
  document.getElementById("sair").onclick = terminarSessao;
}

function virarCartao() {
  if (!sessao || sessao.tipo !== "cartoes") return;
  sessao.virado = !sessao.virado;
  document.getElementById("cartao").classList.toggle("virado", sessao.virado);
  document.getElementById("frente").setAttribute("aria-hidden", sessao.virado);
  document.getElementById("tras").setAttribute("aria-hidden", !sessao.virado);
  document.getElementById("acoes-cartao").hidden = false;
  if (sessao.virado) {
    const p = sessao.perguntas[sessao.i];
    anunciar(`Resposta: ${p.a}. Sabias?`);
  }
}

function marcarCartao(ok) {
  if (!sessao || sessao.tipo !== "cartoes" || sessao.respondida || !sessao.virado) return;
  sessao.respondida = true;
  const p = sessao.perguntas[sessao.i];
  registar(p, ok);
  sessao.feitas++;
  if (ok) sessao.certas++; else sessao.erros.push(p);
  sessao.i++;
  sessao.i >= sessao.perguntas.length ? mostrarResultado() : mostrarCartao();
}

// ---------- Ler tudo ----------
function ecraLista(cat) {
  const c = CATEGORIAS[cat];
  const lista = BANCO.filter(p => p.cat === cat && !p.inv);
  render(`
    ${migalhas([["Início", "#/"], [c.nome, `#/area/${cat}`], ["Ler tudo"]])}
    <h1 class="titulo">Apontamentos de ${esc(c.nome)}</h1>
    <p class="sub">${plural(lista.length, "facto", "factos")}. Lê com calma e depois testa-te.</p>
    <div class="botoes" style="margin-top:24px"><button class="btn principal grande" type="button" id="testar">Testar-me agora</button></div>
    <p class="legenda">
      <span><i class="ponto" aria-hidden="true"></i>Ainda não visto</span>
      <span><i class="ponto visto" aria-hidden="true"></i>Já visto</span>
      <span><i class="ponto dominado" aria-hidden="true"></i>Dominado</span>
    </p>
    <ul class="apontamentos">${lista.map(p => {
      const cx = estado.prog[p.id]?.caixa ?? -1;
      const [classe, rotulo] = cx >= CAIXA_DOMINADA ? ["dominado", "Dominado"] : cx >= 0 ? ["visto", "Já visto"] : ["", "Ainda não visto"];
      const facto = factoDe(p);
      const pais = paisDe(p);
      return `<li><i class="ponto ${classe}" aria-hidden="true"></i><div>
        ${pais ? imgBandeira(pais) : ""}
        <p class="frase"><span class="so-leitor">${rotulo}. </span>${facto ? esc(facto) : `${esc(p.q)} <strong>${esc(maiuscula(p.a))}</strong>`}</p>
        ${p.e ? `<p class="porque">${esc(p.e)}</p>` : ""}</div></li>`;
    }).join("")}</ul>`, { titulo: `Apontamentos de ${c.nome}` });
  document.getElementById("testar").onclick = () => iniciarQuiz(cat, 10, c.nome);
}

// ---------- As tuas dominadas (#/dominadas, #/dominadas/<área>) ----------
const eDominada = p => (estado.prog[p.id]?.caixa || 0) >= CAIXA_DOMINADA;

function ecraDominadas(cat = "") {
  const todas = BANCO.filter(eDominada);
  const lista = cat ? todas.filter(p => p.cat === cat) : todas;
  const porArea = Object.keys(CATEGORIAS).map(id => ({ id, n: todas.filter(p => p.cat === id).length })).filter(a => a.n);
  const nome = cat ? nomeCat(cat) : "";
  const agora = Date.now();
  const itemHtml = p => {
    const r = estado.prog[p.id];
    const pais = paisDe(p);
    const bandeira = p.fonte === "bandeiras";
    const quando = r.proxima <= agora ? "Para rever agora" : `Volta a ${dataCurta(new Date(r.proxima))}`;
    return `<li data-texto="${esc(semAcentos(`${p.q} ${p.a} ${p.e}`))}">
      ${pais ? imgBandeira(pais, bandeira ? "bandeira-media" : "bandeira-peq", bandeira ? "Bandeira" : "") : ""}
      <p class="q">${esc(p.q)}</p><p class="a">${esc(maiuscula(p.a))}</p>
      ${p.e ? `<p class="porque">${esc(p.e)}</p>` : ""}
      <p class="quando">${quando}</p></li>`;
  };
  const vazio = !lista.length;
  render(`
    ${migalhas(cat ? [["Início", "#/"], [nome, `#/area/${cat}`], ["Dominadas"]] : [["Início", "#/"], ["Dominadas"]])}
    <h1 class="titulo">${cat ? `Dominadas de ${esc(nome)}` : "As tuas dominadas"}</h1>
    <p class="sub">${vazio
      ? cat ? `Ainda não dominas nenhuma pergunta de ${esc(nome)}.` : "Ainda não dominas nenhuma pergunta."
      : `${cat ? `Dominas ${fmt(lista.length)} de ${fmt(BANCO.filter(p => p.cat === cat).length)} perguntas desta área.` : `Dominas ${fmt(lista.length)} de ${fmt(BANCO.length)} perguntas.`} Voltam de vez em quando para não as esqueceres.`}
      Uma pergunta fica dominada quando a acertas três vezes seguidas.</p>
    ${todas.length ? `<nav class="filtros" aria-label="Áreas">
      <a class="filtro" href="#/dominadas" ${!cat ? `aria-current="page"` : ""}>Todas (${fmt(todas.length)})</a>
      ${porArea.map(a => `<a class="filtro" href="#/dominadas/${a.id}" ${cat === a.id ? `aria-current="page"` : ""}>${esc(nomeCat(a.id))} (${fmt(a.n)})</a>`).join("")}
    </nav>` : ""}
    ${vazio
      ? `<div class="botoes" style="margin-top:28px"><button class="btn principal grande" type="button" id="comecar">${icone("play")}${cat ? `Fazer o quiz de ${esc(nome)}` : "Começar perguntas"}</button></div>`
      : `<div class="campo procurar-dominadas">
          <label for="procurar">Procurar</label>
          <input class="entrada" id="procurar" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-describedby="procurar-n">
          <p class="ajuda" id="procurar-n" aria-live="polite"></p>
        </div>
        ${(cat ? [cat] : porArea.map(a => a.id)).map(id => {
          const itens = lista.filter(p => p.cat === id);
          const ul = `<ul class="rever">${itens.map(itemHtml).join("")}</ul>`;
          return cat ? `<div class="grupo-dominadas">${ul}</div>`
            : `<section class="secao grupo-dominadas" aria-labelledby="hd-${id}">
                <h2 id="hd-${id}">${iconeCat(id)}${esc(nomeCat(id))} <span class="sub">${fmt(itens.length)}</span></h2>${ul}</section>`;
        }).join("")}`}`, { titulo: cat ? `Dominadas de ${nome}` : "Dominadas" });

  const b = document.getElementById("comecar");
  if (b) b.onclick = () => cat ? iniciarQuiz(cat, 10, nome) : iniciarQuiz(null, 15, "Treino do dia");
  const campoP = document.getElementById("procurar");
  if (!campoP) return;
  const info = document.getElementById("procurar-n");
  campoP.oninput = () => {
    const termos = semAcentos(campoP.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const sec of main.querySelectorAll(".grupo-dominadas")) {
      let visiveis = 0;
      for (const li of sec.querySelectorAll("li")) {
        const ok = termos.every(t => li.dataset.texto.includes(t));
        li.hidden = !ok;
        if (ok) visiveis++;
      }
      sec.hidden = !visiveis;
      n += visiveis;
    }
    info.textContent = termos.length ? (n ? plural(n, "pergunta encontrada", "perguntas encontradas") : "Nenhuma pergunta dominada tem essas palavras.") : "";
  };
}

// ---------- Conta ----------
function campo({ id, rotulo, tipo = "text", nome, auto, ajuda = "", extra = "" }) {
  return `<div class="campo">
    <label for="${id}">${rotulo}</label>
    <input class="entrada" id="${id}" name="${nome}" type="${tipo}" autocomplete="${auto}" ${ajuda ? `aria-describedby="${id}-ajuda"` : ""} ${extra}>
    ${ajuda ? `<p class="ajuda" id="${id}-ajuda">${ajuda}</p>` : ""}
  </div>`;
}
const CAMPO_NOME_CONTA = (id = "f-nome") => campo({ id, rotulo: "Nome", nome: "username", auto: "username",
  extra: `maxlength="20" required autocapitalize="none" spellcheck="false"` });

const CAMPO_EMAIL = (id = "f-email") => campo({ id, rotulo: "Email (opcional)", tipo: "email", nome: "email", auto: "email",
  ajuda: "Não serve para entrar: entras sempre com o nome. Fica na conta para te podermos ajudar se perderes o acesso.",
  extra: `maxlength="254" autocapitalize="none" spellcheck="false"` });
const emailOk = e => !e || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// Valida no navegador antes de enviar; devolve true se estiver tudo bem.
function validar(msg, regras) {
  for (const [input] of regras) input.removeAttribute("aria-invalid");
  for (const [input, ok, texto] of regras) {
    if (!ok) {
      msg.className = "erro"; msg.textContent = texto;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return false;
    }
  }
  return true;
}

async function submeter(form, msg, acao) {
  const botao = form.querySelector('[type="submit"]');
  msg.className = "erro"; msg.textContent = "";
  botao.disabled = true;
  try { await acao(); }
  catch (e) { msg.className = "erro"; msg.textContent = e.message; }
  if (document.body.contains(botao)) botao.disabled = false;
}

function ecraEntrar(registo) {
  render(`
    <h1 class="titulo">${registo ? "Criar conta" : "Entrar"}</h1>
    <p class="sub">${registo
      ? "Guarda o progresso na nuvem, entra no ranking e continua em qualquer dispositivo. O progresso que já tens neste navegador passa para a conta."
      : "Entra para recuperar o teu progresso em qualquer dispositivo."}</p>
    <form class="formulario" id="form" novalidate>
      ${CAMPO_NOME_CONTA()}
      ${campo({ id: "f-pass", rotulo: "Palavra-passe", tipo: "password", nome: "password",
        auto: registo ? "new-password" : "current-password", ajuda: registo ? "Pelo menos 6 caracteres." : "",
        extra: `minlength="6" required` })}
      ${registo ? CAMPO_EMAIL() : ""}
      <p class="erro" id="msg" role="alert"></p>
      <div class="botoes"><button class="btn principal grande" type="submit">${registo ? "Criar conta" : "Entrar"}</button></div>
      <div class="ligacoes">
        ${registo ? `<a class="link botao-texto" href="#/conta">Já tenho conta</a>`
                  : `<a class="link botao-texto" href="#/conta/criar">Criar conta</a><a class="link botao-texto" href="#/conta/recuperar">Esqueci-me da palavra-passe</a>`}
      </div>
    </form>`, { titulo: registo ? "Criar conta" : "Entrar" });
  const form = document.getElementById("form");
  form.onsubmit = ev => {
    ev.preventDefault();
    const iNome = document.getElementById("f-nome"), iPass = document.getElementById("f-pass");
    const msg = document.getElementById("msg");
    const iEmail = document.getElementById("f-email");
    const nome = iNome.value.trim(), password = iPass.value, email = iEmail ? iEmail.value.trim() : "";
    if (!validar(msg, [
      [iNome, nome.length >= 3 && nome.length <= 20, "Escreve um nome com 3 a 20 caracteres."],
      [iPass, password.length >= 6, "A palavra-passe tem de ter pelo menos 6 caracteres."],
      ...(iEmail ? [[iEmail, emailOk(email), "Esse email não parece completo. Confirma-o ou deixa o campo vazio."]] : []),
    ])) return;
    submeter(form, msg, async () => {
      let codigo = null;
      if (registo) {
        const r = await api("register", { method: "POST", body: { nome, password, email, estado } });
        conta = { token: r.token, nome: r.nome };
        codigo = r.codigo;
      } else {
        const r = await api("login", { method: "POST", body: { nome, password } });
        conta = { token: r.token, nome: r.nome };
        estado = juntar(estado, r.estado);
      }
      guardarConta(); guardar(); atualizarTopo();
      await enviarProgresso();
      if (codigo) ecraMostrarCodigo(codigo, true);
      else { irPara(""); anunciar(`Entraste como ${conta.nome}.`); }
      if (!registo) api("conta").then(i => { semCodigo = !i.tem_codigo; redesenharSeLivre(); }).catch(() => {});
    });
  };
}

// Mostra o código de recuperação (só aparece uma vez).
function ecraMostrarCodigo(codigo, contaNova = false) {
  semCodigo = false;
  render(`
    <h1 class="titulo">${contaNova ? "Conta criada" : "Novo código de recuperação"}</h1>
    <p class="sub">Guarda este código num sítio seguro: tira uma fotografia ou copia-o para as notas. Se te esqueceres da palavra-passe, é a única forma de recuperar a conta.</p>
    <div class="formulario">
      <p class="codigo" id="codigo-mostrado" translate="no">${esc(codigo)}</p>
      <div class="botoes"><button class="btn" type="button" id="copiar-codigo">${icone("copy")}Copiar código</button></div>
      <p class="sub">Não o vamos voltar a mostrar.${contaNova ? "" : " O código antigo deixou de funcionar."}</p>
      <div class="botoes"><button class="btn principal grande" type="button" id="ok">Já guardei o código</button></div>
    </div>`, { titulo: "Código de recuperação", sessao: true });
  document.getElementById("copiar-codigo").onclick = async ev => {
    const b = ev.currentTarget;
    try { await navigator.clipboard.writeText(codigo); b.innerHTML = `${icone("check")}Código copiado`; anunciar("Código copiado."); }
    catch (_) { b.textContent = "Seleciona o código e copia-o"; }
  };
  document.getElementById("ok").onclick = () => irPara("");
}

function ecraRecuperar() {
  render(`
    ${migalhas([["Entrar", "#/conta"], ["Recuperar conta"]])}
    <h1 class="titulo">Recuperar conta</h1>
    <p class="sub">Usa o código de recuperação que recebeste ao criar a conta para escolher uma palavra-passe nova.</p>
    <form class="formulario" id="form" novalidate>
      ${CAMPO_NOME_CONTA()}
      ${campo({ id: "f-codigo", rotulo: "Código de recuperação", nome: "one-time-code", auto: "one-time-code",
        ajuda: "12 letras e números, no formato XXXX-XXXX-XXXX.", extra: `autocapitalize="characters" spellcheck="false" required` })}
      ${campo({ id: "f-nova", rotulo: "Nova palavra-passe", tipo: "password", nome: "new-password", auto: "new-password",
        ajuda: "Pelo menos 6 caracteres.", extra: `minlength="6" required` })}
      <p class="erro" id="msg" role="alert"></p>
      <div class="botoes"><button class="btn principal grande" type="submit">Mudar a palavra-passe</button></div>
      <p class="sub pequeno">Perdeste também o código? Pede ajuda a quem gere o site.</p>
    </form>`, { titulo: "Recuperar conta" });
  const form = document.getElementById("form");
  form.onsubmit = ev => {
    ev.preventDefault();
    const iNome = document.getElementById("f-nome"), iCod = document.getElementById("f-codigo"), iNova = document.getElementById("f-nova");
    const msg = document.getElementById("msg");
    if (!validar(msg, [
      [iNome, iNome.value.trim().length >= 3, "Escreve o nome da tua conta."],
      [iCod, iCod.value.replace(/[^a-z0-9]/gi, "").length >= 12, "Escreve o código completo, com 12 letras e números."],
      [iNova, iNova.value.length >= 6, "A palavra-passe nova tem de ter pelo menos 6 caracteres."],
    ])) return;
    submeter(form, msg, async () => {
      const r = await api("recuperar", { method: "POST", body: { nome: iNome.value.trim(), codigo: iCod.value, nova: iNova.value } });
      conta = { token: r.token, nome: r.nome };
      estado = juntar(estado, r.estado);
      guardarConta(); guardar(); atualizarTopo();
      await enviarProgresso();
      ecraMostrarCodigo(r.codigo);
    });
  };
}

async function ecraMinhaConta() {
  const id = navId;
  render(`
    <h1 class="titulo" translate="no">${esc(conta.nome)}</h1>
    <p class="sub">O teu progresso fica guardado na nuvem e conta para o ranking. Podes entrar com esta conta em qualquer dispositivo.</p>
    <div id="aviso-codigo"></div>
    <div class="botoes" style="margin-top:24px" id="botoes-conta"><a class="btn" href="#/ranking">${icone("trophy")}Ver o ranking</a></div>

    <section class="bloco" aria-labelledby="h-pass">
      <h2 id="h-pass">Mudar a palavra-passe</h2>
      <form class="formulario" id="form-pass" novalidate style="margin-top:16px">
        <input type="text" name="username" autocomplete="username" value="${esc(conta.nome)}" hidden>
        ${campo({ id: "f-atual", rotulo: "Palavra-passe atual", tipo: "password", nome: "current-password", auto: "current-password", extra: "required" })}
        ${campo({ id: "f-nova", rotulo: "Nova palavra-passe", tipo: "password", nome: "new-password", auto: "new-password", ajuda: "Pelo menos 6 caracteres.", extra: `minlength="6" required` })}
        <p class="erro" id="msg-pass" role="alert"></p>
        <div class="botoes"><button class="btn" type="submit">Guardar a palavra-passe</button></div>
      </form>
    </section>

    <section class="bloco" aria-labelledby="h-email">
      <h2 id="h-email">Email</h2>
      <p class="sub" style="margin-top:8px" id="email-atual">Opcional. Continuas a entrar com o nome.</p>
      <form class="formulario" id="form-email" novalidate style="margin-top:16px">
        <input type="text" name="username" autocomplete="username" value="${esc(conta.nome)}" hidden>
        ${campo({ id: "f-email", rotulo: "Email", tipo: "email", nome: "email", auto: "email",
          ajuda: "Deixa vazio para apagar o email da conta.", extra: `maxlength="254" autocapitalize="none" spellcheck="false"` })}
        ${campo({ id: "f-pass-email", rotulo: "Palavra-passe", tipo: "password", nome: "current-password", auto: "current-password", extra: "required" })}
        <p class="erro" id="msg-email" role="alert"></p>
        <div class="botoes"><button class="btn" type="submit">Guardar o email</button></div>
      </form>
    </section>

    <section class="bloco" aria-labelledby="h-codigo">
      <h2 id="h-codigo">Código de recuperação</h2>
      <p class="sub" style="margin-top:8px">Gera um código novo se perdeste o antigo. O antigo deixa de funcionar.</p>
      <form class="formulario" id="form-codigo" novalidate style="margin-top:16px">
        <input type="text" name="username" autocomplete="username" value="${esc(conta.nome)}" hidden>
        ${campo({ id: "f-pass-codigo", rotulo: "Palavra-passe", tipo: "password", nome: "current-password", auto: "current-password", extra: "required" })}
        <p class="erro" id="msg-codigo" role="alert"></p>
        <div class="botoes"><button class="btn" type="submit">${icone("key")}Gerar código novo</button></div>
      </form>
    </section>

    <section class="bloco" aria-labelledby="h-sair">
      <h2 id="h-sair">Sair</h2>
      <p class="sub" style="margin-top:8px">O progresso fica guardado na tua conta.</p>
      <div class="botoes" style="margin-top:16px"><button class="btn" type="button" id="sair-conta">${icone("logout")}Sair da conta</button></div>
    </section>`, { titulo: "A tua conta" });

  document.getElementById("sair-conta").onclick = async () => {
    clearTimeout(syncTimer); await enviarProgresso().catch(() => {});
    api("logout", { method: "POST" }).catch(() => {});
    conta = null; semCodigo = false; guardarConta();
    irPara("");
    anunciar("Saíste da conta.");
  };
  const fp = document.getElementById("form-pass");
  fp.onsubmit = ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg-pass");
    const iAtual = document.getElementById("f-atual"), iNova = document.getElementById("f-nova");
    if (!validar(msg, [
      [iAtual, !!iAtual.value, "Escreve a palavra-passe atual."],
      [iNova, iNova.value.length >= 6, "A palavra-passe nova tem de ter pelo menos 6 caracteres."],
    ])) return;
    submeter(fp, msg, async () => {
      await api("conta/password", { method: "POST", body: { atual: iAtual.value, nova: iNova.value } });
      fp.reset();
      msg.className = "sucesso"; msg.textContent = "A palavra-passe foi alterada.";
    });
  };
  const mostrarEmail = email => {
    const el = document.getElementById("email-atual");
    if (el) el.innerHTML = email
      ? `Email da conta: <strong translate="no">${esc(email)}</strong>. Continuas a entrar com o nome.`
      : "Ainda não tens email na conta. É opcional: continuas a entrar com o nome.";
  };
  const fe = document.getElementById("form-email");
  fe.onsubmit = ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg-email");
    const iEmail = document.getElementById("f-email"), iPass = document.getElementById("f-pass-email");
    const email = iEmail.value.trim();
    if (!validar(msg, [
      [iEmail, emailOk(email), "Esse email não parece completo. Confirma-o."],
      [iPass, !!iPass.value, "Escreve a tua palavra-passe."],
    ])) return;
    submeter(fe, msg, async () => {
      const r = await api("conta/email", { method: "POST", body: { email, password: iPass.value } });
      iPass.value = "";
      mostrarEmail(r.email);
      msg.className = "sucesso"; msg.textContent = r.email ? "O email foi guardado." : "O email foi apagado da conta.";
    });
  };
  const fc = document.getElementById("form-codigo");
  fc.onsubmit = ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg-codigo");
    const iPass = document.getElementById("f-pass-codigo");
    if (!validar(msg, [[iPass, !!iPass.value, "Escreve a tua palavra-passe."]])) return;
    submeter(fc, msg, async () => {
      const r = await api("conta/codigo", { method: "POST", body: { password: iPass.value } });
      ecraMostrarCodigo(r.codigo);
    });
  };
  // Contas criadas antes desta funcionalidade ainda não têm código.
  try {
    const info = await api("conta");
    semCodigo = !info.tem_codigo;
    if (id === navId) {
      mostrarEmail(info.email);
      if (info.admin) document.getElementById("botoes-conta")?.insertAdjacentHTML("beforeend",
        `<a class="btn" href="#/admin">${icone("chart")}Estatísticas do site</a>`);
      const iEmail = document.getElementById("f-email");
      if (iEmail && !iEmail.value) iEmail.value = info.email || "";
    }
    const aviso = document.getElementById("aviso-codigo");
    if (id === navId && aviso && semCodigo) {
      aviso.innerHTML = `<div class="aviso">${icone("key")}<p><strong>A tua conta ainda não tem código de recuperação.</strong> Se te esqueceres da palavra-passe, não a vais conseguir recuperar. Gera um código mais abaixo.</p></div>`;
    }
  } catch (_) {}
}

// ---------- Estatísticas ----------
const ROTULO_CAIXA = ["A aprender", "Volta amanhã", "Volta em 3 dias", "Volta numa semana", "Volta em 16 dias", "Volta em 35 dias", "Volta em 90 dias"];
const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const dataCurta = d => `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;

function calcularEstatisticas() {
  let certas = 0, erradas = 0;
  const caixas = Array(INTERVALOS_DIAS.length).fill(0);
  const porCat = {};
  for (const id of Object.keys(CATEGORIAS)) porCat[id] = { certas: 0, erradas: 0 };
  const fracos = [];
  for (const [id, r] of Object.entries(estado.prog)) {
    const p = BANCO_POR_ID.get(id);
    if (!p) continue;
    certas += r.certas || 0; erradas += r.erradas || 0;
    caixas[Math.min(r.caixa || 0, caixas.length - 1)]++;
    porCat[p.cat].certas += r.certas || 0; porCat[p.cat].erradas += r.erradas || 0;
    if (r.erradas && (r.caixa || 0) < CAIXA_DOMINADA) fracos.push({ p, r, peso: r.erradas * 2 - (r.certas || 0) - (r.caixa || 0) });
  }
  fracos.sort((a, b) => b.peso - a.peso || b.r.erradas - a.r.erradas);

  // Revisões previstas para os próximos 14 dias (o índice 0 inclui as atrasadas).
  const meiaNoite = new Date(); meiaNoite.setHours(0, 0, 0, 0);
  const previsao = Array(14).fill(0);
  for (const r of Object.values(estado.prog)) {
    const i = Math.max(0, Math.floor((r.proxima - meiaNoite.getTime()) / DIA));
    if (i < 14) previsao[i]++;
  }
  const dias = estado.dias || {};
  const diasAtivos = Object.values(dias).filter(d => d.r > 0 || d.xp > 0).length;
  return { certas, erradas, respostas: certas + erradas, caixas, porCat, fracos, previsao, dias, diasAtivos };
}

function blocoCalendario(dias) {
  const SEMANAS = 26;
  const fim = new Date(hoje() + "T00:00:00Z");
  const segunda = d => (d.getUTCDay() + 6) % 7;   // 0 = segunda
  const inicio = new Date(fim.getTime() - ((SEMANAS - 1) * 7 + segunda(fim)) * DIA);
  const nivel = n => !n ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4;
  const celulas = [];
  const meses = [];
  let total = 0, ativos = 0;
  // Dias da sequência atual: contam como ativos mesmo antes de existir o registo diário.
  const daSequencia = new Set();
  if (estado.ultimoDia === hoje() || estado.ultimoDia === ontem()) {
    const u = new Date(estado.ultimoDia + "T00:00:00Z").getTime();
    for (let k = 0; k < (estado.streak || 0); k++) daSequencia.add(new Date(u - k * DIA).toISOString().slice(0, 10));
  }
  for (let t = inicio.getTime(), col = 0; t <= fim.getTime(); t += DIA) {
    const d = new Date(t);
    const chave = d.toISOString().slice(0, 10);
    const v = dias[chave];
    const n = v ? v.r : 0;
    const xpJogos = v && !n ? v.xp : 0;   // dias só com jogos (ex.: mapa), sem perguntas
    const semRegisto = !v && daSequencia.has(chave);
    total += n; if (n || xpJogos || semRegisto) ativos++;
    if (segunda(d) === 0 && d.getUTCDate() <= 7) meses.push({ col: Math.floor((t - inicio.getTime()) / DIA / 7), nome: MESES[d.getUTCMonth()] });
    const dica = n ? `${dataCurta(d)}: ${plural(n, "resposta", "respostas")}, ${pct(v.c, n)}% certas`
      : xpJogos ? `${dataCurta(d)}: ${fmt(xpJogos)} XP em jogos`
      : semRegisto ? `${dataCurta(d)}: jogaste (antes do registo diário)`
      : `${dataCurta(d)}: sem atividade`;
    celulas.push(`<span class="dia n${n ? nivel(n) : (xpJogos || semRegisto) ? 1 : 0}" data-dica="${dica}"></span>`);
  }
  const primeiro = Object.keys(dias).sort()[0];
  return `
    <figure class="grafico">
      <div class="calendario-scroll">
        <div class="calendario" role="img" aria-label="Calendário das últimas ${SEMANAS} semanas: ${plural(ativos, "dia", "dias")} com atividade e ${plural(total, "resposta", "respostas")}.">
          <div class="cal-meses" aria-hidden="true">${meses.map(m => `<span style="grid-column:${m.col + 1}">${m.nome}</span>`).join("")}</div>
          <div class="cal-dias" aria-hidden="true"><span style="grid-row:1">seg</span><span style="grid-row:3">qua</span><span style="grid-row:5">sex</span></div>
          <div class="cal-grelha">${celulas.join("")}</div>
        </div>
      </div>
      <figcaption class="legenda-grafico">
        <span>Menos</span><span class="dia n0"></span><span class="dia n1"></span><span class="dia n2"></span><span class="dia n3"></span><span class="dia n4"></span><span>Mais</span>
        ${primeiro ? `<span class="nota-grafico">Registo diário desde ${dataCurta(new Date(primeiro + "T00:00:00Z"))}.</span>` : ""}
      </figcaption>
    </figure>`;
}

function blocoPrevisao(previsao) {
  const max = Math.max(1, ...previsao);
  const nomeDia = i => {
    if (i === 0) return "Hoje";
    if (i === 1) return "Amanhã";
    const d = new Date(); d.setDate(d.getDate() + i);
    return `${DIAS_SEMANA[d.getDay()]} ${d.getDate()}`;
  };
  return `
    <figure class="grafico">
      <div class="barras" aria-hidden="true">
        ${previsao.map((n, i) => `<div class="coluna" data-dica="${nomeDia(i)}: ${plural(n, "pergunta", "perguntas")}${i === 0 ? " (inclui as atrasadas)" : ""}">
          ${n && (i === 0 || n === max) ? `<span class="valor">${fmt(n)}</span>` : ""}
          <span class="barra-v${i === 0 ? " hoje" : ""}" style="height:${n ? Math.max(4, n / max * 100) : 0}%"></span>
        </div>`).join("")}
      </div>
      <div class="eixo" aria-hidden="true">${previsao.map((_, i) => `<span>${i % 2 === 0 ? nomeDia(i).split(" ")[0] : ""}</span>`).join("")}</div>
      <details class="tabela-grafico"><summary>Ver em tabela</summary>
        <table class="tabela"><thead><tr><th scope="col">Dia</th><th class="n" scope="col">Perguntas</th></tr></thead>
        <tbody>${previsao.map((n, i) => `<tr><td>${nomeDia(i)}</td><td class="n">${fmt(n)}</td></tr>`).join("")}</tbody></table>
      </details>
    </figure>`;
}

function blocoMemoria(caixas) {
  const total = caixas.reduce((a, b) => a + b, 0);
  if (!total) return `<p class="sub">Ainda não respondeste a nenhuma pergunta.</p>`;
  return `
    <figure class="grafico">
      <div class="memoria" role="img" aria-label="${caixas.map((n, i) => `${ROTULO_CAIXA[i]}: ${n}`).join(", ")}.">
        ${caixas.map((n, i) => n ? `<span class="seg c${i}" style="flex-grow:${n}" data-dica="${ROTULO_CAIXA[i]}: ${plural(n, "pergunta", "perguntas")} (${pct(n, total)}%)"></span>` : "").join("")}
      </div>
      <ul class="legenda-memoria">
        ${caixas.map((n, i) => `<li><span class="amostra c${i}" aria-hidden="true"></span><span>${ROTULO_CAIXA[i]}</span><span class="num">${fmt(n)}</span></li>`).join("")}
      </ul>
    </figure>`;
}

function ecraEstatisticas() {
  const e = calcularEstatisticas();
  const g = progressoCat(null);
  const lic = LICOES.filter(licaoFeita).length;
  if (!e.respostas) {
    render(`
      <h1 class="titulo">As tuas estatísticas</h1>
      <p class="sub">Ainda não há nada para mostrar. Responde a algumas perguntas e volta aqui para veres o teu progresso, a tua memória e os teus pontos fracos.</p>
      <div class="botoes" style="margin-top:28px"><button class="btn principal grande" type="button" id="comecar">${icone("play")}Começar perguntas</button></div>`,
      { titulo: "Estatísticas" });
    document.getElementById("comecar").onclick = () => iniciarQuiz(null, 15, "Treino do dia");
    return;
  }
  const areas = Object.entries(CATEGORIAS).map(([id, c]) => {
    const pc = progressoCat(id), x = e.porCat[id], n = x.certas + x.erradas;
    return { id, nome: c.nome, dominadas: pc.dominadas, total: pc.total, respostas: n, acerto: pct(x.certas, n), pct: pc.pct };
  });
  const comDados = areas.filter(a => a.respostas >= 10).sort((a, b) => b.acerto - a.acerto);
  const forte = comDados[0], fraca = comDados.length > 1 ? comDados[comDados.length - 1] : null;
  const ativo = estado.ultimoDia === hoje() || estado.ultimoDia === ontem();
  const numeros = [
    ["Respostas", fmt(e.respostas)],
    ["Acerto", `${pct(e.certas, e.respostas)}%`],
    ["Dominadas", `${fmt(g.dominadas)}<small> de ${fmt(g.total)}</small>`],
    ["Sequência", `${fmt(ativo ? estado.streak : 0)}<small> ${(ativo ? estado.streak : 0) === 1 ? "dia" : "dias"}</small>`],
    ["Melhor sequência", `${fmt(Math.max(estado.melhor || 0, estado.streak || 0))}<small> dias</small>`],
    ["Lições", `${fmt(lic)}<small> de ${fmt(LICOES.length)}</small>`],
  ];
  render(`
    <h1 class="titulo">As tuas estatísticas</h1>
    <p class="sub">${forte ? `O teu ponto forte é ${esc(forte.nome)}, com ${forte.acerto}% de acerto.${fraca && fraca.id !== forte.id ? ` Onde mais erras é em ${esc(fraca.nome)} (${fraca.acerto}%).` : ""}` : "Responde a mais perguntas para descobrires os teus pontos fortes."}</p>

    <dl class="numeros">${numeros.map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join("")}</dl>
    ${g.dominadas ? `<p class="pequeno" style="margin-top:16px"><a class="link" href="#/dominadas">${icone("circle-check")} Ver as ${fmt(g.dominadas)} perguntas que dominas</a></p>` : ""}

    <section class="secao" aria-labelledby="h-atividade">
      <h2 id="h-atividade">Atividade</h2>
      <p class="sub pequeno">Cada quadrado é um dia. Quanto mais claro, mais perguntas respondeste.</p>
      ${blocoCalendario(e.dias)}
    </section>

    <section class="secao" aria-labelledby="h-previsao">
      <h2 id="h-previsao">Revisões nos próximos 14 dias</h2>
      <p class="sub pequeno">Quantas perguntas vão voltar em cada dia, para não as esqueceres.</p>
      ${blocoPrevisao(e.previsao)}
    </section>

    <section class="secao" aria-labelledby="h-memoria">
      <h2 id="h-memoria">A força da tua memória</h2>
      <p class="sub pequeno">Cada vez que acertas, a pergunta volta mais tarde. Quanto mais à direita, mais firme está na memória.</p>
      ${blocoMemoria(e.caixas)}
    </section>

    <section class="secao" aria-labelledby="h-areas-e">
      <h2 id="h-areas-e">Por área</h2>
      <table class="tabela tabela-areas">
        <caption class="so-leitor">Desempenho por área</caption>
        <thead><tr><th scope="col">Área</th><th class="n" scope="col">Dominadas</th><th class="n" scope="col">Acerto</th></tr></thead>
        <tbody>${areas.map(a => `<tr><th scope="row"><a href="#/area/${a.id}">${esc(a.nome)}</a>${barra(a.pct)}</th>
          <td class="n">${a.dominadas ? `<a class="link" href="#/dominadas/${a.id}">${fmt(a.dominadas)}</a>` : "0"} <span class="sub">de ${fmt(a.total)}</span></td>
          <td class="n">${a.respostas ? `${a.acerto}%` : `<span class="sub">sem dados</span>`}</td></tr>`).join("")}</tbody>
      </table>
    </section>

    <section class="secao" aria-labelledby="h-fracos">
      <h2 id="h-fracos">Pontos fracos</h2>
      ${e.fracos.length ? `
        <p class="sub pequeno">As perguntas que mais te custam e ainda não dominas.</p>
        <div class="botoes" style="margin-top:16px"><button class="btn principal grande" type="button" id="treinar-fracos">${icone("dumbbell")}Treinar os pontos fracos (${fmt(Math.min(e.fracos.length, 15))})</button></div>
        <ul class="rever">${e.fracos.slice(0, 8).map(({ p, r }) => `<li><p class="q">${esc(p.q)}</p><p class="a">${esc(maiuscula(p.a))}</p>
          <p class="porque">Erraste ${plural(r.erradas, "vez", "vezes")}${r.certas ? `, acertaste ${plural(r.certas, "vez", "vezes")}` : ""}.</p></li>`).join("")}</ul>`
        : `<p class="sub">Não tens pontos fracos neste momento. Tudo o que erraste já foi corrigido.</p>`}
    </section>`, { titulo: "Estatísticas" });
  const tf = document.getElementById("treinar-fracos");
  if (tf) tf.onclick = treinarPontosFracos;
}

function treinarPontosFracos() {
  const lista = calcularEstatisticas().fracos.slice(0, 15).map(f => f.p);
  if (!lista.length) return irPara("estatisticas");
  novaSessao({ nome: "Pontos fracos", modo: "pontos-fracos", perguntas: baralhar(lista), recomecar: treinarPontosFracos });
  mostrarPergunta();
}

// Dica que segue o rato nos gráficos (a mesma informação está em texto para leitores de ecrã).
const dica = document.createElement("div");
dica.className = "dica-grafico";
dica.setAttribute("aria-hidden", "true");
document.body.appendChild(dica);
main.addEventListener("pointerover", e => {
  const alvo = e.target.closest && e.target.closest("[data-dica]");
  if (!alvo) { dica.classList.remove("visivel"); return; }
  dica.textContent = alvo.dataset.dica;
  const r = alvo.getBoundingClientRect();
  dica.classList.add("visivel");
  const w = dica.offsetWidth;
  dica.style.left = `${Math.min(window.innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2))}px`;
  dica.style.top = `${Math.max(8, r.top - dica.offsetHeight - 8)}px`;
});
main.addEventListener("pointerleave", () => dica.classList.remove("visivel"));
window.addEventListener("scroll", () => dica.classList.remove("visivel"), { passive: true });

// ---------- Ranking ----------
const VISTAS_RANKING = [
  ["semana", "Esta semana", "Esta semana. O ranking semanal recomeça todas as segundas-feiras."],
  ["xp", "XP total", "De sempre, por XP total."],
  ["dominadas", "Dominadas", "De sempre, por perguntas dominadas."],
  ["streak", "Sequência", "De sempre, por dias seguidos."],
];

function ecraRanking() {
  render(`
    <h1 class="titulo">Ranking</h1>
    <p class="sub">${conta ? `Estás a jogar como <strong translate="no">${esc(conta.nome)}</strong>.` : `<a class="link" href="#/conta/criar">Cria uma conta</a> para apareceres aqui.`}</p>
    <div class="separadores" role="group" aria-label="Ordenar o ranking">
      ${VISTAS_RANKING.map(([k, t]) => `<button class="separador" type="button" data-o="${k}" aria-pressed="${k === "semana"}">${t}</button>`).join("")}
    </div>
    <div id="lista" aria-live="polite" aria-busy="true"><p class="sub">A carregar…</p></div>`, { titulo: "Ranking" });
  main.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    main.querySelectorAll("[data-o]").forEach(x => x.setAttribute("aria-pressed", x === b));
    carregarRanking(b.dataset.o);
  });
  carregarRanking("semana");
}

async function carregarRanking(vista) {
  const id = navId;
  const lista = () => id === navId ? document.getElementById("lista") : null;
  const l0 = lista();
  if (!l0) return;
  l0.setAttribute("aria-busy", "true");
  l0.innerHTML = `<p class="sub">A carregar…</p>`;
  if (conta && syncTimer) { clearTimeout(syncTimer); await enviarProgresso(); }
  const semanal = vista === "semana";
  const legenda = VISTAS_RANKING.find(v => v[0] === vista)[2];
  try {
    const { top } = await api(semanal ? "leaderboard?periodo=semana" : "leaderboard?ordem=" + vista);
    const el = lista();
    if (!el) return;
    el.removeAttribute("aria-busy");
    if (main.querySelector('[aria-pressed="true"]')?.dataset.o !== vista) return;
    if (!top.length) {
      el.innerHTML = `<p class="sub">${semanal ? "Ninguém jogou ainda esta semana. Joga agora e fica em primeiro." : "Ainda não há ninguém no ranking. Sê o primeiro."}</p>`;
      return;
    }
    const eu = conta?.nome.toLowerCase();
    el.innerHTML = `<table class="tabela">
      <caption>${legenda}</caption>
      <thead><tr><th class="pos" scope="col"><span class="so-leitor">Posição</span></th><th scope="col">Nome</th>
        <th class="n" scope="col">${semanal ? "XP da semana" : "XP"}</th><th class="n" scope="col">Dominadas</th>
        <th class="n esconder" scope="col">Respostas</th><th class="n" scope="col">Sequência</th></tr></thead>
      <tbody>${top.map((u, i) => `<tr class="${i < 3 ? "topo3" : ""} ${eu && u.nome.toLowerCase() === eu ? "eu" : ""}">
        <td class="pos">${i + 1}</td><td translate="no">${esc(u.nome)}${eu && u.nome.toLowerCase() === eu ? `<span class="so-leitor"> (tu)</span>` : ""}</td>
        <td class="n">${fmt(semanal ? u.xp_semana : u.xp)}</td><td class="n">${fmt(u.dominadas)}</td>
        <td class="n esconder">${fmt(u.respostas)}</td><td class="n">${fmt(u.streak)}</td></tr>`).join("")}</tbody></table>`;
  } catch (e) {
    const el = lista();
    if (!el) return;
    el.removeAttribute("aria-busy");
    el.innerHTML = `<p class="erro" role="alert">Não foi possível carregar o ranking. ${esc(e.message)}</p>`;
  }
}

// ---------- Desafios entre amigos ----------
const CHAVE_NOME = "mestre-cg-nome";
const PERGUNTAS_DESAFIO = 10;

function nomeGuardado() {
  if (conta) return conta.nome;
  try { return localStorage.getItem(CHAVE_NOME) || ""; } catch (_) { return ""; }
}
function lembrarNome(nome) {
  try { localStorage.setItem(CHAVE_NOME, nome); } catch (_) {}
}
const campoNomeDesafio = () => conta ? "" : campo({ id: "f-nome-desafio", rotulo: "O teu nome", nome: "nickname", auto: "nickname",
  ajuda: "É assim que apareces no placar.", extra: `maxlength="20" value="${esc(nomeGuardado())}" placeholder="Por exemplo, Rita…" required` });
function lerNome(msg) {
  if (conta) return conta.nome;
  const input = document.getElementById("f-nome-desafio");
  const nome = (input?.value || "").trim();
  if (!validar(msg, [[input, nome.length >= 3 && nome.length <= 20, "Escreve um nome com 3 a 20 caracteres."]])) return null;
  lembrarNome(nome);
  return nome;
}
const linkDesafio = id => `${location.origin}${location.pathname}?d=${id}`;
const nomeTema = cat => cat && CATEGORIAS[cat] ? CATEGORIAS[cat].nome : "Tudo misturado";

function ecraCriarDesafio() {
  render(`
    <h1 class="titulo">Desafiar um amigo</h1>
    <p class="sub">Escolhe um tema e recebes um link. Tu e quem o abrir respondem às mesmas ${PERGUNTAS_DESAFIO} perguntas. Ganha quem acertar mais; em caso de empate, ganha quem for mais rápido.</p>
    <form class="formulario largo" id="form" novalidate>
      <fieldset class="campo">
        <legend>Tema</legend>
        <div class="escolhas">
          <label class="escolha"><input type="radio" name="tema" value="" checked><span>${icone("shuffle")}Tudo misturado</span></label>
          ${Object.entries(CATEGORIAS).map(([id, c]) => `<label class="escolha"><input type="radio" name="tema" value="${id}"><span>${iconeCat(id)}${esc(c.nome)}</span></label>`).join("")}
        </div>
      </fieldset>
      <div style="max-width:28rem">${campoNomeDesafio()}</div>
      <p class="erro" id="msg" role="alert"></p>
      <div class="botoes"><button class="btn principal grande" type="submit">${icone("swords")}Criar desafio</button></div>
    </form>`, { titulo: "Desafiar um amigo" });
  const form = document.getElementById("form");
  form.onsubmit = ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg");
    const nome = lerNome(msg);
    if (!nome) return;
    const cat = new FormData(form).get("tema") || "";
    const lista = baralhar(cat ? BANCO.filter(p => p.cat === cat) : BANCO).slice(0, PERGUNTAS_DESAFIO);
    submeter(form, msg, async () => {
      const { id } = await api("desafio", { method: "POST", body: { nome, cat: cat || null, perguntas: lista.map(p => ({ id: p.id, opcoes: opcoesPara(p) })) } });
      ecraDesafioCriado(id, cat);
    });
  };
}

function blocoPartilha(id) {
  const link = linkDesafio(id);
  const texto = `Desafio-te no ${MARCA}. Consegues bater-me? ${link}`;
  return `
    <div class="campo" style="margin-top:24px">
      <label for="link-desafio">Link do desafio</label>
      <div class="link-partilha">
        <input class="entrada" id="link-desafio" readonly value="${esc(link)}">
        <button class="btn" type="button" id="copiar">${icone("copy")}Copiar link</button>
      </div>
    </div>
    <div class="botoes" style="margin-top:12px">
      ${navigator.share ? `<button class="btn" type="button" id="partilhar">${icone("share")}Partilhar</button>` : ""}
      <a class="btn" href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">${icone("message")}Enviar por WhatsApp</a>
    </div>`;
}
function ligarPartilha(id) {
  const link = linkDesafio(id);
  document.getElementById("copiar").onclick = async ev => {
    const b = ev.currentTarget;
    try { await navigator.clipboard.writeText(link); }
    catch (_) { const i = document.getElementById("link-desafio"); i.select(); try { document.execCommand("copy"); } catch (_) {} }
    b.innerHTML = `${icone("check")}Link copiado`;
    anunciar("Link copiado.");
  };
  const p = document.getElementById("partilhar");
  if (p) p.onclick = () => navigator.share({ title: MARCA, text: "Desafio-te. Consegues bater-me?", url: link }).catch(() => {});
}

function ecraDesafioCriado(id, cat) {
  marcar("desafios", "+1");
  verificarConquistas();
  guardar();
  render(`
    <h1 class="titulo">Desafio criado</h1>
    <p class="sub">${PERGUNTAS_DESAFIO} perguntas, tema ${esc(nomeTema(cat))}. Envia o link a quem quiseres desafiar. Podes enviá-lo a várias pessoas: ficam todas no mesmo placar.</p>
    ${blocoPartilha(id)}
    <div class="botoes" style="margin-top:32px"><button class="btn principal grande" type="button" id="jogar">${icone("play")}Jogar a minha vez</button></div>`,
    { titulo: "Desafio criado", sessao: true });
  ligarPartilha(id);
  document.getElementById("jogar").onclick = () => { comecarDesafioJa = id; irPara("desafio/" + encodeURIComponent(id)); };
}

async function ecraDesafio(id, comecarJa = false) {
  const nav = navId;
  render(`<h1 class="titulo">Desafio</h1><p class="sub" role="status" style="margin-top:12px">A carregar o desafio…</p>`, { titulo: "Desafio" });
  let dados;
  try { dados = await api("desafio/" + encodeURIComponent(id)); }
  catch (e) {
    if (nav !== navId) return;
    render(`
      <h1 class="titulo">${e.status === 404 ? "Não encontrámos este desafio" : "Não foi possível abrir o desafio"}</h1>
      <p class="sub">${e.status === 404 ? "O link pode estar incompleto." : esc(e.message)}</p>
      <div class="botoes" style="margin-top:28px"><a class="btn principal grande" href="#/">Ir para o início</a></div>`, { titulo: "Desafio" });
    return;
  }
  if (nav !== navId) return;
  const { desafio, resultados } = dados;
  const eu = nomeGuardado().toLowerCase();
  if (eu && resultados.some(r => r.nome.toLowerCase() === eu)) return ecraResultadosDesafio(desafio, resultados);

  const perguntas = desafio.perguntas.map(q => BANCO_POR_ID.get(q.id) && { ...BANCO_POR_ID.get(q.id), opcoesFixas: q.opcoes }).filter(Boolean);
  const comecar = () => {
    novaSessao({ desafio, modo: ehDiario(desafio) ? "diario" : "desafiar", nome: ehDiario(desafio) ? "Desafio do dia" : `Desafio de ${desafio.criador}`, perguntas });
    mostrarPergunta();
  };
  if (comecarJa && nomeGuardado()) return comecar();
  render(`
    <h1 class="titulo">${ehDiario(desafio) ? "Desafio do dia" : `<span translate="no">${esc(desafio.criador)}</span> desafia-te`}</h1>
    <p class="sub">${ehDiario(desafio) ? "As mesmas perguntas para toda a gente, hoje. " : ""}${plural(perguntas.length, "pergunta", "perguntas")}, tema ${esc(nomeTema(desafio.cat))}. Ganha quem acertar mais; em caso de empate, quem responder mais depressa. Só tens uma tentativa.</p>
    ${resultados.length ? `<p class="sub" style="margin-top:8px">Já jogaram: <span translate="no">${esc(listaPt(resultados.map(r => r.nome)))}</span>.</p>` : ""}
    <form class="formulario" id="form" novalidate>
      ${campoNomeDesafio()}
      <p class="erro" id="msg" role="alert"></p>
      <div class="botoes"><button class="btn principal grande" type="submit">${icone("swords")}Aceitar o desafio</button></div>
    </form>`, { titulo: `Desafio de ${desafio.criador}` });
  document.getElementById("form").onsubmit = ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg");
    const nome = lerNome(msg);
    if (!nome) return;
    if (resultados.some(r => r.nome.toLowerCase() === nome.toLowerCase())) {
      const i = document.getElementById("f-nome-desafio");
      validar(msg, [[i || document.body, false, "Alguém com esse nome já jogou este desafio. Escolhe outro nome."]]);
      return;
    }
    comecar();
  };
}

async function terminarDesafio(s) {
  sessao = null;
  const { desafio, certas, perguntas, tempo, erros } = s;
  if (ehDiario(desafio)) {
    const d = desafio.id.slice(1);
    estado.diario = { dia: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`, certas, total: perguntas.length };
    marcar("diarios", "+1");
    guardar();
  }
  render(`<h1 class="titulo">${fmt(certas)} de ${fmt(perguntas.length)}</h1><p class="sub" role="status" style="margin-top:12px">A enviar o resultado…</p>`,
    { titulo: "Desafio", sessao: true });
  try {
    const r = await api(`desafio/${desafio.id}/resultado`, { method: "POST", body: { nome: nomeGuardado(), certas, total: perguntas.length, tempo_ms: tempo } });
    ecraResultadosDesafio(desafio, r.resultados, r.jaJogou ? null : { certas, total: perguntas.length, tempo }, erros);
  } catch (e) {
    render(`
      <h1 class="titulo">${fmt(certas)} de ${fmt(perguntas.length)}</h1>
      <p class="erro" role="alert" style="margin-top:12px">Não foi possível guardar o resultado. ${esc(e.message)}</p>
      <div class="botoes" style="margin-top:24px"><button class="btn principal grande" type="button" id="tentar">${icone("refresh")}Tentar outra vez</button></div>`,
      { titulo: "Desafio", sessao: true });
    document.getElementById("tentar").onclick = () => terminarDesafio(s);
  }
}

function ecraResultadosDesafio(desafio, resultados, meu = null, erros = []) {
  const eu = nomeGuardado().toLowerCase();
  const pos = resultados.findIndex(r => r.nome.toLowerCase() === eu);
  if (pos === 0 && resultados.length > 1 && !(estado.marcos?.vitorias || []).includes(desafio.id)) {
    marcar("vitorias", desafio.id);
    verificarConquistas();
    guardar();
  }
  const tituloR = pos === 0 && resultados.length > 1 ? "Estás a ganhar" : pos === 0 ? "Fizeste o primeiro resultado" : pos > 0 ? `Estás em ${pos + 1}.º lugar` : "Resultados";
  render(`
    <div class="resultado">
      <p class="sub">${ehDiario(desafio) ? `Desafio do dia, ${dataCurta(new Date(desafio.id.slice(1).replace(/(\d{4})(\d\d)(\d\d)/, "$1-$2-$3") + "T00:00:00Z"))}` : `Desafio de <span translate="no">${esc(desafio.criador)}</span>, tema ${esc(nomeTema(desafio.cat))}`}</p>
      <h1 class="titulo" style="margin-top:8px">${tituloR}</h1>
      ${meu ? `<p class="resultado-num" style="margin-top:20px">${fmt(meu.certas)} <small>de ${fmt(meu.total)} em ${fmtTempo(meu.tempo)}</small></p>` : ""}
      <table class="tabela" style="margin-top:28px">
        <caption>Placar</caption>
        <thead><tr><th class="pos" scope="col"><span class="so-leitor">Posição</span></th><th scope="col">Nome</th><th class="n" scope="col">Certas</th><th class="n" scope="col">Tempo</th></tr></thead>
        <tbody>${resultados.map((r, i) => `<tr class="${i < 3 ? "topo3" : ""} ${r.nome.toLowerCase() === eu ? "eu" : ""}">
          <td class="pos">${i + 1}</td><td translate="no">${esc(r.nome)}${r.nome.toLowerCase() === eu ? `<span class="so-leitor"> (tu)</span>` : ""}</td>
          <td class="n">${fmt(r.certas)} de ${fmt(r.total)}</td><td class="n">${fmtTempo(r.tempo_ms)}</td></tr>`).join("")}</tbody>
      </table>
      <div class="botoes">
        <button class="btn" type="button" id="atualizar">${icone("refresh")}Atualizar o placar</button>
        <a class="btn" href="#/desafiar">${icone("swords")}Criar outro desafio</a>
        <a class="btn" href="#/">Início</a>
      </div>
      <section class="secao" aria-labelledby="h-mais">
        <h2 id="h-mais">Desafia mais alguém</h2>
        ${blocoPartilha(desafio.id)}
      </section>
      ${listaRever(erros)}
    </div>`, { titulo: `Desafio de ${desafio.criador}`, sessao: true });
  ligarPartilha(desafio.id);
  document.getElementById("atualizar").onclick = () => ecraDesafio(desafio.id);
}

// ---------- Teclado ----------
document.addEventListener("keydown", e => {
  if (!sessao || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
  const emControlo = !!(t.closest && t.closest("button, a"));

  if (sessao.tipo === "estudo") {
    if (e.key === "Escape") { e.preventDefault(); document.getElementById("voltar")?.click(); }
    return;
  }
  if (e.key === "Escape") { e.preventDefault(); return terminarSessao(); }

  if (sessao.tipo === "cartoes") {
    if ((e.key === " " || e.key === "Enter") && !emControlo) { e.preventDefault(); virarCartao(); }
    else if (sessao.virado && (e.key === "1" || e.key === "2")) { e.preventDefault(); marcarCartao(e.key === "2"); }
    return;
  }

  if (!document.querySelector(".opcao")) return;
  if (!sessao.respondida && /^[1-4]$/.test(e.key) && +e.key <= sessao.opcoes.length) { e.preventDefault(); responder(+e.key - 1); }
  else if (sessao.respondida && e.key === "Enter" && !emControlo && document.getElementById("seguinte")) { e.preventDefault(); avancar(); }
});

// Clicar num link para o ecrã onde já estás volta a desenhá-lo; o "Saltar para o conteúdo" não muda o hash.
document.addEventListener("click", e => {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest("a[href^='#']");
  if (!a) return;
  const href = a.getAttribute("href");
  if (href === "#conteudo") { e.preventDefault(); main.focus(); return; }
  if (href.startsWith("#/") && href === (location.hash || "#/")) { e.preventDefault(); rota(); }
});

window.addEventListener("hashchange", () => {
  if (location.hash && !location.hash.startsWith("#/")) return;
  rota();
});

document.getElementById("btn-reset").onclick = () => {
  const aviso = conta ? "Apagar todo o progresso, também na nuvem? Isto não pode ser desfeito." : "Apagar todo o progresso? Isto não pode ser desfeito.";
  if (confirm(aviso)) {
    estado = { prog: {}, xp: 0, streak: 0, ultimoDia: null };
    guardar(); atualizarTopo(); irPara("");
    anunciar("O progresso foi apagado.");
  }
};

// Ao sair da página, envia o que faltar.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && conta && syncTimer) {
    clearTimeout(syncTimer);
    syncTimer = null;
    estado.areas = resumoAreas();
    const corpo = JSON.stringify({ estado });
    // O keepalive (o pedido acaba mesmo que a página feche) só aceita até 64 KB. Acima disso vai um pedido
    // normal, que acaba quase sempre ao mudar de separador; se não acabar, segue na próxima visita.
    const keepalive = new Blob([corpo]).size < 60000;
    fetch("/api/progress", { method: "PUT", keepalive, headers: { "content-type": "application/json", authorization: "Bearer " + conta.token }, body: corpo }).catch(() => {});
  }
});

// Uma imagem que não carrega (ex.: sem internet) desaparece em vez de ficar partida.
main.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.hidden = true; }, true);

// ---------- Mudança de domínio ----------
// Quando o site passar para um domínio próprio, escreve-o aqui (ex.: "mestrecg.pt") e publica.
// Quem abrir o endereço antigo é levado para o novo com o progresso, a sessão e o nome do navegador:
// o navegador guarda os dados por endereço, e sem isto quem joga sem conta começava do zero.
const DOMINIO_NOVO = "";
const CHAVE_MUDOU = "mestre-cg-mudou";

function enderecoAntigo() {
  const h = location.hostname;
  if (!DOMINIO_NOVO || h === DOMINIO_NOVO || h === "www." + DOMINIO_NOVO) return false;
  if (h === "localhost" || h === "127.0.0.1") return false;
  // Pré-visualizações do Cloudflare (abc123.projeto.pages.dev) ficam onde estão, para se poder testar.
  if (h.endsWith(".pages.dev") && h.split(".").length > 3) return false;
  return true;
}

async function mudarDeDominio() {
  const destino = `https://${DOMINIO_NOVO}${location.pathname}${location.search}`;
  const ir = (extra = "") => location.replace(destino + (extra || location.hash));
  let mudou = false;
  try { mudou = localStorage.getItem(CHAVE_MUDOU) === "1"; } catch (_) {}
  const temDados = Object.keys(estado.prog).length || conta || nomeGuardado();
  if (mudou || !temDados) return ir();
  render(`<h1 class="titulo">O site mudou de endereço</h1>
    <p class="sub">A levar o teu progresso para <strong translate="no">${esc(DOMINIO_NOVO)}</strong>…</p>`, { titulo: "Mudança de endereço" });
  try {
    let nome = "";
    try { nome = localStorage.getItem(CHAVE_NOME) || ""; } catch (_) {}
    const { id } = await api("transferencia", { method: "POST", body: { dados: { estado, conta, nome } } });
    try { localStorage.setItem(CHAVE_MUDOU, "1"); } catch (_) {}
    const volta = location.hash && location.hash.startsWith("#/") ? location.hash.slice(2) : "";
    ir(`#/importar/${encodeURIComponent(id)}${volta ? "/" + encodeURIComponent(volta) : ""}`);
  } catch (_) {
    // Sem ligação: fica aqui com tudo guardado e tenta outra vez na próxima visita.
    render(`<h1 class="titulo">O site mudou de endereço</h1>
      <p class="sub">Não foi possível levar o progresso agora. Volta a abrir esta página quando tiveres internet; o teu progresso continua guardado aqui.</p>
      <div class="botoes"><button class="btn principal grande" type="button" id="tentar">Tentar outra vez</button></div>`, { titulo: "Mudança de endereço" });
    document.getElementById("tentar").onclick = () => mudarDeDominio();
  }
}

// No domínio novo: vai buscar o que veio do antigo e junta ao que já houver aqui.
async function importarDoDominioAntigo(id, volta) {
  history.replaceState(null, "", location.pathname + location.search + "#/" + (volta || ""));
  try {
    const { dados } = await api("transferencia/" + encodeURIComponent(id));
    // Se aqui já há outra conta com sessão, o progresso da conta antiga fica nela (na nuvem) e não se mistura.
    const outraConta = conta && dados.conta && dados.conta.nome.toLowerCase() !== conta.nome.toLowerCase();
    if (!conta && dados.conta?.token) { conta = { token: dados.conta.token, nome: dados.conta.nome }; guardarConta(); }
    if (dados.estado && !outraConta) { estado = juntar(estado, dados.estado); verificarConquistas({ silencioso: true }); guardar(); }
    let nomeAqui = "";
    try { nomeAqui = localStorage.getItem(CHAVE_NOME) || ""; } catch (_) {}
    if (dados.nome && !nomeAqui) lembrarNome(dados.nome);
    atualizarTopo();
    anunciar("O teu progresso veio contigo para o endereço novo.");
  } catch (_) {}
}

// ---------- Arranque ----------
const importacao = partesRota()[0] === "importar" ? partesRota() : null;
if (enderecoAntigo()) mudarDeDominio();
else (async () => {
if (importacao) await importarDoDominioAntigo(importacao[1], importacao[2]);
atualizarBotaoConta();
atualizarTopo();
// Links antigos de desafio (?d=ID) passam a #/desafio/ID.
const desafioNoLink = new URLSearchParams(location.search).get("d");
if (desafioNoLink) history.replaceState(null, "", location.pathname + "#/desafio/" + encodeURIComponent(desafioNoLink));
rota();
silencioso = false;
verificarConquistas();
carregarDaNuvem();
})();

// Funcionar sem internet e poder instalar como app.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
let pedidoInstalar = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  pedidoInstalar = e;
  if (document.getElementById("btn-instalar")) return;
  document.getElementById("btn-reset").insertAdjacentHTML("beforebegin",
    `<button class="botao-texto" type="button" id="btn-instalar">Instalar como app</button>`);
  document.getElementById("btn-instalar").onclick = async () => {
    if (!pedidoInstalar) return;
    pedidoInstalar.prompt();
    await pedidoInstalar.userChoice.catch(() => {});
    pedidoInstalar = null;
    document.getElementById("btn-instalar")?.remove();
  };
});
window.addEventListener("appinstalled", () => document.getElementById("btn-instalar")?.remove());
