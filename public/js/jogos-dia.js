// =====================================================================
//  Jogos do dia (País mistério, Grelha do dia) e Concelho mistério.
//  Carregado depois de jogos.js e antes de app.js.
//  Os jogos do dia são iguais para toda a gente: o país e a grelha saem
//  de um gerador com semente (a data), sem precisar do servidor.
// =====================================================================

// ---------- Sorte com semente ----------
function semente(texto) {
  let h = 2166136261;
  for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function aleatorioDe(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function baralharCom(lista, rnd) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  return a;
}

// ---------- Datas ----------
const numeroDia = (dia = hoje()) => Math.round(Date.UTC(+dia.slice(0, 4), +dia.slice(5, 7) - 1, +dia.slice(8, 10)) / DIA);
const diaDeNumero = n => new Date(n * DIA).toISOString().slice(0, 10);
const diaAntes = dia => diaDeNumero(numeroDia(dia) - 1);
const dataCurtaDia = (dia = hoje()) => dataCurta(new Date(numeroDia(dia) * DIA));
const dataTexto = dia => dia.split("-").reverse().join("/");

// ---------- Registo de cada jogo do dia (estado.jogosDia) ----------
// { dia, fim, ganhou, n (progresso), seq (dias seguidos), melhor, ...dados do jogo }
function registoDoDia(id) {
  const r = estado.jogosDia?.[id];
  return r && r.dia === hoje() ? r : null;
}
function novoRegistoDoDia(id, dados) {
  estado.jogosDia = estado.jogosDia || {};
  const antes = estado.jogosDia[id];
  const seguido = antes && antes.fim && antes.ganhou && antes.dia === diaAntes(hoje());
  const r = { dia: hoje(), seqAntes: seguido ? antes.seq || 0 : 0, melhor: antes?.melhor || 0, fim: false, n: 0, ...dados };
  estado.jogosDia[id] = r;
  guardar();
  return r;
}
function fecharRegistoDoDia(r, ganhou) {
  r.fim = true;
  r.ganhou = ganhou;
  r.seq = ganhou ? (r.seqAntes || 0) + 1 : 0;
  r.melhor = Math.max(r.melhor || 0, r.seq);
  guardar();
}
// Junta o que vem da nuvem com o que está no navegador (ver juntar() em app.js).
function juntarJogosDia(a = {}, b = {}) {
  const r = { ...(a || {}) };
  for (const [k, y] of Object.entries(b || {})) {
    const x = r[k];
    if (!y) continue;
    let fica = x;
    if (!x || (y.dia || "") > (x.dia || "")) fica = y;
    else if (y.dia === x.dia && ((y.fim && !x.fim) || (!!y.fim === !!x.fim && (y.n || 0) > (x.n || 0)))) fica = y;
    r[k] = x ? { ...fica, melhor: Math.max(x.melhor || 0, y.melhor || 0) } : fica;
  }
  return r;
}

// Partilhar o resultado (Web Share no telemóvel; no computador, copia).
async function partilharTexto(texto, botao) {
  if (navigator.share) {
    try { await navigator.share({ text: texto }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  try {
    await navigator.clipboard.writeText(texto);
    botao.innerHTML = `${icone("check")}Resultado copiado`;
    anunciar("Resultado copiado. Cola-o onde quiseres.");
  } catch (_) {
    anunciar("Não foi possível copiar o resultado.");
  }
}
const linkJogo = id => `${location.origin}${location.pathname}#/jogo/${id}`;

// Cartões do início: os três jogos do dia e o que já fizeste em cada um.
function cartoesDoDia() {
  const d = estado.diario?.dia === hoje() ? estado.diario : null;
  const m = registoDoDia("pais-misterio"), g = registoDoDia("grelha");
  const cheias = g ? g.casas.filter(Boolean).length : 0;
  const cartao = (href, ic, nome, texto, feito) => `<a class="diario-cartao${feito ? " feito" : ""}" href="${href}">
      <span class="diario-icone">${icone(feito ? "check" : ic)}</span>
      <span><b>${nome}</b><span class="sub">${texto}</span></span>
      ${icone("chevron")}
    </a>`;
  return [
    cartao("#/diario", "calendar", "Desafio do dia", d ? `Já jogaste: ${fmt(d.certas)} de ${fmt(d.total)}. Vê o placar.`
      : "As mesmas 10 perguntas para toda a gente. Só uma tentativa.", !!d),
    cartao("#/jogo/pais-misterio", "compass", "País mistério", m?.fim
      ? (m.ganhou ? `Acertaste à ${fmt(m.tent.length)}.ª tentativa.${m.seq > 1 ? ` ${fmt(m.seq)} dias seguidos.` : ""}` : "Hoje escapou. Amanhã há outro país.")
      : m?.tent?.length ? `Vais em ${fmt(m.tent.length)} de ${TENTATIVAS_MISTERIO} tentativas.` : "Um país por dia. Seis tentativas para o descobrir.", !!m?.fim),
    cartao("#/jogo/grelha", "grid", "Grelha do dia", g?.fim ? `Encheste ${fmt(cheias)} de 9 casas.`
      : g?.n ? `${fmt(cheias)} de 9 casas. Ainda podes continuar.` : "Nove casas para encher com países.", !!g?.fim),
  ].join("");
}

// =====================================================================
//  País mistério: escreves um país e vês a distância e a direção até ao
//  país escondido (de capital a capital). Seis tentativas.
// =====================================================================
const TENTATIVAS_MISTERIO = 6;
const paisesMisterio = () => Object.keys(PAISES_MAPA).filter(c => JOGOS_GEO[c] && (popDe(c) >= 3e6 || areaDe(c) >= 4e5)).sort();
function paisMisterioDoDia(dia = hoje()) {
  const lista = baralharCom(paisesMisterio(), aleatorioDe(semente("pais-misterio")));
  return lista[numeroDia(dia) % lista.length];
}
const posCapital = c => [JOGOS_GEO[c][2], JOGOS_GEO[c][3]];
// Rumo inicial de a para b, em graus a partir do norte.
function rumo(a, b) {
  const r = Math.PI / 180, la1 = a[0] * r, la2 = b[0] * r, dl = (b[1] - a[1]) * r;
  const y = Math.sin(dl) * Math.cos(la2), x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl);
  return (Math.atan2(y, x) / r + 360) % 360;
}
const RUMOS = ["norte", "nordeste", "este", "sudeste", "sul", "sudoeste", "oeste", "noroeste"];
const nomeRumo = g => RUMOS[Math.round(g / 45) % 8];
function avaliarTentativa(c, alvo) {
  if (c === alvo) return { c, certo: true, km: 0, graus: 0, perto: 100 };
  const km = distanciaKm(posCapital(c), posCapital(alvo));
  return { c, certo: false, km, graus: rumo(posCapital(c), posCapital(alvo)), perto: Math.min(99, Math.max(0, Math.round(100 * (1 - km / 20000)))),
           vizinho: vizinhosDe(c).includes(alvo) };
}
const nivelPerto = a => a.certo ? "q4" : a.perto >= 90 ? "q3" : a.perto >= 70 ? "q2" : "q1";
const kmRedondo = km => km < 100 ? Math.round(km) : Math.round(km / 10) * 10;

function linhaTentativa(a) {
  const flag = temBandeira.has(a.c) ? imgPais(a.c, "bandeira-mini") : `<span class="bandeira-mini"></span>`;
  if (a.certo) return `<li class="tentativa certa">${flag}<span class="t-nome">${esc(nomePais(a.c))}</span><span class="t-info">${icone("circle-check")}Certo</span></li>`;
  return `<li class="tentativa">${flag}<span class="t-nome">${esc(nomePais(a.c))}${a.vizinho ? ` <span class="t-viz">vizinho</span>` : ""}</span>
    <span class="t-info"><span class="t-km">${fmt(kmRedondo(a.km))} km</span>
    <span class="t-rumo" style="--rumo:${Math.round(a.graus)}deg" title="Para ${nomeRumo(a.graus)}">${icone("arrow-up")}</span><span class="so-leitor">para ${nomeRumo(a.graus)}</span>
    <span class="t-perto ${nivelPerto(a)}">${fmt(a.perto)}%</span></span></li>`;
}
function pintarMapaMisterio(av, alvo = null) {
  const svg = main.querySelector(".misterio-mapa");
  if (!svg) return;
  for (const a of av) svg.querySelectorAll(`[data-c="${a.c}"]`).forEach(el => el.classList.add("tentado", nivelPerto(a)));
  if (alvo) svg.querySelectorAll(`[data-c="${alvo}"]`).forEach(el => el.classList.add("alvo"));
}

function abrirPaisMisterio(treino = false) {
  comMapa(() => {
    let reg = null, alvo;
    if (!treino) {
      alvo = paisMisterioDoDia();
      reg = registoDoDia("pais-misterio");
      if (reg && reg.alvo !== alvo) reg = null;
      if (reg?.fim) return fimPaisMisterio(reg.tent, reg.alvo, { reg });
      if (!reg) reg = novoRegistoDoDia("pais-misterio", { alvo, tent: [] });
    } else {
      alvo = baralhar(paisesMisterio())[0];
    }
    const j = novoJogo({ modo: "pais-misterio", nome: "País mistério", alvo, treino, reg, tent: reg ? reg.tent.slice() : [] });
    j.terminar = () => { sairJogo(); irPara("jogos"); };
    desenharMisterio({ foco: true });
  });
}

function desenharMisterio({ foco = false, dica = "" } = {}) {
  const j = jogo, n = j.tent.length;
  const av = j.tent.map(c => avaliarTentativa(c, j.alvo));
  const cont = emNome(CONTINENTES_MAPA[PAISES_MAPA[j.alvo][1]]);
  const pista = n >= 5 ? `Pista: fica ${cont} e começa por ${nomePais(j.alvo)[0]}.`
    : n >= 3 ? `Pista: fica ${cont}.`
    : n ? "Segue a seta: ela aponta para o país mistério." : "Começa por um país qualquer.";
  render(`
    ${topoJogo({ progresso: n / TENTATIVAS_MISTERIO * 100, contador: `${fmt(n)} de ${TENTATIVAS_MISTERIO}`,
                 contexto: j.treino ? "País mistério, treino" : `País mistério de ${dataCurtaDia()}`, icone: "compass" })}
    <h1 class="pergunta">Que país é?</h1>
    <p class="sub">Escreve um país. Dizemos a que distância fica da capital do país mistério e para que lado tens de ir.</p>
    ${av.length ? `<ol class="tentativas" aria-label="As tuas tentativas">${av.map(linhaTentativa).join("")}</ol>` : ""}
    <p class="sub pequeno" id="dica-ronda">${esc(dica ? `${dica} ${pista}` : pista)}</p>
    <div class="escrever">
      <label class="so-leitor" for="resposta">Nome do país</label>
      <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Escreve um país…">
      <button class="btn principal" type="button" id="tentar">Tentar</button>
    </div>
    <div class="mapa-jogo-quadro">${svgMapaJogo("mundo", "misterio-mapa").html}</div>`,
    { titulo: "País mistério", sessao: true, foco });
  pintarMapaMisterio(av);
  document.getElementById("sair").onclick = () => j.terminar();
  const entrada = document.getElementById("resposta");
  if (!foco) entrada.focus({ preventScroll: true });
  if (dica) anunciar(dica);
  const tentar = () => {
    if (jogo !== j) return;
    const v = entrada.value.trim();
    if (!v) return;
    const c = INDICE_PAISES.get(normPais(v));
    const recusar = t => { dicaRonda(t); abanarEl(entrada); entrada.select(); };
    if (!c) return recusar("Não conhecemos esse país. Verifica a ortografia.");
    if (!JOGOS_GEO[c]) return recusar("Esse país não entra neste jogo. Experimenta outro.");
    if (j.tent.includes(c)) return recusar(`Já tentaste ${nomePais(c)}.`);
    j.tent.push(c);
    if (j.reg) { j.reg.tent = j.tent.slice(); j.reg.n = j.tent.length; guardar(); }
    const certo = c === j.alvo;
    if (certo || j.tent.length >= TENTATIVAS_MISTERIO) return acabarMisterio(certo);
    const a = avaliarTentativa(c, j.alvo);
    desenharMisterio({ dica: `${nomePais(c)}: ${fmt(kmRedondo(a.km))} km, para ${nomeRumo(a.graus)}.${a.vizinho ? " E faz fronteira com o país mistério." : ""}` });
  };
  entrada.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); tentar(); } });
  document.getElementById("tentar").onclick = tentar;
}

