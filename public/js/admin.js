// =====================================================================
//  Estatísticas do site (#/admin): o que cada pessoa faz e o total de todas.
//  Só aparece a quem tem a conta na variável ADMINS do Cloudflare (ver a API).
// =====================================================================

// Nomes dos modos que não estão na lista de jogos (os outros vêm de JOGO_POR_ID).
const NOMES_MODOS = {
  perguntas: "Perguntas (quiz por área)", licoes: "Lições", cartoes: "Cartões de estudo", "pontos-fracos": "Pontos fracos",
  "repetir-erros": "Repetir os erros", relampago: "Relâmpago", mistura: "Mistura de tudo", bandeiras: "Bandeiras do mundo",
  mapa: "Mapa do mundo", escreve: "Escreve todos", tabela: "Tabela periódica: escrever os 118",
  "tabela-onde": "Tabela periódica: onde está?", "tabela-simbolos": "Tabela periódica: símbolos",
  "ss-toca": "Sistema solar: toca no planeta", "sistema-solar": "Sistema solar", diario: "Desafio do dia", desafiar: "Desafiar um amigo",
};
const nomeModo = m => NOMES_MODOS[m] || JOGO_POR_ID.get(m)?.nome || m;

const fmtDuracao = ms => {
  if (ms > 0 && ms < 60000) return "< 1 min";
  const min = Math.round((ms || 0) / 60000);
  if (min < 60) return `${fmt(min)} min`;
  const h = Math.floor(min / 60);
  return `${fmt(h)} h ${String(min % 60).padStart(2, "0")}`;
};
const diasAtras = n => { const d = new Date(); d.setDate(d.getDate() - n); return dataLocal(d); };
const ativoNoDia = (u, d) => { const v = u.stats?.dias?.[d]; return !!v && (v.r > 0 || v.xp > 0); };
const dataPt = s => { if (!s) return "—"; const [a, m, d] = s.split("-"); return `${+d} ${MESES[+m - 1]}${+a !== new Date().getFullYear() ? ` ${a}` : ""}`; };

let cacheAdmin = null; // { quando, dados }
async function dadosAdmin(forcar = false) {
  if (!forcar && cacheAdmin && Date.now() - cacheAdmin.quando < 60000) return cacheAdmin.dados;
  const dados = await api("admin/estatisticas");
  cacheAdmin = { quando: Date.now(), dados };
  return dados;
}

// Soma os modos (ou as áreas) de várias pessoas: pessoas, vezes, respostas, certas, XP e tempo.
function somarModos(lista) {
  const t = {};
  for (const u of lista) for (const [m, v] of Object.entries(u.stats?.uso || {})) {
    const x = t[m] || (t[m] = { pessoas: 0, v: 0, r: 0, c: 0, xp: 0, ms: 0 });
    if (v.v || v.r || v.xp) x.pessoas++;
    x.v += v.v; x.r += v.r; x.c += v.c; x.xp += v.xp; x.ms += v.ms;
  }
  return Object.entries(t).map(([m, x]) => ({ m, ...x })).sort((a, b) => b.v - a.v || b.r - a.r);
}
function somarAreas(lista) {
  const t = {};
  for (const u of lista) for (const [a, v] of Object.entries(u.stats?.areas || {})) {
    const x = t[a] || (t[a] = { pessoas: 0, r: 0, c: 0, d: 0 });
    if (v.r) x.pessoas++;
    x.r += v.r; x.c += v.c; x.d += v.d;
  }
  return Object.entries(t).map(([a, x]) => ({ a, ...x })).sort((a, b) => b.r - a.r);
}

