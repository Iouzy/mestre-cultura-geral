// =====================================================================
//  MESTRE DA CULTURA GERAL — lógica da app
//  Repetição espaçada (sistema de Leitner): cada pergunta tem uma "caixa".
//  Acertas → sobe de caixa e volta mais tarde. Erras → volta à caixa 0.
// =====================================================================

const BANCO = construirBanco();
const INTERVALOS_DIAS = [0, 1, 3, 7, 16, 35, 90]; // por caixa
const CAIXA_DOMINADA = 3;
const DIA = 86400000;
const CHAVE = "mestre-cg-v1";

let estado = carregar();
const app = document.getElementById("app");

// ---------- Persistência ----------
function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE));
    if (s && s.prog) return s;
  } catch (_) {}
  return { prog: {}, xp: 0, streak: 0, ultimoDia: null };
}
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) {}
  agendarSync();
}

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
  const res = await fetch("/api/" + caminho, { ...opcoes, headers, body: opcoes.body ? JSON.stringify(opcoes.body) : undefined });
  let dados = {};
  try { dados = await res.json(); } catch (_) {}
  if (!res.ok) { const e = new Error(dados.erro || `Erro ${res.status}`); e.status = res.status; throw e; }
  return dados;
}

function infoSync(texto) {
  const el = document.getElementById("sync-info");
  if (el) el.textContent = texto;
}

function agendarSync() {
  if (!conta) return;
  clearTimeout(syncTimer);
  infoSync("☁️ A guardar…");
  syncTimer = setTimeout(enviarProgresso, 1500);
}

async function enviarProgresso() {
  if (!conta) return;
  try {
    await api("progress", { method: "PUT", body: { estado } });
    infoSync(`☁️ Progresso guardado na nuvem (${conta.nome}).`);
  } catch (e) {
    if (e.status === 401) { conta = null; guardarConta(); infoSync("Sessão expirada — entra outra vez para guardar na nuvem."); }
    else infoSync("⚠️ Sem ligação — o progresso fica guardado aqui e sincroniza depois.");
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
           licoes: { ...(a.licoes || {}), ...(b.licoes || {}) } };
}

async function carregarDaNuvem() {
  if (!conta) return;
  try {
    const { estado: remoto } = await api("progress");
    api("conta").then(i => { semCodigo = !i.tem_codigo; if (semCodigo && !sessao && document.querySelector(".hero")) ecraInicio(); }).catch(() => {});
    estado = juntar(estado, remoto);
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) {}
    await enviarProgresso();
    atualizarTopo();
    if (!sessao && !desafioNoLink) ecraInicio();
  } catch (e) {
    if (e.status === 401) { conta = null; guardarConta(); }
    infoSync("⚠️ Não foi possível ligar à nuvem agora.");
  }
}

function atualizarBotaoConta() {
  const b = document.getElementById("btn-conta");
  if (b) b.textContent = conta ? `👤 ${conta.nome}` : "👤 Entrar";
  if (!conta) infoSync("Progresso guardado só neste navegador — cria conta para o guardar na nuvem e entrar no ranking.");
}

// ---------- Utilitários ----------
const baralhar = arr => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hoje = () => new Date().toISOString().slice(0, 10);
const nivelDe = xp => Math.floor(Math.sqrt(xp / 50)) + 1;

function opcoesPara(p) {
  const erradas = Array.isArray(p.erradas) ? p.erradas : baralhar(p.erradas.pool).slice(0, 3);
  return baralhar([p.a, ...erradas.slice(0, 3)]);
}

function progressoCat(cat) {
  const lista = cat ? BANCO.filter(p => p.cat === cat) : BANCO;
  const vistas = lista.filter(p => estado.prog[p.id]);
  const dominadas = lista.filter(p => (estado.prog[p.id]?.caixa || 0) >= CAIXA_DOMINADA);
  const devidas = vistas.filter(p => estado.prog[p.id].proxima <= Date.now());
  return { total: lista.length, vistas: vistas.length, dominadas: dominadas.length, devidas: devidas.length,
           pct: lista.length ? Math.round(dominadas.length / lista.length * 100) : 0 };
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
  if (certo) { r.caixa = Math.min(r.caixa + 1, INTERVALOS_DIAS.length - 1); r.certas++; estado.xp += 10 + r.caixa * 2; }
  else { r.caixa = 0; r.erradas++; estado.xp += 1; }
  r.proxima = Date.now() + INTERVALOS_DIAS[r.caixa] * DIA;
  estado.prog[p.id] = r;

  const d = hoje();
  if (estado.ultimoDia !== d) {
    const ontem = new Date(Date.now() - DIA).toISOString().slice(0, 10);
    estado.streak = estado.ultimoDia === ontem ? estado.streak + 1 : 1;
    estado.ultimoDia = d;
  }
  guardar();
  atualizarTopo();
}

function atualizarTopo() {
  document.getElementById("xp").textContent = estado.xp;
  document.getElementById("nivel").textContent = nivelDe(estado.xp);
  const ontem = new Date(Date.now() - DIA).toISOString().slice(0, 10);
  const ativo = estado.ultimoDia === hoje() || estado.ultimoDia === ontem;
  document.getElementById("streak").textContent = ativo ? estado.streak : 0;
}

function titulo(nivel) {
  const t = ["Curioso", "Aprendiz", "Estudante", "Conhecedor", "Erudito", "Sábio", "Enciclopédia Viva", "MESTRE DA CULTURA GERAL"];
  return t[Math.min(Math.floor((nivel - 1) / 2), t.length - 1)];
}