function acabarMisterio(ganhou) {
  const j = jogo;
  j.feitas = 1;
  j.certas = ganhou ? 1 : 0;
  if (ganhou) {
    const xp = Math.max(10, 34 - 4 * j.tent.length);
    ganharXpJogo(j.treino ? Math.round(xp / 2) : xp, 1);
  }
  if (j.reg) fecharRegistoDoDia(j.reg, ganhou);
  fimPaisMisterio(j.tent, j.alvo, { reg: j.reg, treino: j.treino });
}

function textoPartilhaMisterio(reg, av) {
  const ganhou = av.length && av[av.length - 1].certo;
  const quadrados = av.map(a => a.certo ? "🟩" : a.perto >= 90 ? "🟨" : a.perto >= 70 ? "🟧" : "🟥").join("");
  return `${MARCA}\nPaís mistério de ${dataTexto(reg.dia)}: ${ganhou ? av.length : "X"}/${TENTATIVAS_MISTERIO}\n${quadrados}\n${linkJogo("pais-misterio")}`;
}

function fimPaisMisterio(tent, alvo, { reg = null, treino = false } = {}) {
  const av = tent.map(c => avaliarTentativa(c, alvo));
  const ganhou = tent[tent.length - 1] === alvo;
  const n = tent.length;
  const seq = reg && reg.seq > 1 ? `<p class="sub" style="margin-top:8px">${icone("flame")} ${fmt(reg.seq)} dias seguidos a acertar.${reg.melhor > reg.seq ? ` O teu melhor: ${fmt(reg.melhor)}.` : ""}</p>` : "";
  fimDeJogo({
    nome: treino ? "País mistério, treino" : `País mistério de ${dataCurtaDia(reg?.dia)}`,
    titulo: ganhou ? (n === 1 ? "À primeira." : n <= 3 ? "Muito bem." : "Encontraste.") : "Desta vez escapou.",
    numero: ganhou ? fmt(n) : "0",
    legenda: ganhou ? `de ${TENTATIVAS_MISTERIO} ${n === 1 ? "tentativa" : "tentativas"}` : `de ${TENTATIVAS_MISTERIO} certas`,
    extra: `
      <div class="misterio-fim">
        ${temBandeira.has(alvo) ? imgPais(alvo, "bandeira-media", `Bandeira ${dePais(alvo)}`) : ""}
        <p>O país mistério era <strong>${esc(nomeComArtigo(alvo))}</strong>.</p>
      </div>
      ${seq}
      ${av.length ? `<ol class="tentativas" aria-label="As tuas tentativas">${av.map(linhaTentativa).join("")}</ol>` : ""}
      ${reg ? `<p class="sub" style="margin-top:16px">Amanhã há outro país, igual para toda a gente.</p>
        <div class="botoes"><button class="btn grande" type="button" id="partilhar-res">${icone("share")}Partilhar resultado</button></div>` : ""}`,
    rotuloDenovo: reg ? "Jogar um treino" : "Jogar outra vez",
    recomecar: () => abrirPaisMisterio(true),
  });
  const b = document.getElementById("partilhar-res");
  if (b) b.onclick = () => partilharTexto(textoPartilhaMisterio(reg, av), b);
}

