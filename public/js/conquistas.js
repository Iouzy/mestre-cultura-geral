// =====================================================================
//  Conquistas e medalhas (bronze, prata e ouro).
//  Quase tudo se calcula a partir do progresso (por isso conta também o
//  que já foi feito antes de existirem conquistas). O resto são "marcos"
//  guardados em estado.marcos (séries, quizzes perfeitos, desafios...).
//  Carregado antes de app.js; as funções só correm depois de tudo carregar.
// =====================================================================

const PATAMARES = ["", "bronze", "prata", "ouro"];
const NOME_PATAMAR = ["", "Bronze", "Prata", "Ouro"];

const CONQUISTAS = [
  { id: "inicio", nome: "Primeiros passos", icone: "play", metas: [1], valor: e => e.respostas,
    desc: () => "Responde à tua primeira pergunta." },
  { id: "respostas", nome: "Incansável", icone: "zap", metas: [100, 1000, 5000], valor: e => e.respostas,
    desc: n => `Responde a ${fmt(n)} perguntas.` },
  { id: "dominadas", nome: "Erudito", icone: "brain", metas: [50, 250, 1000], valor: e => e.dominadas,
    desc: n => `Domina ${fmt(n)} perguntas.` },
  { id: "sequencia", nome: "Constante", icone: "flame", metas: [3, 7, 30], valor: e => e.sequencia,
    desc: n => `Estuda ${n} dias seguidos.` },
  { id: "licoes", nome: "Aluno aplicado", icone: "cap", metas: [10, 50, 150], valor: e => e.licoes,
    desc: n => `Conclui ${n} lições.` },
  { id: "nivel", nome: "Sábio", icone: "star", metas: [5, 10, 20], valor: e => e.nivel,
    desc: n => `Chega ao nível ${n}.` },
  { id: "explorador", nome: "Explorador", icone: "globe", metas: [15], valor: e => e.areasTocadas,
    desc: () => "Responde a perguntas das 15 áreas." },
  { id: "especialista", nome: "Especialista", icone: "layers", metas: [1, 5, 15], valor: e => e.areasMeio,
    desc: n => n === 1 ? "Domina metade das perguntas de uma área." : `Domina metade das perguntas de ${n} áreas.` },
  { id: "bandeiras", nome: "Vexilólogo", icone: "flag", metas: [25, 100, 0], valor: e => e.bandeiras,
    desc: n => `Domina ${fmt(n)} bandeiras.` },
  { id: "serie", nome: "Em chamas", icone: "flame", metas: [10, 25, 50], valor: e => e.m.serie || 0,
    desc: n => `Acerta ${n} perguntas seguidas numa sessão.` },
  { id: "perfeito", nome: "Sem falhas", icone: "circle-check", metas: [1, 5, 20], valor: e => e.m.perfeitos || 0,
    desc: n => n === 1 ? "Acerta tudo num quiz de 10 ou mais perguntas." : `Acerta tudo em ${n} quizzes de 10 ou mais perguntas.` },
  { id: "relampago", nome: "Relâmpago", icone: "timer", metas: [10, 20, 30], valor: e => e.m.relampago || 0,
    desc: n => `Acerta ${n} perguntas num Relâmpago de 60 segundos.` },
  { id: "fracos", nome: "Sem medo dos erros", icone: "dumbbell", metas: [1, 10, 30], valor: e => e.m.fracos || 0,
    desc: n => n === 1 ? "Faz um treino dos pontos fracos." : `Faz ${n} treinos dos pontos fracos.` },
  { id: "desafiador", nome: "Desafiador", icone: "swords", metas: [1, 5, 20], valor: e => e.m.desafios || 0,
    desc: n => n === 1 ? "Cria o teu primeiro desafio." : `Cria ${n} desafios.` },
  { id: "campeao", nome: "Campeão", icone: "trophy", metas: [1, 5, 20], valor: e => (e.m.vitorias || []).length,
    desc: n => n === 1 ? "Ganha um desafio contra um amigo." : `Ganha ${n} desafios contra amigos.` },
  { id: "madrugador", nome: "Madrugador", icone: "sun", metas: [1], valor: e => e.m.madrugador ? 1 : 0,
    desc: () => "Estuda entre as 5 e as 8 da manhã." },
  { id: "coruja", nome: "Coruja", icone: "moon", metas: [1], valor: e => e.m.coruja ? 1 : 0,
    desc: () => "Estuda depois da meia-noite." },
];