// ---------- Ecrã inicial ----------
function ecraInicio() {
  const g = progressoCat(null);
  const nivel = nivelDe(estado.xp);
  app.innerHTML = `
    <section class="hero">
      <h1>Torna-te um Mestre da Cultura Geral</h1>
      <p>${BANCO.length} perguntas em ${Object.keys(CATEGORIAS).length} áreas. O site lembra-se do que sabes e repete o que erras, no momento certo, até ficar na memória.</p>
      <p><b>Título atual:</b> ${titulo(nivel)} · Dominas <b>${g.dominadas}</b> de ${g.total} (${g.pct}%)</p>
      <div class="barra"><i style="width:${g.pct}%"></i></div>
      <div class="botoes">
        <button class="btn grande" data-acao="aprender">📘 Continuar a aprender</button>
        <button class="btn sec grande" data-acao="revisao">🔁 Treino do dia ${g.devidas ? `(${g.devidas} para rever)` : ""}</button>
        <button class="btn sec grande" data-acao="relampago">⚡ Relâmpago 60s</button>
        <button class="btn sec grande" data-acao="maratona">🌐 Mistura de tudo</button>
        <button class="btn sec grande" data-acao="desafio">⚔️ Desafiar um amigo</button>
      </div>
    </section>
    ${conta && semCodigo ? `<div class="feedback ko" style="margin-top:16px">🔑 <b>Protege a tua conta:</b> ainda não tens código de recuperação. Sem ele, se te esqueceres da palavra-passe perdes a conta. <button class="link" id="gerar-codigo">Gerar agora</button></div>` : ""}
    <h2>Escolhe uma área</h2>
    <div class="grelha">
      ${Object.entries(CATEGORIAS).map(([id, c]) => {
        const p = progressoCat(id);
        return `<button class="cat" data-cat="${id}">
          <span class="icone">${c.icone}</span>
          <span class="nome">${c.nome}</span>
          <span class="info">${p.dominadas}/${p.total} dominadas${p.devidas ? ` · ${p.devidas} para rever` : ""}</span>
          <span class="barra"><i style="width:${p.pct}%"></i></span>
        </button>`;
      }).join("")}
    </div>
    <h2>Como funciona</h2>
    <p class="sub"><b>1. Aprende</b> com as lições: lês alguns factos com explicação e testas-te logo a seguir. <b>2. Revê</b> todos os dias no Treino do dia: o que já sabes volta cada vez mais espaçado e o que erras volta depressa. É a combinação que os estudos mostram funcionar melhor (recordação ativa + repetição espaçada).<br><br>Cada pergunta acertada sobe de "caixa" e volta só daqui a 1, 3, 7, 16, 35 e 90 dias. Cada erro volta ao início. Uma pergunta conta como <b>dominada</b> quando a acertas 3 vezes seguidas em dias diferentes. Faz o <b>Treino do dia</b> todos os dias e mantém a 🔥 sequência.</p>
  `;
  app.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => ecraCategoria(b.dataset.cat));
  app.querySelector('[data-acao="aprender"]').onclick = () => { const l = proximaLicao(); l ? ecraEstudo(l) : ecraInicio(); };
  app.querySelector('[data-acao="revisao"]').onclick = () => iniciarQuiz(null, 15, "Treino do dia");
  app.querySelector('[data-acao="maratona"]').onclick = () => iniciarQuiz(null, 20, "Mistura de tudo", true);
  const gc = document.getElementById("gerar-codigo");
  if (gc) gc.onclick = () => ecraConta();
  app.querySelector('[data-acao="desafio"]').onclick = () => ecraCriarDesafio();
  app.querySelector('[data-acao="relampago"]').onclick = () => iniciarQuiz(null, 100, "Relâmpago", true, 60);
  window.scrollTo(0, 0);
}

// ---------- Ecrã de categoria ----------
function ecraCategoria(cat) {
  const c = CATEGORIAS[cat];
  const p = progressoCat(cat);
  const temas = [...new Set(BANCO.filter(x => x.cat === cat).map(x => x.fonte))];
  app.innerHTML = `
    <h1>${c.icone} ${c.nome}</h1>
    <p class="sub">${p.total} perguntas · ${p.dominadas} dominadas · ${p.vistas} já vistas · ${p.devidas} para rever</p>
    <div class="barra" style="margin-bottom:20px"><i style="width:${p.pct}%"></i></div>
    <div class="modos">
      <button class="modo destaque" data-m="aprender"><b>📘 Aprender (lições)</b><span>Lê 6 factos com explicação e depois testa-te logo. A melhor forma de aprender coisas novas.</span></button>
      <button class="modo" data-m="quiz"><b>📝 Quiz (10 perguntas)</b><span>Escolha múltipla, com explicação depois de cada resposta.</span></button>
      <button class="modo" data-m="longo"><b>🏋️ Treino intenso (25)</b><span>Para avançar rápido nesta área.</span></button>
      <button class="modo" data-m="flash"><b>🃏 Cartões de estudo</b><span>Vê a pergunta, pensa, vira o cartão e diz se sabias.</span></button>
      <button class="modo" data-m="lista"><b>📖 Ler tudo</b><span>Revê todas as respostas desta área como apontamentos.</span></button>
    </div>
    <div class="acoes" style="justify-content:flex-start"><button class="btn sec" id="voltar">← Voltar</button></div>
  `;
  app.querySelector('[data-m="aprender"]').onclick = () => ecraLicoes(cat);
  app.querySelector('[data-m="quiz"]').onclick = () => iniciarQuiz(cat, 10, c.nome);
  app.querySelector('[data-m="longo"]').onclick = () => iniciarQuiz(cat, 25, c.nome);
  app.querySelector('[data-m="flash"]').onclick = () => iniciarFlash(cat);
  app.querySelector('[data-m="lista"]').onclick = () => ecraLista(cat);
  app.querySelector("#voltar").onclick = ecraInicio;
  window.scrollTo(0, 0);
}

// ---------- Quiz ----------
let sessao = null;

function iniciarQuiz(cat, n, nome, aleatorio = false, segundos = 0) {
  const perguntas = aleatorio && !segundos ? baralhar(escolher(cat, BANCO.length)).slice(0, n) : escolher(cat, n);
  if (!perguntas.length) return ecraInicio();
  sessao = { cat, nome, perguntas, i: 0, certas: 0, feitas: 0, erros: [], respondida: false, segundos, fim: segundos ? Date.now() + segundos * 1000 : 0 };
  if (segundos) sessao.timer = setInterval(tick, 250);
  mostrarPergunta();
}

function tick() {
  const el = document.getElementById("tempo");
  const resta = Math.max(0, Math.ceil((sessao.fim - Date.now()) / 1000));
  if (el) el.textContent = `⏱️ ${resta}s`;
  if (resta <= 0) { clearInterval(sessao.timer); mostrarResultado(); }
}