// =====================================================================
//  Grelha do dia: 3 linhas × 3 colunas de regras. Em cada casa, um país
//  que cumpra as duas. Cada país só pode ser usado uma vez; 3 erros e acaba.
// =====================================================================
const ERROS_GRELHA = 3;
let _catsGrelha = null;
function categoriasGrelha() {
  if (_catsGrelha) return _catsGrelha;
  const ue = new Set(LISTAS.find(l => l.id === "ue").itens);
  const nome = c => semAcentos(nomePais(c));
  const linhas = [
    ...Object.entries(CONTINENTES_MAPA).map(([k, n]) => ({ id: `c-${k}`, fam: "cont", nome: n, teste: c => PAISES_MAPA[c][1] === k, nao: `não fica ${emNome(n)}` })),
    { id: "ue", fam: "ue", nome: "União Europeia", teste: c => ue.has(c), nao: "não é da União Europeia" },
    ...["cn", "ru", "br", "fr", "de", "in", "cd", "tr", "sa", "ar", "za", "ir"].map(v => ({
      id: `v-${v}`, fam: "viz", nome: `Vizinho ${dePais(v)}`, teste: c => vizinhosDe(c).includes(v), nao: `não faz fronteira com ${nomeComArtigo(v)}` })),
  ];
  const colunas = [
    ...["a", "b", "c", "e", "g", "m", "n", "p", "s", "t"].map(l => ({
      id: `i-${l}`, fam: "inicio", nome: `Começa por ${l.toUpperCase()}`, teste: c => nome(c).startsWith(l), nao: `não começa por ${l.toUpperCase()}` })),
    { id: "f-a", fam: "fim", nome: "Acaba em A", teste: c => /a$/.test(nome(c)), nao: "não acaba em A" },
    { id: "f-o", fam: "fim", nome: "Acaba em O", teste: c => /o$/.test(nome(c)), nao: "não acaba em O" },
    { id: "pop-50", fam: "pop", nome: "Mais de 50 milhões de habitantes", teste: c => popDe(c) > 50e6, nao: "não tem mais de 50 milhões de habitantes" },
    { id: "pop-5", fam: "pop", nome: "Menos de 5 milhões de habitantes", teste: c => popDe(c) < 5e6, nao: "não tem menos de 5 milhões de habitantes" },
    { id: "area-1m", fam: "area", nome: "Mais de 1 milhão de km²", teste: c => areaDe(c) > 1e6, nao: "não tem mais de 1 milhão de km²" },
    { id: "area-100k", fam: "area", nome: "Menos de 100 000 km²", teste: c => areaDe(c) < 1e5, nao: "não tem menos de 100 000 km²" },
    { id: "viz-0", fam: "nviz", nome: "Sem fronteiras terrestres", teste: c => vizinhosDe(c).length === 0, nao: "tem fronteiras terrestres" },
    { id: "viz-5", fam: "nviz", nome: "5 vizinhos ou mais", teste: c => vizinhosDe(c).length >= 5, nao: "não tem 5 vizinhos ou mais" },
    { id: "palavras", fam: "palavras", nome: "Nome com mais de uma palavra", teste: c => /\s/.test(nomePais(c).trim()), nao: "tem o nome numa só palavra" },
  ];
  const porId = new Map([...linhas, ...colunas].map(x => [x.id, x]));
  _catsGrelha = { linhas, colunas, porId };
  return _catsGrelha;
}
const catGrelha = id => categoriasGrelha().porId.get(id);
const paisesGrelha = () => Object.keys(PAISES_MAPA).filter(c => JOGOS_GEO[c]);
// Países que cumprem cada regra (calculado uma vez).
const conjuntoCat = cat => cat.conj || (cat.conj = new Set(paisesGrelha().filter(cat.teste)));
const respostasCasa = (l, c) => [...conjuntoCat(l)].filter(p => conjuntoCat(c).has(p));