function dadosParaConquistas() {
  let respostas = 0;
  for (const r of Object.values(estado.prog)) respostas += (r.certas || 0) + (r.erradas || 0);
  const areas = Object.keys(CATEGORIAS).map(id => progressoCat(id));
  const bandeiras = BANCO.filter(p => p.fonte === "bandeiras");
  return {
    respostas,
    dominadas: progressoCat(null).dominadas,
    sequencia: Math.max(estado.melhor || 0, estado.streak || 0),
    licoes: Object.keys(estado.licoes || {}).length,
    nivel: nivelDe(estado.xp),
    areasTocadas: areas.filter(a => a.vistas > 0).length,
    areasMeio: areas.filter(a => a.pct >= 50).length,
    bandeiras: bandeiras.filter(p => (estado.prog[p.id]?.caixa || 0) >= CAIXA_DOMINADA).length,
    totalBandeiras: bandeiras.length,
    m: estado.marcos || {},
  };
}

// Metas efetivas (a de ouro das bandeiras é o total de bandeiras).
const metasDe = (c, e) => c.metas.map(m => m || e.totalBandeiras);
const patamarDe = (c, e) => metasDe(c, e).filter(m => c.valor(e) >= m).length;
// Conquistas com uma só meta valem como ouro.
const corDe = (c, n) => !n ? 0 : c.metas.length === 1 ? 3 : n;
const totalMedalhas = () => CONQUISTAS.reduce((s, c) => s + c.metas.length, 0);
const medalhasGanhas = () => CONQUISTAS.reduce((s, c) => s + Math.min(c.metas.length, (estado.conquistas || {})[c.id] || 0), 0);

// Marcos (coisas que não se deduzem do progresso)
function marcar(chave, valor) {
  estado.marcos = estado.marcos || {};
  const m = estado.marcos;
  if (valor === "+1") m[chave] = (m[chave] || 0) + 1;
  else if (typeof valor === "number") m[chave] = Math.max(m[chave] || 0, valor);
  else if (valor === true) m[chave] = true;
  else if (typeof valor === "string") { m[chave] = m[chave] || []; if (!m[chave].includes(valor)) m[chave].push(valor); m[chave] = m[chave].slice(-200); }
}

function juntarMarcos(a = {}, b = {}) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const u = r[k];
    if (typeof v === "number") r[k] = Math.max(u || 0, v);
    else if (typeof v === "boolean") r[k] = !!u || v;
    else if (Array.isArray(v)) r[k] = [...new Set([...(u || []), ...v])].slice(-200);
    else if (u === undefined) r[k] = v;
  }
  return r;
}
function juntarConquistas(a = {}, b = {}) {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = Math.max(r[k] || 0, v || 0);
  return r;
}

// Vê o que foi desbloqueado; mostra avisos (a não ser que silencioso) e devolve as novas.
function verificarConquistas({ silencioso = false, destino = null } = {}) {
  const primeiraVez = !estado.conquistas;
  estado.conquistas = estado.conquistas || {};
  const e = dadosParaConquistas();
  const novas = [];
  for (const c of CONQUISTAS) {
    const n = patamarDe(c, e), antes = estado.conquistas[c.id] || 0;
    if (n > antes) {
      estado.conquistas[c.id] = n;
      for (let k = antes + 1; k <= n; k++) novas.push({ c, n: k });
    }
  }
  if (!novas.length) return novas;
  const alvo = destino || (typeof sessao !== "undefined" && sessao) || null;
  if (alvo && alvo.conquistasNovas) alvo.conquistasNovas.push(...novas);
  if (primeiraVez && !destino) {
    // Quem já tinha progresso não leva dezenas de avisos de uma vez.
    avisoConquista(null, `Já tens ${novas.length} ${novas.length === 1 ? "medalha" : "medalhas"}. Vê-as em Conquistas.`);
  } else if (!silencioso) {
    novas.slice(-3).forEach(({ c, n }) => avisoConquista({ c, n }));
  }
  return novas;
}

// ---------- Desenho das medalhas ----------
let idMedalha = 0;
const CORES_MEDALHA = {
  0: { a: "#1A1A1A", b: "#111111", fita1: "#232323", fita2: "#1B1B1B", traco: "#3D3D3D", icone: "#5E5C58" },
  1: { a: "#F0B98A", b: "#9A5B32", fita1: "#8A4A24", fita2: "#B86E3E", traco: "#FFD9BA", icone: "#3B1F0E" },
  2: { a: "#F4F6F8", b: "#8E979F", fita1: "#4E5762", fita2: "#77818C", traco: "#FFFFFF", icone: "#2A3036" },
  3: { a: "#FFE08A", b: "#C4860F", fita1: "#8F6206", fita2: "#C99419", traco: "#FFF3C4", icone: "#3E2A00" },
};
function medalha(cor, nomeIcone, tamanho = 72, rotulo = "") {
  const k = CORES_MEDALHA[cor], g = `med${++idMedalha}`;
  const icone = ICONES[nomeIcone] || "";
  return `<svg class="medalha${cor ? "" : " bloqueada"}" width="${tamanho}" height="${tamanho * 1.15}" viewBox="0 0 80 92" ${rotulo ? `role="img" aria-label="${rotulo}"` : `aria-hidden="true"`} focusable="false">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${k.a}"/><stop offset="1" stop-color="${k.b}"/></linearGradient></defs>
    <path d="M22 2 H38 L46 34 H30 Z" fill="${k.fita1}"/>
    <path d="M58 2 H42 L34 34 H50 Z" fill="${k.fita2}"/>
    <circle cx="40" cy="58" r="30" fill="url(#${g})"/>
    <circle cx="40" cy="58" r="24.5" fill="none" stroke="${k.traco}" stroke-opacity="${cor ? .55 : 1}" stroke-width="1.2"/>
    <g transform="translate(24.4 42.4) scale(1.3)" fill="none" stroke="${k.icone}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icone}</g>
  </svg>`;
}