function mostrarPergunta() {
  const p = sessao.perguntas[sessao.i];
  sessao.opcoes = p.opcoesFixas || opcoesPara(p);
  sessao.respondida = false;
  sessao.t0 = Date.now();
  const total = sessao.segundos ? "∞" : sessao.perguntas.length;
  app.innerHTML = `
    <div class="quiz-topo">
      <span>${esc(sessao.nome)} · ${sessao.i + 1}/${total}</span>
      <span>${sessao.segundos ? `<b id="tempo">⏱️ ${sessao.segundos}s</b> · ` : ""}✅ ${sessao.certas}</span>
    </div>
    ${sessao.segundos ? "" : `<div class="barra" style="margin-bottom:14px"><i style="width:${sessao.i / sessao.perguntas.length * 100}%"></i></div>`}
    <div class="pergunta-card">
      <span class="etiqueta">${CATEGORIAS[p.cat].icone} ${CATEGORIAS[p.cat].nome}${p.repeticao ? " · 🔁 outra vez" : estado.prog[p.id] ? "" : " · nova"}</span>
      <p class="pergunta">${esc(p.q)}</p>
      <div class="opcoes">
        ${sessao.opcoes.map((o, k) => `<button class="opcao" data-k="${k}"><span class="tecla">${k + 1}</span><span>${esc(o)}</span></button>`).join("")}
      </div>
      <div id="fb"></div>
    </div>
    ${sessao.desafio ? "" : `<div class="acoes"><button class="btn sec" id="sair">Terminar</button></div>`}
  `;
  app.querySelectorAll(".opcao").forEach(b => b.onclick = () => responder(+b.dataset.k));
  const sair = app.querySelector("#sair");
  if (sair) sair.onclick = () => { clearInterval(sessao.timer); mostrarResultado(); };
  if (sessao.segundos) tick();
  window.scrollTo(0, 0);
}

function responder(k) {
  if (sessao.respondida) return;
  sessao.respondida = true;
  sessao.tempo = (sessao.tempo || 0) + (Date.now() - sessao.t0);
  const p = sessao.perguntas[sessao.i];
  const escolhida = sessao.opcoes[k];
  const certo = escolhida === p.a;
  if (!p.repeticao) {
    registar(p, certo);
    sessao.feitas = (sessao.feitas || 0) + 1;
    if (certo) sessao.certas++; else sessao.erros.push(p);
  }
  // Erros voltam no fim da sessão (nas lições, até acertares).
  let volta = false;
  if (!certo && !sessao.desafio && !sessao.segundos && (sessao.licao || !p.repeticao)) {
    sessao.perguntas.push({ ...p, repeticao: true });
    volta = true;
  }

  app.querySelectorAll(".opcao").forEach((b, j) => {
    b.disabled = true;
    if (sessao.opcoes[j] === p.a) b.classList.add("certa");
    else if (j === k) b.classList.add("errada");
  });

  if (sessao.segundos) { setTimeout(avancar, certo ? 350 : 1100); return; }

  const fb = document.getElementById("fb");
  const facto = factoDe(p);
  fb.innerHTML = `
    <div class="feedback ${certo ? "ok" : "ko"}">
      ${certo ? "✅ <b>Certo!</b>" : `❌ <b>Resposta certa:</b> ${esc(p.a)}`}
      ${facto ? `<p class="facto">💡 ${esc(facto)}</p>` : ""}
      ${p.e ? `<p class="facto">${esc(p.e)}</p>` : ""}
      ${volta ? `<p class="facto volta">🔁 Vais ver esta outra vez no fim${sessao.licao ? ", até acertares" : ""}.</p>` : ""}
    </div>
    <div class="acoes fixas"><button class="btn grande" id="seguinte">${sessao.i + 1 < sessao.perguntas.length ? "Seguinte →" : "Ver resultado"} <span class="dica-tecla">Enter</span></button></div>
  `;
  document.getElementById("seguinte").onclick = avancar;
  document.getElementById("seguinte").focus({ preventScroll: true });
}

function avancar() {
  sessao.i++;
  if (sessao.i >= sessao.perguntas.length) { clearInterval(sessao.timer); return mostrarResultado(); }
  mostrarPergunta();
}

function mostrarResultado() {
  if (sessao.desafio) return terminarDesafio();
  if (sessao.licao) return terminarLicao();
  const feitas = sessao.i + (sessao.respondida && sessao.i < sessao.perguntas.length ? 1 : 0);
  const n = sessao.feitas != null ? sessao.feitas : Math.min(feitas, sessao.perguntas.length);
  const pct = n ? Math.round(sessao.certas / n * 100) : 0;
  const msg = pct >= 90 ? "Brutal! 🏆" : pct >= 70 ? "Muito bem! 💪" : pct >= 50 ? "Bom caminho! 📈" : "Os erros são onde se aprende. 🔁";
  app.innerHTML = `
    <div class="resultado">
      <p class="sub">${esc(sessao.nome)}</p>
      <div class="grande-num">${sessao.certas}/${n}</div>
      <p><b>${msg}</b> (${pct}%)</p>
      <div class="botoes" style="justify-content:center">
        <button class="btn" id="denovo">Jogar outra vez</button>
        ${sessao.erros.length ? `<button class="btn sec" id="erros">Repetir só os erros (${sessao.erros.length})</button>` : ""}
        <button class="btn sec" id="inicio">Início</button>
      </div>
      ${sessao.erros.length ? `<div class="lista-erros"><p class="sub" style="margin:0">Para fixar:</p>
        ${sessao.erros.map(itemFixar).join("")}</div>` : ""}
    </div>
  `;
  const { cat, nome, perguntas, segundos } = sessao;
  const erros = sessao.erros;
  document.getElementById("denovo").onclick = () => segundos ? iniciarQuiz(null, 100, nome, true, segundos) : iniciarQuiz(cat, perguntas.length, nome);
  document.getElementById("inicio").onclick = ecraInicio;
  const be = document.getElementById("erros");
  if (be) be.onclick = () => { sessao = { cat, nome: nome + " · erros", perguntas: baralhar(erros), i: 0, certas: 0, feitas: 0, erros: [], segundos: 0 }; mostrarPergunta(); };
  window.scrollTo(0, 0);
}

// ---------- Lições ----------
const TAMANHO_LICAO = 6;
const TITULO_FONTE = Object.fromEntries(TABELAS.map(t => [t.id, t.titulo]));

// Lições por categoria: perguntas (sem as inversas) agrupadas por tema, em blocos de 6.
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