// Há maneira de encher as 9 casas com países diferentes? (emparelhamento simples)
function temSolucao(casas) {
  const dono = new Map();
  const tentar = (i, vistos) => {
    for (const p of casas[i]) {
      if (vistos.has(p)) continue;
      vistos.add(p);
      if (!dono.has(p) || tentar(dono.get(p), vistos)) { dono.set(p, i); return true; }
    }
    return false;
  };
  return casas.every((_, i) => tentar(i, new Set()));
}
// Escolhe 3 linhas e depois as colunas que dão pelo menos 3 países em cada casa.
function gerarGrelha(rnd) {
  const { linhas, colunas } = categoriasGrelha();
  for (let t = 0; t < 500; t++) {
    const ls = baralharCom(linhas, rnd).slice(0, 3);
    if (ls.filter(x => x.fam === "viz").length > 1) continue;
    const cs = [];
    for (const c of baralharCom(colunas, rnd)) {
      if (cs.some(x => x.fam === c.fam)) continue;
      if (ls.every(l => respostasCasa(l, c).length >= 3)) cs.push(c);
      if (cs.length === 3) break;
    }
    if (cs.length < 3) continue;
    const casas = [];
    for (const l of ls) for (const c of cs) casas.push(respostasCasa(l, c));
    if (!temSolucao(casas)) continue;
    return { linhas: ls.map(x => x.id), colunas: cs.map(x => x.id) };
  }
  return { linhas: ["c-europa", "c-africa", "c-asia"], colunas: ["i-m", "pop-5", "f-a"] };
}