function tabelaModos(linhas, { pessoas = true } = {}) {
  if (!linhas.length) return `<p class="sub pequeno">Ainda não há jogos registados. A contagem por modo começou com esta versão do site.</p>`;
  return `<div class="tabela-rolar"><table class="tabela">
    <thead><tr><th scope="col">Modo</th>${pessoas ? `<th class="n" scope="col">Pessoas</th>` : ""}<th class="n" scope="col">Vezes</th>
      <th class="n" scope="col">Respostas</th><th class="n" scope="col">Acerto</th><th class="n" scope="col">XP</th><th class="n" scope="col">Tempo</th>
      ${pessoas ? "" : `<th class="n" scope="col">Última vez</th>`}</tr></thead>
    <tbody>${linhas.map(x => `<tr><th scope="row">${esc(nomeModo(x.m))}</th>${pessoas ? `<td class="n">${fmt(x.pessoas)}</td>` : ""}
      <td class="n">${fmt(x.v)}</td><td class="n">${fmt(x.r)}</td><td class="n">${x.r ? `${pct(x.c, x.r)}%` : "—"}</td>
      <td class="n">${fmt(x.xp)}</td><td class="n">${fmtDuracao(x.ms)}</td>${pessoas ? "" : `<td class="n">${dataPt(x.u)}</td>`}</tr>`).join("")}</tbody>
  </table></div>`;
}
function tabelaAreas(linhas, { pessoas = true } = {}) {
  if (!linhas.length) return `<p class="sub pequeno">Ainda sem respostas.</p>`;
  return `<div class="tabela-rolar"><table class="tabela">
    <thead><tr><th scope="col">Área</th>${pessoas ? `<th class="n" scope="col">Pessoas</th>` : ""}<th class="n" scope="col">Respostas</th>
      <th class="n" scope="col">Acerto</th><th class="n" scope="col">Dominadas</th></tr></thead>
    <tbody>${linhas.map(x => `<tr><th scope="row">${esc(nomeCat(x.a) || x.a)}</th>${pessoas ? `<td class="n">${fmt(x.pessoas)}</td>` : ""}
      <td class="n">${fmt(x.r)}</td><td class="n">${x.r ? `${pct(x.c, x.r)}%` : "—"}</td><td class="n">${fmt(x.d)}</td></tr>`).join("")}</tbody>
  </table></div>`;
}

// Gráfico de barras dos últimos `n` dias (o mesmo desenho das revisões nas estatísticas pessoais).
function graficoDias(valores, { rotulo, unidade }) {
  const max = Math.max(1, ...valores.map(v => v.n));
  return `<figure class="grafico">
      <div class="barras" aria-hidden="true">
        ${valores.map((v, i) => `<div class="coluna" data-dica="${dataPt(v.d)}: ${plural(v.n, unidade[0], unidade[1])}">
          ${v.n && (i === valores.length - 1 || v.n === max) ? `<span class="valor">${fmt(v.n)}</span>` : ""}
          <span class="barra-v${i === valores.length - 1 ? " hoje" : ""}" style="height:${v.n ? Math.max(4, v.n / max * 100) : 0}%"></span>
        </div>`).join("")}
      </div>
      <div class="eixo" aria-hidden="true">${valores.map((v, i) => `<span>${i % 5 === 0 || i === valores.length - 1 ? +v.d.slice(8) : ""}</span>`).join("")}</div>
      <details class="tabela-grafico"><summary>Ver em tabela</summary>
        <table class="tabela"><thead><tr><th scope="col">Dia</th><th class="n" scope="col">${esc(rotulo)}</th></tr></thead>
        <tbody>${valores.slice().reverse().map(v => `<tr><td>${dataPt(v.d)}</td><td class="n">${fmt(v.n)}</td></tr>`).join("")}</tbody></table>
      </details>
    </figure>`;
}
const ultimosDias = (n, f) => Array.from({ length: n }, (_, i) => { const d = diasAtras(n - 1 - i); return { d, n: f(d) }; });