function ecraLicoes(cat) {
  sairSessao();
  const c = CATEGORIAS[cat];
  const minhas = LICOES.filter(l => l.cat === cat);
  const feitas = minhas.filter(licaoFeita).length;
  const temas = [...new Set(minhas.map(l => l.fonte))];
  app.innerHTML = `
    <h1>📘 ${c.icone} ${c.nome}</h1>
    <p class="sub">${feitas} de ${minhas.length} lições concluídas. Cada lição: lês ${TAMANHO_LICAO} factos e respondes logo a seguir.</p>
    <div class="barra" style="margin-bottom:16px"><i style="width:${Math.round(feitas / minhas.length * 100)}%"></i></div>
    <div class="botoes" style="margin-bottom:8px">
      ${feitas < minhas.length ? `<button class="btn grande" id="proxima">▶️ Próxima lição</button>` : `<p>🎉 Concluíste todas as lições desta área! Agora mantém tudo fresco com o Treino do dia.</p>`}
      <button class="btn sec" id="voltar">← Voltar</button>
    </div>
    ${temas.map(f => {
      const ls = minhas.filter(l => l.fonte === f);
      return `<h2>${esc(ls[0].titulo)} <span class="sub" style="font-size:.9rem">(${ls.filter(licaoFeita).length}/${ls.length})</span></h2>
        <div class="pill-row">${ls.map(l => `<button class="pill ${licaoFeita(l) ? "feita" : ""}" data-l="${esc(l.id)}">${licaoFeita(l) ? "✓ " : ""}Parte ${l.parte}</button>`).join("")}</div>`;
    }).join("")}`;
  const prox = document.getElementById("proxima");
  if (prox) prox.onclick = () => ecraEstudo(proximaLicao(cat));
  document.getElementById("voltar").onclick = () => ecraCategoria(cat);
  app.querySelectorAll("[data-l]").forEach(b => b.onclick = () => ecraEstudo(LICOES.find(l => l.id === b.dataset.l)));
  window.scrollTo(0, 0);
}

function cartaoFacto(p) {
  const facto = factoDe(p);
  return `<div class="facto-card">
    ${facto ? `<p class="facto-frase">${esc(facto)}</p>` : `<p class="facto-q">${esc(p.q)}</p><p class="facto-frase">${esc(p.a)}</p>`}
    ${p.e ? `<p class="facto-extra">${esc(p.e)}</p>` : ""}
  </div>`;
}

function ecraEstudo(licao) {
  sairSessao();
  const c = CATEGORIAS[licao.cat];
  app.innerHTML = `
    <div class="quiz-topo"><span>📘 ${c.icone} ${c.nome} · ${esc(licao.titulo)}${licao.partes > 1 ? ` · parte ${licao.parte}/${licao.partes}` : ""}</span><span>Passo 1 de 2: ler</span></div>
    <h1>Lê com atenção</h1>
    <p class="sub">Tenta lembrar-te de cada um. A seguir vais responder a perguntas sobre estes ${licao.perguntas.length} factos.</p>
    <div class="factos">${licao.perguntas.map(cartaoFacto).join("")}</div>
    <div class="acoes fixas"><button class="btn sec" id="voltar">← Lições</button><button class="btn grande" id="testar">Já li — testar-me →</button></div>`;
  document.getElementById("voltar").onclick = () => ecraLicoes(licao.cat);
  document.getElementById("testar").onclick = () => {
    sessao = { licao, cat: licao.cat, nome: `Lição · ${licao.titulo}`, perguntas: baralhar(licao.perguntas), i: 0, certas: 0, feitas: 0, erros: [], respondida: false, segundos: 0 };
    mostrarPergunta();
  };
  window.scrollTo(0, 0);
}

function terminarLicao() {
  const { licao, certas, feitas, erros } = sessao;
  estado.licoes = estado.licoes || {};
  estado.licoes[licao.id] = true;
  estado.xp += 15; // bónus por concluir a lição
  guardar(); atualizarTopo();
  const seguinte = proximaLicao(licao.cat) || proximaLicao();
  sairSessao();
  app.innerHTML = `
    <div class="resultado">
      <p class="sub">${esc(licao.titulo)}${licao.partes > 1 ? ` · parte ${licao.parte}/${licao.partes}` : ""}</p>
      <h1>✅ Lição concluída! <span style="font-size:1rem">+15 XP</span></h1>
      <p>Acertaste <b>${certas}/${feitas}</b> à primeira${erros.length ? " e repetiste as outras até acertar" : " — perfeito"}.</p>
      <p class="sub">Estes factos vão voltar no <b>Treino do dia</b> amanhã e depois cada vez mais espaçados, para não os esqueceres.</p>
      <div class="botoes">
        ${seguinte ? `<button class="btn grande" id="seguinte-licao">▶️ Próxima lição${seguinte.cat !== licao.cat ? ` (${CATEGORIAS[seguinte.cat].nome})` : ""}</button>` : ""}
        <button class="btn sec" id="lista">📘 Lições de ${CATEGORIAS[licao.cat].nome}</button>
        <button class="btn sec" id="inicio">Início</button>
      </div>
      ${erros.length ? `<div class="lista-erros"><p class="sub" style="margin:0">Os que custaram mais:</p>${erros.map(itemFixar).join("")}</div>` : ""}
    </div>`;
  const s2 = document.getElementById("seguinte-licao");
  if (s2) s2.onclick = () => ecraEstudo(seguinte);
  document.getElementById("lista").onclick = () => ecraLicoes(licao.cat);
  document.getElementById("inicio").onclick = ecraInicio;
  window.scrollTo(0, 0);
}

function itemFixar(p) {
  const facto = factoDe(p);
  return `<div>${esc(p.q)}<br><b>${esc(p.a)}</b>${facto ? `<br><span style="color:var(--suave)">💡 ${esc(facto)}</span>` : ""}${p.e ? `<br><span style="color:var(--suave)">${esc(p.e)}</span>` : ""}</div>`;
}

// ---------- Cartões ----------
function iniciarFlash(cat) {
  sessao = { cat, perguntas: escolher(cat, 20), i: 0, certas: 0, erros: [], nome: CATEGORIAS[cat].nome + " · cartões", segundos: 0 };
  mostrarCartao();
}
function mostrarCartao() {
  const p = sessao.perguntas[sessao.i];
  sessao.respondida = false;
  app.innerHTML = `
    <div class="quiz-topo"><span>${esc(sessao.nome)} · ${sessao.i + 1}/${sessao.perguntas.length}</span><span>Clica no cartão (ou Espaço) para virar</span></div>
    <div class="flash" id="cartao" tabindex="0">
      <div class="flash-inner">
        <div class="face">${esc(p.q)}</div>
        <div class="face tras"><div>${esc(p.a)}${factoDe(p) ? `<small>${esc(factoDe(p))}</small>` : ""}${p.e ? `<small>${esc(p.e)}</small>` : ""}</div></div>
      </div>
    </div>
    <div class="acoes" id="acoes-flash" style="visibility:hidden">
      <button class="btn sec" id="nao">❌ Não sabia (1)</button>
      <button class="btn" id="sim">✅ Sabia (2)</button>
    </div>
    <div class="acoes"><button class="btn sec" id="sair">Terminar</button></div>
  `;
  const c = document.getElementById("cartao");
  const virar = () => { c.classList.add("virada"); document.getElementById("acoes-flash").style.visibility = "visible"; };
  c.onclick = virar;
  sessao.virar = virar;
  const marcar = ok => { if (sessao.respondida) return; sessao.respondida = true; registar(p, ok); ok ? sessao.certas++ : sessao.erros.push(p);
    sessao.i++; sessao.i >= sessao.perguntas.length ? mostrarResultado() : mostrarCartao(); };
  document.getElementById("sim").onclick = () => marcar(true);
  document.getElementById("nao").onclick = () => marcar(false);
  sessao.marcar = marcar;
  document.getElementById("sair").onclick = mostrarResultado;
}