function abrirGrelha(treino = false) {
  let reg = null, g;
  if (!treino) {
    reg = registoDoDia("grelha");
    if (!reg) reg = novoRegistoDoDia("grelha", { ...gerarGrelha(aleatorioDe(semente("grelha:" + hoje()))), casas: Array(9).fill(null), erros: 0 });
    if (reg.fim) return fimGrelha(reg, { diario: true });
    g = reg;
  } else {
    g = { ...gerarGrelha(Math.random), casas: Array(9).fill(null), erros: 0 };
  }
  const j = novoJogo({ modo: "grelha", nome: "Grelha do dia", treino, reg, g, sel: g.casas.indexOf(null) });
  j.terminar = () => { sairJogo(); irPara("jogos"); };
  desenharGrelha({ foco: true });
}

function tabelaGrelha(g, { sel = -1, fim = false } = {}) {
  const L = g.linhas.map(catGrelha), C = g.colunas.map(catGrelha);
  const casa = (l, c, i) => {
    const p = g.casas[i];
    if (p) return `<div class="casa cheia">${temBandeira.has(p) ? imgPais(p, "bandeira-mini") : ""}<span>${esc(nomePais(p))}</span></div>`;
    if (fim) {
      const outras = respostasCasa(l, c).filter(x => !g.casas.includes(x));
      return `<div class="casa vazia-fim"><span>${outras.length ? esc(nomePais(outras[0])) : ""}</span>${outras.length > 1 ? `<small>e mais ${fmt(outras.length - 1)}</small>` : ""}</div>`;
    }
    return `<button class="casa${i === sel ? " sel" : ""}" type="button" data-i="${i}" aria-pressed="${i === sel}" aria-label="${esc(l.nome)}; ${esc(c.nome)}"></button>`;
  };
  return `<table class="grelha${fim ? " fim" : ""}">
    <caption class="so-leitor">Grelha: cada casa pede um país da linha e da coluna</caption>
    <thead><tr><td></td>${C.map(c => `<th scope="col">${esc(c.nome)}</th>`).join("")}</tr></thead>
    <tbody>${L.map((l, li) => `<tr><th scope="row">${esc(l.nome)}</th>${C.map((c, ci) => `<td>${casa(l, c, li * 3 + ci)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table>`;
}

function desenharGrelha({ foco = false, dica = "", erro = false } = {}) {
  const j = jogo, g = j.g;
  const cheias = g.casas.filter(Boolean).length;
  const ls = g.linhas.map(catGrelha), cs = g.colunas.map(catGrelha);
  const sel = j.sel;
  const pedido = sel >= 0 ? `Casa escolhida: ${ls[Math.floor(sel / 3)].nome} e ${cs[sel % 3].nome.charAt(0).toLowerCase() + cs[sel % 3].nome.slice(1)}.` : "Escolhe uma casa vazia.";
  render(`
    ${topoJogo({ progresso: cheias / 9 * 100, contador: `${fmt(g.erros)} de ${ERROS_GRELHA} erros`,
                 contexto: j.treino ? "Grelha, treino" : `Grelha de ${dataCurtaDia()}`, icone: "grid" })}
    <h1 class="pergunta">Um país para cada casa</h1>
    <p class="sub">Toca numa casa e escreve um país que cumpra a regra da linha e a da coluna. Cada país só entra uma vez.</p>
    ${tabelaGrelha(g, { sel })}
    <p class="sub pequeno${erro ? " aviso-texto" : ""}" id="dica-ronda">${esc(dica || pedido)}</p>
    <div class="escrever">
      <label class="so-leitor" for="resposta">Nome do país</label>
      <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Escreve um país…">
      <button class="btn principal" type="button" id="por">Pôr</button>
    </div>
    <div class="botoes"><button class="btn" type="button" id="desistir">Desistir e ver respostas</button></div>`,
    { titulo: "Grelha do dia", sessao: true, foco });
  document.getElementById("sair").onclick = () => j.terminar();
  const entrada = document.getElementById("resposta");
  if (!foco) entrada.focus({ preventScroll: true });
  if (dica) anunciar(dica);
  main.querySelectorAll(".casa[data-i]").forEach(b => b.onclick = () => { j.sel = +b.dataset.i; desenharGrelha(); });
  document.getElementById("desistir").onclick = () => acabarGrelha();
  const por = () => {
    if (jogo !== j) return;
    const v = entrada.value.trim();
    if (!v) return;
    const recusar = t => { dicaRonda(t); abanarEl(entrada); entrada.select(); };
    if (j.sel < 0 || g.casas[j.sel]) return recusar("Escolhe primeiro uma casa vazia.");
    const c = INDICE_PAISES.get(normPais(v));
    if (!c) return recusar("Não conhecemos esse país. Verifica a ortografia.");
    if (!JOGOS_GEO[c]) return recusar("Esse país não entra neste jogo. Experimenta outro.");
    if (g.casas.includes(c)) return recusar(`${nomePais(c)} já está na grelha.`);
    const l = ls[Math.floor(j.sel / 3)], col = cs[j.sel % 3];
    const falhas = [l, col].filter(x => !x.teste(c)).map(x => x.nao);
    j.feitas++;
    if (!falhas.length) {
      g.casas[j.sel] = c;
      j.certas++;
      ganharXpJogo(j.treino ? 3 : 6, 1);
      const proxima = g.casas.findIndex((x, i) => !x && i > j.sel);
      j.sel = proxima >= 0 ? proxima : g.casas.indexOf(null);
    } else {
      g.erros++;
    }
    g.n = g.casas.filter(Boolean).length + g.erros;
    if (j.reg) guardar();
    if (g.casas.every(Boolean) || g.erros >= ERROS_GRELHA) return acabarGrelha();
    desenharGrelha({ erro: !!falhas.length, dica: falhas.length ? `${nomePais(c)} ${listaPt(falhas)}. Perdeste uma vida.` : `${nomePais(c)} está certo.` });
  };
  entrada.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); por(); } });
  document.getElementById("por").onclick = por;
}