async function ecraAdmin(nome) {
  const meu = navId;
  if (!conta) {
    render(`<h1 class="titulo">Estatísticas do site</h1>
      <p class="sub">Entra na tua conta para veres as estatísticas.</p>
      <div class="botoes" style="margin-top:24px"><a class="btn principal grande" href="#/conta">${icone("user")}Entrar</a></div>`, { titulo: "Estatísticas do site" });
    return;
  }
  render(`<h1 class="titulo">Estatísticas do site</h1><p class="sub">A carregar…</p>`, { titulo: "Estatísticas do site" });
  let dados;
  try { dados = await dadosAdmin(); } catch (e) {
    if (meu !== navId) return;
    render(`<h1 class="titulo">Estatísticas do site</h1>
      <p class="sub">${esc(e.message)}</p>
      ${e.status === 403 ? `<p class="sub pequeno" style="margin-top:12px">Para teres acesso, junta o nome da tua conta à variável <code>ADMINS</code> no Cloudflare Pages (Settings → Variables and Secrets) e publica outra vez.</p>` : ""}`,
      { titulo: "Estatísticas do site" });
    return;
  }
  if (meu !== navId) return;
  if (nome) return ecraAdminPessoa(dados, nome);

  const us = dados.utilizadores;
  const ativos = n => us.filter(u => { for (let i = 0; i < n; i++) if (ativoNoDia(u, diasAtras(i))) return true; return false; }).length;
  const modos = somarModos(us);
  const totalR = us.reduce((s, u) => s + (u.respostas || 0) + (u.mapa_nomes || 0), 0);
  const numeros = [
    ["Contas", fmt(us.length)],
    ["Ativas hoje", fmt(ativos(1))],
    ["Ativas em 7 dias", fmt(ativos(7))],
    ["Ativas em 30 dias", fmt(ativos(30))],
    ["Respostas", fmt(totalR)],
    ["XP desta semana", fmt(us.reduce((s, u) => s + (u.xp_semana || 0), 0))],
  ];
  const favorito = u => {
    const m = Object.entries(u.stats?.uso || {}).sort((a, b) => b[1].ms - a[1].ms || b[1].v - a[1].v)[0];
    return m ? nomeModo(m[0]) : "—";
  };
  const diasAtivos = u => Object.values(u.stats?.dias || {}).filter(v => v.r > 0 || v.xp > 0).length;
  const linhasPessoas = us.map(u => ({ u, dias: diasAtivos(u), fav: favorito(u),
    tempo: Object.values(u.stats?.uso || {}).reduce((s, v) => s + v.ms, 0) }));

  render(`
    <h1 class="titulo">Estatísticas do site</h1>
    <p class="sub">O que se faz no site: no total e por pessoa. Os números de cada conta chegam quando ela grava o progresso.</p>
    <dl class="numeros">${numeros.map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join("")}</dl>

    <section class="secao" aria-labelledby="h-adm-dias">
      <h2 id="h-adm-dias">Pessoas ativas por dia</h2>
      <p class="sub pequeno">Últimos 30 dias. Conta quem respondeu ou ganhou XP nesse dia.</p>
      ${graficoDias(ultimosDias(30, d => us.filter(u => ativoNoDia(u, d)).length), { rotulo: "Pessoas", unidade: ["pessoa", "pessoas"] })}
    </section>

    <section class="secao" aria-labelledby="h-adm-resp">
      <h2 id="h-adm-resp">Respostas por dia</h2>
      ${graficoDias(ultimosDias(30, d => us.reduce((s, u) => s + (u.stats?.dias?.[d]?.r || 0), 0)), { rotulo: "Respostas", unidade: ["resposta", "respostas"] })}
    </section>

    <section class="secao" aria-labelledby="h-adm-modos">
      <h2 id="h-adm-modos">Modos e jogos</h2>
      <p class="sub pequeno">Do mais aberto para o menos aberto. A contagem por modo começou com esta versão do site; o que se jogou antes não aparece aqui.</p>
      ${tabelaModos(modos)}
    </section>

    <section class="secao" aria-labelledby="h-adm-areas">
      <h2 id="h-adm-areas">Áreas</h2>
      <p class="sub pequeno">Respostas a perguntas de cada área, desde sempre.</p>
      ${tabelaAreas(somarAreas(us))}
    </section>

    <section class="secao" aria-labelledby="h-adm-pessoas">
      <h2 id="h-adm-pessoas">Pessoas</h2>
      <div class="campo" style="max-width:320px;margin-top:12px"><label for="adm-procura">Procurar pelo nome</label>
        <input id="adm-procura" type="search" autocomplete="off"></div>
      <div class="tabela-rolar"><table class="tabela" id="adm-pessoas" style="margin-top:12px">
        <thead><tr><th scope="col">Nome</th><th class="n" scope="col">XP</th><th class="n" scope="col">XP semana</th>
          <th class="n" scope="col">Respostas</th><th class="n" scope="col">Dias ativos</th><th class="n" scope="col">Último dia</th>
          <th scope="col">Modo preferido</th></tr></thead>
        <tbody>${linhasPessoas.map(({ u, dias, fav }) => `<tr data-nome="${esc(u.nome.toLowerCase())}">
          <th scope="row"><a href="#/admin/${encodeURIComponent(u.nome)}" translate="no">${esc(u.nome)}</a></th>
          <td class="n">${fmt(u.xp)}</td><td class="n">${fmt(u.xp_semana)}</td><td class="n">${fmt((u.respostas || 0) + (u.mapa_nomes || 0))}</td>
          <td class="n">${fmt(dias)}</td><td class="n">${dataPt(u.ultimo_dia)}</td><td>${esc(fav)}</td></tr>`).join("")}</tbody>
      </table></div>
    </section>
    <div class="botoes" style="margin-top:28px"><button class="btn" type="button" id="adm-atualizar">${icone("rotate")}Atualizar</button></div>`,
    { titulo: "Estatísticas do site" });
  document.getElementById("adm-procura").oninput = e => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll("#adm-pessoas tbody tr").forEach(tr => tr.hidden = !!q && !tr.dataset.nome.includes(q));
  };
  document.getElementById("adm-atualizar").onclick = async () => { cacheAdmin = null; rota(); };
}