// ---------- Ler tudo ----------
function ecraLista(cat) {
  const lista = BANCO.filter(p => p.cat === cat && !p.inv);
  app.innerHTML = `
    <h1>${CATEGORIAS[cat].icone} ${CATEGORIAS[cat].nome} — apontamentos</h1>
    <p class="sub">${lista.length} factos. Lê, depois testa-te.</p>
    <div class="acoes" style="justify-content:flex-start"><button class="btn sec" id="voltar">← Voltar</button><button class="btn" id="testar">Testar-me agora</button></div>
    <div class="lista-erros">${lista.map(p => {
      const cx = estado.prog[p.id]?.caixa ?? -1;
      const marca = cx >= CAIXA_DOMINADA ? "🟢" : cx >= 0 ? "🟡" : "⚪";
      return `<div>${marca} ${esc(p.q)}<br><b>${esc(p.a)}</b>${p.e ? ` — <span style="color:var(--suave)">${esc(p.e)}</span>` : ""}</div>`;
    }).join("")}</div>
  `;
  document.getElementById("voltar").onclick = () => ecraCategoria(cat);
  document.getElementById("testar").onclick = () => iniciarQuiz(cat, 10, CATEGORIAS[cat].nome);
  window.scrollTo(0, 0);
}

// ---------- Ecrã de conta ----------
function ecraConta(modo = "entrar") {
  sairSessao();
  if (conta) return ecraMinhaConta();
  if (modo === "recuperar") return ecraRecuperar();
  const registo = modo === "criar";
  app.innerHTML = `
    <form class="form-conta" id="form" novalidate>
      <h1>${registo ? "Criar conta" : "Entrar"}</h1>
      <p class="sub" style="margin:0">${registo
        ? "O progresso que já tens neste navegador passa para a tua conta."
        : "Recupera o teu progresso em qualquer dispositivo."}</p>
      <label>Nome no ranking<input id="nome" autocomplete="username" maxlength="20" required></label>
      <label>Palavra-passe<input id="pass" type="password" autocomplete="${registo ? "new-password" : "current-password"}" minlength="6" required></label>
      <p class="msg-erro" id="msg" role="alert"></p>
      <button class="btn grande" type="submit">${registo ? "Criar conta" : "Entrar"}</button>
      ${registo ? "" : `<button class="link" type="button" id="esqueci">Esqueci-me da palavra-passe</button>`}
      <button class="link" type="button" id="trocar">${registo ? "Já tenho conta — entrar" : "Ainda não tenho conta — criar"}</button>
    </form>`;
  document.getElementById("nome").focus();
  document.getElementById("trocar").onclick = () => ecraConta(registo ? "entrar" : "criar");
  const esq = document.getElementById("esqueci");
  if (esq) esq.onclick = () => ecraConta("recuperar");
  document.getElementById("form").onsubmit = async ev => {
    ev.preventDefault();
    const nome = document.getElementById("nome").value.trim();
    const password = document.getElementById("pass").value;
    const msg = document.getElementById("msg");
    const botao = ev.target.querySelector('[type="submit"]');
    msg.textContent = ""; botao.disabled = true;
    try {
      let codigo = null;
      if (registo) {
        const r = await api("register", { method: "POST", body: { nome, password, estado } });
        conta = { token: r.token, nome: r.nome };
        codigo = r.codigo;
      } else {
        const r = await api("login", { method: "POST", body: { nome, password } });
        conta = { token: r.token, nome: r.nome };
        estado = juntar(estado, r.estado);
      }
      guardarConta(); guardar(); atualizarTopo();
      await enviarProgresso();
      codigo ? ecraMostrarCodigo(codigo, true) : ecraInicio();
    } catch (e) {
      msg.textContent = e.message || "Não foi possível ligar ao servidor.";
      botao.disabled = false;
    }
  };
}

// Mostra o código de recuperação (só aparece uma vez).
function ecraMostrarCodigo(codigo, contaNova = false) {
  semCodigo = false;
  app.innerHTML = `
    <div class="form-conta">
      <h1>🔑 ${contaNova ? "Conta criada!" : "Novo código de recuperação"}</h1>
      <p class="sub" style="margin:0">Guarda este <b>código de recuperação</b> num sítio seguro (tira uma foto ou copia para as notas). Se te esqueceres da palavra-passe, é a única forma de recuperar a conta.</p>
      <div class="codigo" id="codigo-mostrado">${esc(codigo)}</div>
      <button class="btn sec" id="copiar-codigo">Copiar código</button>
      <p class="sub" style="margin:0">⚠️ Não o vamos voltar a mostrar.${contaNova ? "" : " O código antigo deixou de funcionar."}</p>
      <button class="btn grande" id="ok">Já guardei ✓</button>
    </div>`;
  document.getElementById("copiar-codigo").onclick = async ev => {
    try { await navigator.clipboard.writeText(codigo); ev.target.textContent = "Copiado ✓"; } catch (_) { ev.target.textContent = "Seleciona e copia o código acima"; }
  };
  document.getElementById("ok").onclick = () => ecraInicio();
}

function ecraRecuperar() {
  app.innerHTML = `
    <form class="form-conta" id="form" novalidate>
      <h1>🔑 Recuperar conta</h1>
      <p class="sub" style="margin:0">Usa o código de recuperação que recebeste ao criar a conta para escolher uma nova palavra-passe.</p>
      <label>Nome no ranking<input id="nome" autocomplete="username" maxlength="20"></label>
      <label>Código de recuperação<input id="codigo" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
      <label>Nova palavra-passe<input id="nova" type="password" autocomplete="new-password" minlength="6"></label>
      <p class="msg-erro" id="msg" role="alert"></p>
      <button class="btn grande" type="submit">Mudar palavra-passe</button>
      <button class="link" type="button" id="voltar">← Voltar a entrar</button>
      <p class="sub" style="margin:0;font-size:.85rem">Perdeste também o código? Pede ajuda ao administrador do site.</p>
    </form>`;
  document.getElementById("nome").focus();
  document.getElementById("voltar").onclick = () => ecraConta("entrar");
  document.getElementById("form").onsubmit = async ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg");
    const botao = ev.target.querySelector('[type="submit"]');
    msg.textContent = ""; botao.disabled = true;
    try {
      const r = await api("recuperar", { method: "POST", body: {
        nome: document.getElementById("nome").value.trim(),
        codigo: document.getElementById("codigo").value,
        nova: document.getElementById("nova").value,
      } });
      conta = { token: r.token, nome: r.nome };
      estado = juntar(estado, r.estado);
      guardarConta(); guardar(); atualizarTopo();
      await enviarProgresso();
      ecraMostrarCodigo(r.codigo);
    } catch (e) {
      msg.textContent = e.message || "Não foi possível ligar ao servidor.";
      botao.disabled = false;
    }
  };
}