function acabarGrelha() {
  const j = jogo;
  if (!j) return;
  const g = j.g;
  if (g.casas.every(Boolean)) ganharXpJogo(j.treino ? 5 : 10, 1);
  if (j.reg) fecharRegistoDoDia(j.reg, true);
  fimGrelha(g, { diario: !!j.reg });
}

function fimGrelha(g, { diario = false } = {}) {
  const cheias = g.casas.filter(Boolean).length;
  const quadrados = [0, 1, 2].map(li => [0, 1, 2].map(ci => g.casas[li * 3 + ci] ? "🟩" : "⬛").join("")).join("\n");
  const texto = diario ? `${MARCA}\nGrelha de ${dataTexto(g.dia)}: ${cheias}/9\n${quadrados}\n${linkJogo("grelha")}` : "";
  fimDeJogo({
    nome: diario ? `Grelha de ${dataCurtaDia(g.dia)}` : "Grelha, treino",
    titulo: cheias === 9 ? "Grelha completa." : cheias >= 6 ? "Quase." : cheias >= 3 ? "Bom caminho." : "As grelhas também se aprendem.",
    numero: fmt(cheias), legenda: "de 9 casas",
    extra: `
      ${diario && g.seq > 1 ? `<p class="sub" style="margin-top:8px">${icone("flame")} ${fmt(g.seq)} dias seguidos a jogar.</p>` : ""}
      <section class="secao" style="margin-top:28px"><h2>A grelha</h2>
        ${tabelaGrelha(g, { fim: true })}
        <p class="sub pequeno" style="margin-top:8px">Nas casas vazias está um exemplo do que podia entrar.</p>
      </section>
      ${diario ? `<p class="sub" style="margin-top:16px">Amanhã há outra grelha, igual para toda a gente.</p>
        <div class="botoes"><button class="btn grande" type="button" id="partilhar-res">${icone("share")}Partilhar resultado</button></div>` : ""}`,
    rotuloDenovo: diario ? "Jogar uma grelha de treino" : "Jogar outra grelha",
    recomecar: () => abrirGrelha(true),
  });
  const b = document.getElementById("partilhar-res");
  if (b) b.onclick = () => partilharTexto(texto, b);
}

