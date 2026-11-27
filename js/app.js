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
        <button class="btn grande" data-acao="revisao">🔁 Treino do dia ${g.devidas ? `(${g.devidas} para rever)` : ""}</button>
        <button class="btn sec grande" data-acao="relampago">⚡ Relâmpago 60s</button>
        <button class="btn sec grande" data-acao="maratona">🌐 Mistura de tudo</button>
      </div>
    </section>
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
    <p class="sub">Cada pergunta acertada sobe de "caixa" e volta só daqui a 1, 3, 7, 16, 35 e 90 dias. Cada erro volta ao início. Uma pergunta conta como <b>dominada</b> quando a acertas 3 vezes seguidas em dias diferentes. Faz o <b>Treino do dia</b> todos os dias e mantém a 🔥 sequência.</p>
  `;
  app.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => ecraCategoria(b.dataset.cat));
  app.querySelector('[data-acao="revisao"]').onclick = () => iniciarQuiz(null, 15, "Treino do dia");
  app.querySelector('[data-acao="maratona"]').onclick = () => iniciarQuiz(null, 20, "Mistura de tudo", true);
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
      <button class="modo" data-m="quiz"><b>📝 Quiz (10 perguntas)</b><span>Escolha múltipla, com explicação depois de cada resposta.</span></button>
      <button class="modo" data-m="longo"><b>🏋️ Treino intenso (25)</b><span>Para avançar rápido nesta área.</span></button>
      <button class="modo" data-m="flash"><b>🃏 Cartões de estudo</b><span>Vê a pergunta, pensa, vira o cartão e diz se sabias.</span></button>
      <button class="modo" data-m="lista"><b>📖 Ler tudo</b><span>Revê todas as respostas desta área como apontamentos.</span></button>
    </div>
    <div class="acoes" style="justify-content:flex-start"><button class="btn sec" id="voltar">← Voltar</button></div>
  `;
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
  sessao = { cat, nome, perguntas, i: 0, certas: 0, erros: [], respondida: false, segundos, fim: segundos ? Date.now() + segundos * 1000 : 0 };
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
  sessao.opcoes = opcoesPara(p);
  sessao.respondida = false;
  const total = sessao.segundos ? "∞" : sessao.perguntas.length;
  app.innerHTML = `
    <div class="quiz-topo">
      <span>${esc(sessao.nome)} · ${sessao.i + 1}/${total}</span>
      <span>${sessao.segundos ? `<b id="tempo">⏱️ ${sessao.segundos}s</b> · ` : ""}✅ ${sessao.certas}</span>
    </div>
    ${sessao.segundos ? "" : `<div class="barra" style="margin-bottom:14px"><i style="width:${sessao.i / sessao.perguntas.length * 100}%"></i></div>`}
    <div class="pergunta-card">
      <span class="etiqueta">${CATEGORIAS[p.cat].icone} ${CATEGORIAS[p.cat].nome}${estado.prog[p.id] ? "" : " · nova"}</span>
      <p class="pergunta">${esc(p.q)}</p>
      <div class="opcoes">
        ${sessao.opcoes.map((o, k) => `<button class="opcao" data-k="${k}"><span class="tecla">${k + 1}</span><span>${esc(o)}</span></button>`).join("")}
      </div>
      <div id="fb"></div>
    </div>
    <div class="acoes"><button class="btn sec" id="sair">Terminar</button></div>
  `;
  app.querySelectorAll(".opcao").forEach(b => b.onclick = () => responder(+b.dataset.k));
  app.querySelector("#sair").onclick = () => { clearInterval(sessao.timer); mostrarResultado(); };
  if (sessao.segundos) tick();
}

function responder(k) {
  if (sessao.respondida) return;
  sessao.respondida = true;
  const p = sessao.perguntas[sessao.i];
  const escolhida = sessao.opcoes[k];
  const certo = escolhida === p.a;
  registar(p, certo);
  if (certo) sessao.certas++; else sessao.erros.push(p);

  app.querySelectorAll(".opcao").forEach((b, j) => {
    b.disabled = true;
    if (sessao.opcoes[j] === p.a) b.classList.add("certa");
    else if (j === k) b.classList.add("errada");
  });

  if (sessao.segundos) { setTimeout(avancar, certo ? 350 : 1100); return; }

  const fb = document.getElementById("fb");
  fb.innerHTML = `
    <div class="feedback ${certo ? "ok" : "ko"}">
      ${certo ? "✅ <b>Certo!</b>" : `❌ <b>Resposta certa:</b> ${esc(p.a)}`}
      ${p.e ? `<br>${esc(p.e)}` : ""}
    </div>
    <div class="acoes"><button class="btn" id="seguinte">${sessao.i + 1 < sessao.perguntas.length ? "Seguinte →" : "Ver resultado"}</button></div>
  `;
  document.getElementById("seguinte").onclick = avancar;
  document.getElementById("seguinte").focus();
}

function avancar() {
  sessao.i++;
  if (sessao.i >= sessao.perguntas.length) { clearInterval(sessao.timer); return mostrarResultado(); }
  mostrarPergunta();
}

function mostrarResultado() {
  const feitas = sessao.i + (sessao.respondida && sessao.i < sessao.perguntas.length ? 1 : 0);
  const n = Math.min(feitas, sessao.perguntas.length);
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
        ${sessao.erros.map(p => `<div>${esc(p.q)}<br><b>${esc(p.a)}</b>${p.e ? ` — <span style="color:var(--suave)">${esc(p.e)}</span>` : ""}</div>`).join("")}</div>` : ""}
    </div>
  `;
  const { cat, nome, perguntas, segundos } = sessao;
  const erros = sessao.erros;
  document.getElementById("denovo").onclick = () => segundos ? iniciarQuiz(null, 100, nome, true, segundos) : iniciarQuiz(cat, perguntas.length, nome);
  document.getElementById("inicio").onclick = ecraInicio;
  const be = document.getElementById("erros");
  if (be) be.onclick = () => { sessao = { cat, nome: nome + " · erros", perguntas: baralhar(erros), i: 0, certas: 0, erros: [], segundos: 0 }; mostrarPergunta(); };
  window.scrollTo(0, 0);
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
        <div class="face tras"><div>${esc(p.a)}${p.e ? `<small>${esc(p.e)}</small>` : ""}</div></div>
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
  const lista = BANCO.filter(p => p.cat === cat && !p.q.includes("corresponde a que") && !p.q.includes("é a capital de que país"));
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

document.getElementById("btn-home").onclick = () => { if (sessao?.timer) clearInterval(sessao.timer); sessao = null; ecraInicio(); };
document.getElementById("btn-reset").onclick = () => {
  if (confirm("Apagar todo o progresso? Isto não pode ser desfeito.")) { estado = { prog: {}, xp: 0, streak: 0, ultimoDia: null }; guardar(); atualizarTopo(); ecraInicio(); }
};

atualizarTopo();
ecraInicio();