async function ecraMinhaConta() {
  app.innerHTML = `
    <div class="form-conta">
      <h1>👤 ${esc(conta.nome)}</h1>
      <p class="sub" style="margin:0">O teu progresso está a ser guardado na nuvem e conta para o ranking. Podes entrar com esta conta em qualquer dispositivo.</p>
      <div id="aviso-codigo"></div>
      <button class="btn" id="ver-ranking">🏆 Ver ranking</button>

      <details class="caixa">
        <summary>🔒 Mudar palavra-passe</summary>
        <form id="form-pass" novalidate>
          <label>Palavra-passe atual<input id="atual" type="password" autocomplete="current-password"></label>
          <label>Nova palavra-passe<input id="nova" type="password" autocomplete="new-password" minlength="6"></label>
          <p class="msg-erro" id="msg-pass" role="alert"></p>
          <button class="btn" type="submit">Guardar nova palavra-passe</button>
        </form>
      </details>

      <details class="caixa" id="det-codigo">
        <summary>🔑 Gerar novo código de recuperação</summary>
        <form id="form-codigo" novalidate>
          <p class="sub" style="margin:0">O código antigo deixa de funcionar.</p>
          <label>Palavra-passe<input id="pass-codigo" type="password" autocomplete="current-password"></label>
          <p class="msg-erro" id="msg-codigo" role="alert"></p>
          <button class="btn" type="submit">Gerar código</button>
        </form>
      </details>

      <button class="btn sec" id="sair-conta">Sair da conta</button>
    </div>`;
  document.getElementById("ver-ranking").onclick = () => ecraRanking();
  document.getElementById("sair-conta").onclick = async () => {
    clearTimeout(syncTimer); await enviarProgresso().catch(() => {});
    api("logout", { method: "POST" }).catch(() => {});
    conta = null; guardarConta(); ecraInicio();
  };
  document.getElementById("form-pass").onsubmit = async ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg-pass");
    const botao = ev.target.querySelector('[type="submit"]');
    msg.textContent = ""; botao.disabled = true;
    try {
      await api("conta/password", { method: "POST", body: { atual: document.getElementById("atual").value, nova: document.getElementById("nova").value } });
      msg.style.color = "var(--certo)"; msg.textContent = "✓ Palavra-passe alterada.";
      ev.target.reset();
    } catch (e) { msg.style.color = ""; msg.textContent = e.message; }
    botao.disabled = false;
  };
  document.getElementById("form-codigo").onsubmit = async ev => {
    ev.preventDefault();
    const msg = document.getElementById("msg-codigo");
    const botao = ev.target.querySelector('[type="submit"]');
    msg.textContent = ""; botao.disabled = true;
    try {
      const r = await api("conta/codigo", { method: "POST", body: { password: document.getElementById("pass-codigo").value } });
      ecraMostrarCodigo(r.codigo);
    } catch (e) { msg.textContent = e.message; botao.disabled = false; }
  };
  // Contas criadas antes desta funcionalidade ainda não têm código.
  try {
    const info = await api("conta");
    const aviso = document.getElementById("aviso-codigo");
    if (aviso && !info.tem_codigo) {
      aviso.innerHTML = `<div class="feedback ko">⚠️ <b>A tua conta ainda não tem código de recuperação.</b> Se te esqueceres da palavra-passe, não a vais conseguir recuperar. Gera um agora em baixo.</div>`;
      document.getElementById("det-codigo").open = true;
    }
  } catch (_) {}
}

// ---------- Ranking ----------
async function ecraRanking(vista = "semana") {
  sairSessao();
  const tabs = [["semana", "📅 Esta semana"], ["xp", "⭐ XP total"], ["dominadas", "🧠 Dominadas"], ["streak", "🔥 Sequência"]];
  app.innerHTML = `
    <h1>🏆 Ranking</h1>
    <p class="sub">${conta ? `Estás a jogar como <b>${esc(conta.nome)}</b>.` : `<button class="link" id="criar">Cria uma conta</button> para apareceres aqui.`}
      ${vista === "semana" ? "<br>O ranking semanal recomeça todas as segundas-feiras — qualquer pessoa pode ganhar!" : ""}</p>
    <div class="pill-row">${tabs.map(([k, t]) => `<button class="pill ${k === vista ? "ativo" : ""}" data-o="${k}">${t}</button>`).join("")}</div>
    <div id="lista"><p class="sub">A carregar…</p></div>`;
  app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => ecraRanking(b.dataset.o));
  const c = document.getElementById("criar");
  if (c) c.onclick = () => ecraConta("criar");
  if (conta) { clearTimeout(syncTimer); await enviarProgresso(); }
  try {
    const semanal = vista === "semana";
    const { top } = await api(semanal ? "leaderboard?periodo=semana" : "leaderboard?ordem=" + vista);
    const lista = document.getElementById("lista");
    if (!lista) return;
    if (!top.length) { lista.innerHTML = `<p class="sub">${semanal ? "Ninguém jogou ainda esta semana. Joga agora e fica em 1.º!" : "Ainda ninguém no ranking. Sê o primeiro!"}</p>`; return; }
    const medalha = i => ["🥇", "🥈", "🥉"][i] || i + 1;
    lista.innerHTML = `<table class="tabela">
      <thead><tr><th class="pos">#</th><th>Nome</th><th class="num">${semanal ? "XP semana" : "XP"}</th><th class="num">Dominadas</th><th class="num esconder">Respostas</th><th class="num">🔥</th></tr></thead>
      <tbody>${top.map((u, i) => `<tr class="${conta && u.nome.toLowerCase() === conta.nome.toLowerCase() ? "eu" : ""}">
        <td class="pos">${medalha(i)}</td><td>${esc(u.nome)}</td><td class="num">${semanal ? u.xp_semana : u.xp}</td><td class="num">${u.dominadas}</td>
        <td class="num esconder">${u.respostas}</td><td class="num">${u.streak}</td></tr>`).join("")}</tbody></table>`;
  } catch (e) {
    const lista = document.getElementById("lista");
    if (lista) lista.innerHTML = `<p class="msg-erro">Não foi possível carregar o ranking (${esc(e.message)}).</p>`;
  }
  window.scrollTo(0, 0);
}