// =====================================================================
//  Concelho mistério: Pistas, mas com os concelhos de Portugal.
// =====================================================================
const CONCELHOS_MISTERIO = ["Aveiro", "Beja", "Braga", "Bragança", "Castelo Branco", "Coimbra", "Évora", "Faro", "Guarda", "Leiria",
  "Lisboa", "Portalegre", "Porto", "Santarém", "Setúbal", "Viana do Castelo", "Vila Real", "Viseu", "Funchal", "Ponta Delgada",
  "Angra do Heroísmo", "Horta", "Guimarães", "Chaves", "Lamego", "Tomar", "Sintra", "Cascais", "Almada", "Matosinhos",
  "Vila Nova de Gaia", "Póvoa de Varzim", "Covilhã", "Elvas", "Lagos", "Ponte de Lima", "Loulé", "Olhão", "Portimão",
  "Caldas da Rainha", "Figueira da Foz", "Torres Vedras", "Nazaré", "Barcelos", "Óbidos", "Peniche", "Sesimbra", "Mafra",
  "Amarante", "Espinho", "Ílhavo", "Albufeira", "Tavira", "Estremoz", "Marvão", "Batalha", "Alcobaça", "Ourém", "Oeiras",
  "Mirandela", "Peso da Régua", "Vila do Bispo", "Mértola", "Silves", "Montijo"];
const REGIAO_DISTRITO = {
  "viana-do-castelo": "no norte do país", braga: "no norte do país", porto: "no norte do país", "vila-real": "no norte do país", braganca: "no norte do país",
  aveiro: "no centro do país", viseu: "no centro do país", guarda: "no centro do país", coimbra: "no centro do país", "castelo-branco": "no centro do país", leiria: "no centro do país",
  lisboa: "na zona de Lisboa e do Tejo", santarem: "na zona de Lisboa e do Tejo", setubal: "na zona de Lisboa e do Tejo",
  evora: "no Alentejo", beja: "no Alentejo", portalegre: "no Alentejo", faro: "no Algarve",
  acores: "no arquipélago dos Açores", madeira: "no arquipélago da Madeira",
};