function ecraAdminPessoa(dados, nome) {
  const u = dados.utilizadores.find(x => x.nome.toLowerCase() === String(nome).toLowerCase());
  if (!u) {
    render(`${migalhas([["Estatísticas do site", "#/admin"], [nome]])}<h1 class="titulo">Não há ninguém com esse nome.</h1>`, { titulo: "Estatísticas do site" });
    return;
  }
  const st = u.stats || {};
  const uso = Object.entries(st.uso || {}).map(([m, v]) => ({ m, ...v })).sort((a, b) => b.v - a.v || b.r - a.r);
  const dias = Object.values(st.dias || {});
  const tempo = uso.reduce((s, v) => s + v.ms, 0);
  const desde = new Date(u.criado_em);
  const numeros = [
    ["XP", fmt(u.xp)],
    ["XP desta semana", fmt(u.xp_semana)],
    ["Respostas", fmt((u.respostas || 0) + (u.mapa_nomes || 0))],
    ["Dominadas", fmt(u.dominadas)],
    ["Dias ativos", `${fmt(dias.filter(v => v.r > 0 || v.xp > 0).length)}<small> (últimos 6 meses)</small>`],
    ["Sequência", `${fmt(u.streak)}<small> dias · melhor ${fmt(st.melhor || u.streak)}</small>`],
    ["Tempo a jogar", fmtDuracao(tempo)],
    ["Conquistas", fmt(st.conquistas || 0)],
    ["Lições feitas", fmt(st.licoes || 0)],
  ];
  render(`
    ${migalhas([["Estatísticas do site", "#/admin"], [u.nome]])}
    <h1 class="titulo" translate="no">${esc(u.nome)}</h1>
    <p class="sub">Conta criada a ${dataCurta(desde)} ${desde.getUTCFullYear()}. Último dia ativo: ${dataPt(u.ultimo_dia)}.</p>
    <dl class="numeros">${numeros.map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join("")}</dl>

    <section class="secao" aria-labelledby="h-adp-dias">
      <h2 id="h-adp-dias">Respostas nos últimos 30 dias</h2>
      ${graficoDias(ultimosDias(30, d => st.dias?.[d]?.r || 0), { rotulo: "Respostas", unidade: ["resposta", "respostas"] })}
    </section>

    <section class="secao" aria-labelledby="h-adp-xp">
      <h2 id="h-adp-xp">XP nos últimos 30 dias</h2>
      ${graficoDias(ultimosDias(30, d => st.dias?.[d]?.xp || 0), { rotulo: "XP", unidade: ["XP", "XP"] })}
    </section>

    <section class="secao" aria-labelledby="h-adp-modos">
      <h2 id="h-adp-modos">Modos e jogos</h2>
      ${tabelaModos(uso, { pessoas: false })}
    </section>

    <section class="secao" aria-labelledby="h-adp-areas">
      <h2 id="h-adp-areas">Áreas</h2>
      ${tabelaAreas(Object.entries(st.areas || {}).map(([a, v]) => ({ a, ...v })).sort((a, b) => b.r - a.r), { pessoas: false })}
    </section>`, { titulo: `${u.nome}: estatísticas` });
}