// ---------- Desafios entre amigos ----------
const BANCO_POR_ID = new Map(BANCO.map(p => [p.id, p]));
const CHAVE_NOME = "mestre-cg-nome";
const PERGUNTAS_DESAFIO = 10;

function nomeGuardado() {
  if (conta) return conta.nome;
  try { return localStorage.getItem(CHAVE_NOME) || ""; } catch (_) { return ""; }
}
function lembrarNome(nome) {
  try { localStorage.setItem(CHAVE_NOME, nome); } catch (_) {}
}
const campoNome = () => conta ? "" : `<label class="campo-nome">O teu nome<input id="nome-desafio" maxlength="20" value="${esc(nomeGuardado())}" placeholder="ex.: Rita"></label>`;
function lerNome(msg) {
  if (conta) return conta.nome;
  const nome = (document.getElementById("nome-desafio")?.value || "").trim();
  if (nome.length < 3) { msg.textContent = "Escreve um nome com pelo menos 3 letras."; return null; }
  lembrarNome(nome);
  return nome;
}
const linkDesafio = id => `${location.origin}${location.pathname}?d=${id}`;
const fmtTempo = ms => (ms / 1000).toFixed(1).replace(".", ",") + " s";

function ecraCriarDesafio(catEscolhida = "") {
  sairSessao();
  app.innerHTML = `
    <div class="form-conta" style="max-width:640px">
      <h1>⚔️ Desafiar um amigo</h1>
      <p class="sub" style="margin:0">Escolhe o tema. Vais receber um link: tu e quem o abrir respondem às <b>mesmas ${PERGUNTAS_DESAFIO} perguntas</b>. Ganha quem acertar mais — em caso de empate, quem for mais rápido.</p>
      <div class="pill-row">
        <button class="pill ${catEscolhida ? "" : "ativo"}" data-c="">🌐 Tudo misturado</button>
        ${Object.entries(CATEGORIAS).map(([id, c]) => `<button class="pill ${id === catEscolhida ? "ativo" : ""}" data-c="${id}">${c.icone} ${c.nome}</button>`).join("")}
      </div>
      ${campoNome()}
      <p class="msg-erro" id="msg" role="alert"></p>
      <button class="btn grande" id="criar">Criar desafio</button>
    </div>`;
  app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
    const nome = document.getElementById("nome-desafio")?.value;
    if (nome !== undefined) lembrarNome(nome.trim());
    ecraCriarDesafio(b.dataset.c);
  });
  document.getElementById("criar").onclick = async ev => {
    const msg = document.getElementById("msg");
    const nome = lerNome(msg);
    if (!nome) return;
    ev.target.disabled = true;
    const lista = baralhar(catEscolhida ? BANCO.filter(p => p.cat === catEscolhida) : BANCO).slice(0, PERGUNTAS_DESAFIO);
    try {
      const { id } = await api("desafio", { method: "POST", body: { nome, cat: catEscolhida || null, perguntas: lista.map(p => ({ id: p.id, opcoes: opcoesPara(p) })) } });
      ecraDesafioCriado(id);
    } catch (e) {
      msg.textContent = e.message || "Não foi possível criar o desafio.";
      ev.target.disabled = false;
    }
  };
  window.scrollTo(0, 0);
}

function botoesPartilha(id) {
  const link = linkDesafio(id);
  const texto = `Desafio-te no Mestre da Cultura Geral! Consegues bater-me? ${link}`;
  return `
    <div class="link-desafio"><input id="link" readonly value="${esc(link)}" aria-label="Link do desafio"><button class="btn mini" id="copiar">Copiar</button></div>
    <div class="botoes">
      ${navigator.share ? `<button class="btn sec" id="partilhar">📤 Partilhar</button>` : ""}
      <a class="btn sec" href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">💬 WhatsApp</a>
    </div>`;
}
function ligarPartilha(id) {
  const link = linkDesafio(id);
  document.getElementById("copiar").onclick = async ev => {
    try { await navigator.clipboard.writeText(link); } catch (_) { const i = document.getElementById("link"); i.select(); document.execCommand("copy"); }
    ev.target.textContent = "Copiado ✓";
  };
  const p = document.getElementById("partilhar");
  if (p) p.onclick = () => navigator.share({ title: "Mestre da Cultura Geral", text: "Desafio-te! Consegues bater-me?", url: link }).catch(() => {});
}

function ecraDesafioCriado(id) {
  app.innerHTML = `
    <div class="form-conta" style="max-width:640px">
      <h1>✅ Desafio criado!</h1>
      <p class="sub" style="margin:0">Envia este link a quem quiseres desafiar (podes enviar a várias pessoas — ficam todas no mesmo placar).</p>
      ${botoesPartilha(id)}
      <button class="btn grande" id="jogar">▶️ Jogar agora a minha vez</button>
    </div>`;
  ligarPartilha(id);
  document.getElementById("jogar").onclick = () => ecraDesafio(id, true);
}

async function ecraDesafio(id, comecarJa = false) {
  sairSessao();
  app.innerHTML = `<p class="sub">A carregar desafio…</p>`;
  let dados;
  try { dados = await api("desafio/" + encodeURIComponent(id)); }
  catch (e) {
    app.innerHTML = `<div class="resultado"><h1>😕 Desafio não encontrado</h1><p class="sub">${esc(e.message)}</p><button class="btn" id="inicio">Ir para o início</button></div>`;
    document.getElementById("inicio").onclick = () => { limparUrl(); ecraInicio(); };
    return;
  }
  const { desafio, resultados } = dados;
  const eu = nomeGuardado().toLowerCase();
  if (eu && resultados.some(r => r.nome.toLowerCase() === eu)) return ecraResultadosDesafio(desafio, resultados);

  const perguntas = desafio.perguntas.map(q => BANCO_POR_ID.get(q.id) && { ...BANCO_POR_ID.get(q.id), opcoesFixas: q.opcoes }).filter(Boolean);
  const tema = desafio.cat && CATEGORIAS[desafio.cat] ? `${CATEGORIAS[desafio.cat].icone} ${CATEGORIAS[desafio.cat].nome}` : "🌐 Tudo misturado";
  const comecar = () => {
    sessao = { desafio, nome: `Desafio de ${desafio.criador}`, perguntas, i: 0, certas: 0, erros: [], respondida: false, segundos: 0, tempo: 0 };
    mostrarPergunta();
  };
  if (comecarJa && nomeGuardado()) return comecar();
  app.innerHTML = `
    <div class="form-conta" style="max-width:640px">
      <h1>⚔️ ${esc(desafio.criador)} desafia-te!</h1>
      <p class="sub" style="margin:0">${perguntas.length} perguntas · ${tema}<br>Ganha quem acertar mais; em empate, quem responder mais depressa. Só tens uma tentativa!</p>
      ${resultados.length ? `<p class="sub" style="margin:0">Já jogaram: ${resultados.map(r => esc(r.nome)).join(", ")}</p>` : ""}
      ${campoNome()}
      <p class="msg-erro" id="msg" role="alert"></p>
      <button class="btn grande" id="aceitar">Aceitar desafio</button>
    </div>`;
  document.getElementById("aceitar").onclick = () => {
    const msg = document.getElementById("msg");
    const nome = lerNome(msg);
    if (!nome) return;
    if (resultados.some(r => r.nome.toLowerCase() === nome.toLowerCase())) { msg.textContent = "Esse nome já jogou este desafio. Escolhe outro."; return; }
    comecar();
  };
}