function pistasDoConcelho(u, D) {
  const itens = id => TABELAS.find(t => t.id === id)?.itens || [];
  const p = [`Fica ${REGIAO_DISTRITO[u.pai] || "em Portugal"}.`, { silhueta: u }];
  const mon = itens("monumentos-pt").find(i => i[1] === u.n);
  const com = itens("comida-pt").find(i => i[1] === u.n);
  if (mon) p.push(`Lá fica ${mon[0]}.`);
  if (com) p.push(`É de lá ${com[0]}.`);
  const distrito = D.n1.find(x => x.id === u.pai);
  if (distrito && !["acores", "madeira"].includes(u.pai))
    p.push(normPais(distrito.n) === normPais(u.n) ? "É capital de distrito, e o distrito tem o mesmo nome." : `Pertence ao distrito ${deNome(distrito.n)}.`);
  const gent = itens("gentilicos-pt").find(i => i[0] === u.n);
  if (gent) p.push(`Quem é de lá é ${gent[1].toLowerCase()}.`);
  p.push({ mapa: u });
  p.push(`Começa por ${u.n[0]} e tem ${u.n.replace(/[^\p{L}]/gu, "").length} letras.`);
  return p;
}
let _contornoPortugal = null;
function svgConcelhoNoMapa(D, u) {
  _contornoPortugal = _contornoPortugal || D.n2.map(x => x.d).join("");
  return `<svg class="mapa-concelho" viewBox="0 0 ${D.largura} ${D.altura}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa de Portugal com o concelho a dourado">
    <g class="molduras">${D.molduras.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`).join("")}</g>
    <path class="todos" d="${_contornoPortugal}"/><path class="alvo" d="${u.d}"/></svg>`;
}
function silhuetaConcelho(u) {
  const [x0, y0, x1, y1] = u.b;
  const w = Math.max(x1 - x0, 1), h = Math.max(y1 - y0, 1), m = Math.max(w, h) * 0.08;
  return `<svg class="silhueta pequena" viewBox="${x0 - m} ${y0 - m} ${w + 2 * m} ${h + 2 * m}" role="img" aria-label="Contorno do concelho"><path d="${u.d}"/></svg>`;
}

function iniciarConcelho() {
  const nav = navId;
  render(`<p class="sub" role="status" style="margin-top:40px">A carregar o mapa de Portugal…</p>`, { titulo: "A carregar", sessao: true });
  carregarPais("pt").then(D => { if (nav === navId) jogarConcelho(D); }).catch(() => {
    if (nav !== navId) return;
    render(`<h1 class="titulo">Não foi possível carregar o mapa</h1><p class="sub">Verifica a ligação à internet e tenta outra vez.</p>
      <div class="botoes" style="margin-top:24px"><button class="btn principal grande" type="button" id="tentar">${icone("refresh")}Tentar outra vez</button></div>`, { titulo: "Concelho mistério" });
    document.getElementById("tentar").onclick = iniciarConcelho;
  });
}
function jogarConcelho(D) {
  const indice = new Map();
  for (const u of D.n2) for (const n of [u.n, ...(u.alt || [])]) indice.set(normPais(n), u);
  const pool = CONCELHOS_MISTERIO.map(n => indice.get(normPais(n))).filter(Boolean);
  iniciarRondas({
    id: "concelho-misterio", nome: "Concelho mistério", icone: "map-pin", pontos: true, xp: 12, recomecar: iniciarConcelho,
    gerar: () => baralhar(pool).slice(0, 5).map(u => ({ u, pistas: pistasDoConcelho(u, D), vistas: 1 })),
    html: () => `<h1 class="pergunta">Que concelho é?</h1>
      <ol class="pistas" id="pistas"></ol>
      <p class="sub pequeno" id="dica-ronda">Quanto menos pistas precisares, mais pontos ganhas.</p>
      <div class="escrever">
        <label class="so-leitor" for="resposta">Nome do concelho</label>
        <input class="entrada" id="resposta" type="text" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escreve o concelho…">
        <button class="btn" type="button" id="mais-pista">Mais uma pista</button>
      </div>`,
    ligar: r => {
      const lista = document.getElementById("pistas");
      const htmlPista = p => typeof p === "string" ? esc(p)
        : p.silhueta ? `O contorno do concelho:${silhuetaConcelho(p.silhueta)}`
        : `Aqui no mapa:${svgConcelhoNoMapa(D, p.mapa)}`;
      let mostradas = 0;
      const mostrar = () => {
        lista.querySelectorAll(".nova").forEach(li => li.classList.remove("nova"));
        for (; mostradas < r.vistas; mostradas++) lista.insertAdjacentHTML("beforeend", `<li class="nova">${htmlPista(r.pistas[mostradas])}</li>`);
        document.getElementById("mais-pista").textContent = r.vistas >= r.pistas.length ? "Desistir" : "Mais uma pista";
      };
      mostrar();
      const entrada = document.getElementById("resposta");
      entrada.focus({ preventScroll: true });
      const acabar = certo => {
        entrada.disabled = true; document.getElementById("mais-pista").disabled = true;
        r.vistas = r.pistas.length; mostrar();
        const pontos = certo ? Math.max(1, 10 - (r.vistasAoAcertar - 1) * 1.5 | 0) : 0;
        respostaRonda(certo, { pontos, texto: certo ? `${esc(r.u.n)}, à ${r.vistasAoAcertar}.ª pista.` : `Era ${esc(r.u.n)}.` });
      };
      entrada.addEventListener("input", () => { if (indice.get(normPais(entrada.value)) === r.u) { r.vistasAoAcertar = r.vistas; acabar(true); } });
      entrada.addEventListener("keydown", e => {
        if (e.key !== "Enter" || jogo.respondida) return;
        e.preventDefault();
        const outro = indice.get(normPais(entrada.value));
        if (outro && outro !== r.u) {
          dicaRonda(`Não é ${outro.n}. Aqui vai outra pista.`); abanarEl(entrada); entrada.select();
          if (r.vistas < r.pistas.length) { r.vistas++; mostrar(); }
        } else if (!outro && entrada.value.trim()) { dicaRonda("Não conhecemos esse concelho. Verifica a ortografia."); abanarEl(entrada); }
      });
      document.getElementById("mais-pista").onclick = () => {
        if (r.vistas >= r.pistas.length) return acabar(false);
        r.vistas++; mostrar(); entrada.focus({ preventScroll: true });
      };
    },
    falha: r => `<li><p class="q">Concelho mistério</p><p class="a">${esc(r.u.n)}</p></li>`,
  });
}