// ---------- Avisos ("Nova conquista") ----------
function avisoConquista(item, texto = "") {
  let zona = document.getElementById("avisos");
  if (!zona) {
    zona = document.createElement("div");
    zona.id = "avisos";
    zona.className = "avisos";
    zona.setAttribute("role", "status");
    zona.setAttribute("aria-live", "polite");
    document.body.appendChild(zona);
  }
  const el = document.createElement("a");
  el.className = "aviso-conquista";
  el.href = "#/conquistas";
  el.innerHTML = item
    ? `${medalha(corDe(item.c, item.n), item.c.icone, 40)}<span><small>Nova conquista</small><b>${esc(item.c.nome)}${item.c.metas.length > 1 ? `, ${NOME_PATAMAR[item.n]}` : ""}</b></span>`
    : `${medalha(3, "award", 40)}<span><small>Conquistas</small><b>${esc(texto)}</b></span>`;
  zona.appendChild(el);
  requestAnimationFrame(() => el.classList.add("visivel"));
  setTimeout(() => { el.classList.remove("visivel"); setTimeout(() => el.remove(), 400); }, 5000);
}

// ---------- Página ----------
function ecraConquistas() {
  verificarConquistas({ silencioso: true });
  const e = dadosParaConquistas();
  const ganhas = medalhasGanhas(), total = totalMedalhas();
  render(`
    <h1 class="titulo">Conquistas</h1>
    <p class="sub">Tens ${plural(ganhas, "medalha", "medalhas")} de ${fmt(total)}. Cada conquista tem medalhas de bronze, prata e ouro.</p>
    <div style="margin-top:16px">${barra(ganhas / total * 100)}</div>
    <ul class="conquistas-grelha">
      ${CONQUISTAS.map(c => {
        const metas = metasDe(c, e), n = patamarDe(c, e), v = c.valor(e);
        const proxima = metas[n];
        const cor = corDe(c, n);
        const estadoTxt = n ? (c.metas.length > 1 ? NOME_PATAMAR[n] : "Desbloqueada") : "Por desbloquear";
        return `<li class="conquista${n ? "" : " bloqueada"}">
          ${medalha(cor, c.icone, 64, `${c.nome}: ${estadoTxt}`)}
          <div class="conquista-texto">
            <h2>${esc(c.nome)}</h2>
            <p class="sub pequeno">${c.desc(proxima || metas[metas.length - 1])}</p>
            ${proxima ? "" : `<p class="feito">${icone("check")}${c.metas.length > 1 ? "Todas as medalhas" : "Desbloqueada"}</p>`}
            ${proxima ? `<div class="conquista-progresso">${barra(Math.min(100, v / proxima * 100))}<span class="num">${fmt(Math.min(v, proxima))} de ${fmt(proxima)}</span></div>` : ""}
            ${c.metas.length > 1 ? `<p class="patamares" aria-hidden="true">${[1, 2, 3].map(k => `<span class="pip ${k <= n ? PATAMARES[k] : ""}"></span>`).join("")}</p>` : ""}
          </div>
        </li>`;
      }).join("")}
    </ul>`, { titulo: "Conquistas" });
}

// Bloco para o ecrã de resultado.
function blocoNovasConquistas(lista) {
  if (!lista || !lista.length) return "";
  return `<section class="secao" aria-labelledby="h-novas-conq"><h2 id="h-novas-conq">Conquistas desbloqueadas</h2>
    <ul class="novas-conquistas">${lista.map(({ c, n }) => `<li>${medalha(corDe(c, n), c.icone, 56)}<span><b>${esc(c.nome)}</b><span class="sub pequeno">${c.metas.length > 1 ? NOME_PATAMAR[n] : "Desbloqueada"}</span></span></li>`).join("")}</ul>
    <p style="margin-top:12px"><a class="link" href="#/conquistas">Ver todas as conquistas</a></p></section>`;
}