async function terminarDesafio() {
  const { desafio, certas, perguntas, tempo, erros } = sessao;
  app.innerHTML = `<p class="sub">A enviar resultado…</p>`;
  try {
    const r = await api(`desafio/${desafio.id}/resultado`, { method: "POST", body: { nome: nomeGuardado(), certas, total: perguntas.length, tempo_ms: tempo } });
    ecraResultadosDesafio(desafio, r.resultados, r.jaJogou ? null : { certas, total: perguntas.length, tempo }, erros);
  } catch (e) {
    app.innerHTML = `<div class="resultado"><h1>${certas}/${perguntas.length}</h1><p class="msg-erro">Não foi possível guardar o resultado (${esc(e.message)}).</p><button class="btn" id="tentar">Tentar outra vez</button></div>`;
    document.getElementById("tentar").onclick = terminarDesafio;
  }
}

function ecraResultadosDesafio(desafio, resultados, meu = null, erros = []) {
  sairSessao();
  const eu = nomeGuardado().toLowerCase();
  const pos = resultados.findIndex(r => r.nome.toLowerCase() === eu);
  const medalha = i => ["🥇", "🥈", "🥉"][i] || i + 1;
  const titulo = pos === 0 && resultados.length > 1 ? "🏆 Estás a ganhar!" : pos === 0 ? "Fizeste o primeiro resultado!" : pos > 0 ? `Estás em ${pos + 1}.º lugar` : "Resultados";
  app.innerHTML = `
    <div class="resultado">
      <p class="sub">Desafio de ${esc(desafio.criador)}</p>
      <h1>${titulo}</h1>
      ${meu ? `<div class="grande-num">${meu.certas}/${meu.total}</div><p class="sub">em ${fmtTempo(meu.tempo)}</p>` : ""}
      <table class="tabela" style="margin-top:12px">
        <thead><tr><th class="pos">#</th><th>Nome</th><th class="num">Certas</th><th class="num">Tempo</th></tr></thead>
        <tbody>${resultados.map((r, i) => `<tr class="${r.nome.toLowerCase() === eu ? "eu" : ""}">
          <td class="pos">${medalha(i)}</td><td>${esc(r.nome)}</td><td class="num">${r.certas}/${r.total}</td><td class="num">${fmtTempo(r.tempo_ms)}</td></tr>`).join("")}</tbody>
      </table>
      <h2>Desafia mais alguém com este link</h2>
      ${botoesPartilha(desafio.id)}
      <div class="botoes" style="justify-content:center;margin-top:16px">
        <button class="btn" id="novo">⚔️ Criar novo desafio</button>
        <button class="btn sec" id="atualizar">🔄 Atualizar placar</button>
        <button class="btn sec" id="inicio">Início</button>
      </div>
      ${erros.length ? `<div class="lista-erros"><p class="sub" style="margin:0">Para fixar:</p>
        ${erros.map(itemFixar).join("")}</div>` : ""}
    </div>`;
  ligarPartilha(desafio.id);
  document.getElementById("novo").onclick = () => { limparUrl(); ecraCriarDesafio(); };
  document.getElementById("atualizar").onclick = () => ecraDesafio(desafio.id);
  document.getElementById("inicio").onclick = () => { limparUrl(); ecraInicio(); };
  window.scrollTo(0, 0);
}

function limparUrl() {
  if (location.search) history.replaceState(null, "", location.pathname);
}

function sairSessao() {
  if (sessao?.timer) clearInterval(sessao.timer);
  sessao = null;
}

// ---------- Teclado ----------
document.addEventListener("keydown", e => {
  if (!sessao || e.target.tagName === "INPUT") return;
  const cartao = document.getElementById("cartao");
  if (cartao) {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); sessao.virar(); }
    if (cartao.classList.contains("virada") && (e.key === "1" || e.key === "2")) sessao.marcar(e.key === "2");
    return;
  }
  if (!document.querySelector(".opcao")) return;
  if (!sessao.respondida && /^[1-4]$/.test(e.key)) responder(+e.key - 1);
  else if (sessao.respondida && e.key === "Enter" && document.getElementById("seguinte")) { e.preventDefault(); avancar(); }
});

document.getElementById("btn-home").onclick = () => { sairSessao(); limparUrl(); ecraInicio(); };
document.getElementById("btn-conta").onclick = () => ecraConta();
document.getElementById("btn-ranking").onclick = () => ecraRanking();
document.getElementById("btn-reset").onclick = () => {
  const aviso = conta ? "Apagar todo o progresso (também na nuvem)? Isto não pode ser desfeito." : "Apagar todo o progresso? Isto não pode ser desfeito.";
  if (confirm(aviso)) { estado = { prog: {}, xp: 0, streak: 0, ultimoDia: null }; guardar(); atualizarTopo(); ecraInicio(); }
};
// Ao sair da página, envia o que faltar.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && conta && syncTimer) {
    clearTimeout(syncTimer);
    fetch("/api/progress", { method: "PUT", keepalive: true, headers: { "content-type": "application/json", authorization: "Bearer " + conta.token }, body: JSON.stringify({ estado }) }).catch(() => {});
  }
});

atualizarBotaoConta();
atualizarTopo();
const desafioNoLink = new URLSearchParams(location.search).get("d");
if (desafioNoLink) ecraDesafio(desafioNoLink); else ecraInicio();
carregarDaNuvem();
