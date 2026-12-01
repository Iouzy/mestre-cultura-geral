// Gera os mapas de cada país com as suas subdivisões:
//   public/dados/mapa/<código>.json  (só carregado quando se abre esse país)
//   public/js/mapa-sub.js            (índice: que países têm subdivisões e como se chamam)
//
// Dados:
//   - Natural Earth 1:10m, admin 1 (domínio público): distritos, estados, províncias... de todos os países
//     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
//   - geoBoundaries PRT ADM2 (CC BY 4.0): os concelhos de Portugal
//     https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/PRT/ADM2/geoBoundaries-PRT-ADM2_simplified.geojson
//   - CAOP (Direção-Geral do Território), concelhos do continente com o desenho oficial:
//     https://raw.githubusercontent.com/nmota/caop_GeoJSON/master/ContinenteConcelhos.geojson
//   - Lista oficial dos 308 concelhos com o distrito (nomes com acentos):
//     https://raw.githubusercontent.com/centraldedados/codigos_postais/master/data/concelhos.csv
//
// Uso (numa pasta com: npm i d3-geo@3 topojson-client@3 topojson-server@3 topojson-simplify@3 proj4@2):
//   node gerar-paises.mjs <admin1.geojson> <prt-adm2.geojson> <concelhos.csv> <caop-continente.geojson> <pasta do repositório>
import { createRequire } from "module";
import fs from "fs";
import path from "path";
const require = createRequire(process.cwd() + "/");
const d3 = require("d3-geo");
const { topology } = require("topojson-server");
const { feature, mesh } = require("topojson-client");
const { presimplify, simplify, quantile } = require("topojson-simplify");

const [, , ficheiroAdm1, ficheiroPrt, ficheiroCsv, ficheiroCaop, repo] = process.argv;
const proj4 = require("proj4");
const destino = path.join(repo, "public/dados/mapa");
fs.mkdirSync(destino, { recursive: true });

// Os 197 países do jogo (os mesmos de public/js/mapa-nomes.js).
const vm = require("vm");
const contexto = {};
vm.runInNewContext(fs.readFileSync(path.join(repo, "public/js/mapa-nomes.js"), "utf8") + ";this.P = PAISES_MAPA;", contexto);
const CODIGOS = Object.keys(contexto.P);

const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const limpaNome = s => String(s || "").replace(/^(da|do|de|dos|das) /, "").trim();

// Tipo (em inglês, no Natural Earth) → plural em português.
const TIPOS = {
  "District": "distritos", "State": "estados", "Province": "províncias", "Region": "regiões", "Department": "departamentos",
  "County": "condados", "Prefecture": "prefeituras", "Governorate": "governadorias", "Autonomous Community": "comunidades autónomas",
  "Canton": "cantões", "Oblast": "regiões", "Republic": "repúblicas", "Parish": "paróquias", "Municipality": "municípios",
  "Emirate": "emirados", "Voivodeship": "voivodias", "Federal District": "distritos federais", "Metropolitan department": "departamentos",
  "Administrative Region": "regiões", "Administrative Area": "regiões", "Island": "ilhas", "Island Council": "ilhas",
  "Division": "divisões", "Zone": "zonas", "Atoll": "atóis", "Commune": "comunas", "Departamento": "departamentos",
};
const ROTULO = {
  us: "estados", br: "estados", de: "estados", mx: "estados", au: "estados e territórios", ca: "províncias e territórios",
  in: "estados e territórios", ar: "províncias", cn: "províncias", jp: "prefeituras", ch: "cantões", nl: "províncias",
  be: "províncias", at: "estados", pl: "voivodias", se: "condados", no: "condados", dk: "regiões", fi: "regiões",
  ao: "províncias", mz: "províncias", cv: "concelhos", gw: "regiões", st: "distritos", tl: "municípios",
};

// Países em que o primeiro nível agrupa o segundo (região → províncias/departamentos).
const GRUPOS = {
  fr: { r1: "regiões", r2: "departamentos", campo: "region" },
  it: { r1: "regiões", r2: "províncias", campo: "region" },
  es: { r1: "comunidades autónomas", r2: "províncias", campo: "region" },
  gb: { r1: "nações", r2: "autoridades locais", campo: "geonunit" },
  ru: { r1: "distritos federais", r2: "regiões", campo: "region" },
  ph: { r1: "regiões", r2: "províncias", campo: "region" },
  th: { r1: "regiões", r2: "províncias", campo: "region" },
  si: { r1: "regiões", r2: "municípios", campo: "region" },
  lv: { r1: "regiões", r2: "municípios", campo: "region" },
  ug: { r1: "regiões", r2: "distritos", campo: "region" },
  az: { r1: "regiões económicas", r2: "distritos", campo: "region" },
  bf: { r1: "regiões", r2: "províncias", campo: "region" },
  ie: { r1: "regiões", r2: "condados", campo: "region" },
};
// Nomes em português das regiões que vêm em inglês ou na língua local.
const NOME_GRUPO = {
  es: { "Foral de Navarra": "Navarra", "País Vasco": "País Basco", "Aragón": "Aragão", "Cataluña": "Catalunha", "Andalucía": "Andaluzia",
    "Galicia": "Galiza", "Castilla y León": "Castela e Leão", "Valenciana": "Comunidade Valenciana", "Murcia": "Múrcia", "Asturias": "Astúrias",
    "Cantabria": "Cantábria", "Canary Is.": "Canárias", "Islas Baleares": "Ilhas Baleares", "Castilla-La Mancha": "Castela-Mancha", "Madrid": "Comunidade de Madrid" },
  it: { "Valle d'Aosta": "Vale de Aosta", "Piemonte": "Piemonte", "Lombardia": "Lombardia", "Trentino-Alto Adige": "Trentino-Alto Ádige",
    "Liguria": "Ligúria", "Emilia-Romagna": "Emília-Romanha", "Marche": "Marcas", "Veneto": "Véneto", "Friuli-Venezia Giulia": "Friul-Venécia Júlia",
    "Abruzzo": "Abruzos", "Molise": "Molise", "Apulia": "Apúlia", "Basilicata": "Basilicata", "Calabria": "Calábria", "Campania": "Campânia",
    "Lazio": "Lácio", "Toscana": "Toscana", "Sicily": "Sicília", "Sardegna": "Sardenha", "Umbria": "Úmbria" },
  fr: { "Guyane française": "Guiana Francesa", "Hauts-de-France": "Altos da França", "Grand Est": "Grande Leste", "Provence-Alpes-Côte-d'Azur": "Provença-Alpes-Costa Azul",
    "Auvergne-Rhône-Alpes": "Auvérnia-Ródano-Alpes", "Nouvelle-Aquitaine": "Nova Aquitânia", "Occitanie": "Occitânia", "Bourgogne-Franche-Comté": "Borgonha-Franco-Condado",
    "Pays de la Loire": "País do Loire", "Bretagne": "Bretanha", "Normandie": "Normandia", "Martinique": "Martinica", "Guadeloupe": "Guadalupe",
    "Réunion": "Reunião", "Mayotte": "Maiote", "Corse": "Córsega", "Centre-Val de Loire": "Centro-Vale do Loire", "Île-de-France": "Ilha de França" },
  gb: { "England": "Inglaterra", "Scotland": "Escócia", "Wales": "País de Gales", "Northern Ireland": "Irlanda do Norte" },
  ru: { "Siberian": "Siberiano", "Northwestern": "Noroeste", "Volga": "Volga", "Central": "Central", "Far Eastern": "Extremo Oriente", "Urals": "Urais",
    "Southern": "Sul", "North Caucasus": "Cáucaso Norte", "North Caucasian": "Cáucaso Norte" },
  th: { "Northeastern": "Nordeste", "Eastern": "Leste", "Southern": "Sul", "Northern": "Norte", "Western": "Oeste", "Central": "Centro" },
  ug: { "Western": "Oeste", "Central": "Centro", "Eastern": "Leste", "Northern": "Norte" },
};
// Nomes alternativos aceites para as regiões (o original fica sempre aceite).
const ALT_GRUPO = { fr: { "Ilha de França": ["Île-de-France", "Região de Paris"] }, es: { "Galiza": ["Galícia"], "País Basco": ["Euskadi"] } };

const DISTRITOS_PT = { "01": "Aveiro", "02": "Beja", "03": "Braga", "04": "Bragança", "05": "Castelo Branco", "06": "Coimbra", "07": "Évora", "08": "Faro",
  "09": "Guarda", "10": "Leiria", "11": "Lisboa", "12": "Portalegre", "13": "Porto", "14": "Santarém", "15": "Setúbal", "16": "Viana do Castelo",
  "17": "Vila Real", "18": "Viseu" };
const distritoPt = cod => DISTRITOS_PT[cod] || (cod.startsWith("3") ? "Madeira" : "Açores");
const CORRIGE_PT = { "Alijezur": "Aljezur", "Ferriera do Alentejo": "Ferreira do Alentejo", "Setubul": "Setúbal", "Barriero": "Barreiro",
  "Alcanenena": "Alcanena", "Server do Vouga": "Sever do Vouga", "Povoa de Lanhosa": "Póvoa de Lanhoso" };
const ALT_PT = { "Santa Maria da Feira": ["Feira"], "Vila Real de Santo António": ["VRSA"], "Lisboa": ["Lisbon"] };

// ---------- Geometria ----------
const poligonos = g => !g ? [] : g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
// O d3 quer os anéis exteriores no sentido dos ponteiros do relógio; alguns ficheiros vêm ao contrário.
const endireitar = g => {
  if (!g) return g;
  const polys = poligonos(g).map(poly => d3.geoArea({ type: "Polygon", coordinates: poly }) > 2 * Math.PI ? poly.map(anel => anel.slice().reverse()) : poly);
  return polys.length === 1 ? { type: "Polygon", coordinates: polys[0] } : multi(polys);
};
const multi = polys => ({ type: "MultiPolygon", coordinates: polys });

function unidadesDoPais(cc, adm1, prt) {
  if (cc === "pt") return unidadesPortugal(prt);
  const iso = cc.toUpperCase();
  const fs1 = adm1.features.filter(f => f.properties.iso_a2 === iso && f.geometry);
  fs1.forEach(f => { f.geometry = endireitar(f.geometry); });
  if (fs1.length < 2) return null;
  const grupo = GRUPOS[cc];
  const nomeDe = p => limpaNome(p.name_pt) || p.name;
  const aceites = p => [p.name, p.name_en, p.name_local, ...(p.name_alt || "").split("|")]
    .filter(x => x && x.length >= 4 && !/\./.test(x)).map(x => x.trim());
  const base = fs1.map(f => ({ nome: nomeDe(f.properties), alt: aceites(f.properties), geom: f.geometry, tipo: f.properties.type_en,
    grupo: grupo ? (f.properties[grupo.campo] || nomeDe(f.properties)) : null }));
  if (!grupo) {
    const conta = {};
    base.forEach(u => conta[u.tipo] = (conta[u.tipo] || 0) + 1);
    const [tipo, n] = Object.entries(conta).sort((a, b) => b[1] - a[1])[0];
    const r1 = ROTULO[cc] || (n / base.length >= .6 && TIPOS[tipo]) || "regiões";
    return { r1, base, grupos: null };
  }
  const nomes = NOME_GRUPO[cc] || {};
  base.forEach(u => { u.grupoOriginal = u.grupo; u.grupo = nomes[u.grupo] || u.grupo; });
  return { r1: grupo.r1, r2: grupo.r2, base, grupos: true };
}

function unidadesPortugal(prt) {
  const csv = fs.readFileSync(ficheiroCsv, "utf8").trim().split("\n").slice(1).map(l => l.split(","));
  const porNome = {};
  csv.forEach(([d, , nome]) => (porNome[norm(nome.replace(/ \(.*\)/, ""))] = porNome[norm(nome.replace(/ \(.*\)/, ""))] || []).push({ d, nome }));
  const juntos = new Map();
  // Continente: CAOP oficial (em PT-TM06, passa-se para longitude/latitude). O código DICO = distrito + concelho.
  const tm06 = "+proj=tmerc +lat_0=39.66825833333333 +lon_0=-8.133108333333334 +k=1 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs";
  const caop = JSON.parse(fs.readFileSync(ficheiroCaop, "utf8").replace(/^\uFEFF/, ""));
  const porCodigo = Object.fromEntries(csv.map(([d, c, nome]) => [d + c, { d, nome }]));
  for (const f of caop.features) {
    const o = porCodigo[f.properties.DICO];
    if (!o) throw new Error("DICO sem par: " + f.properties.DICO);
    const conv = c => proj4(tm06, "WGS84", c);
    const polys = poligonos(f.geometry).map(poly => poly.map(anel => anel.map(conv)));
    const geom = endireitar(multi(polys));
    const chave = o.d + "|" + o.nome;
    if (!juntos.has(chave)) juntos.set(chave, { nome: o.nome.replace(/ \(.*\)/, ""), d: o.d, polys: [] });
    juntos.get(chave).polys.push(...poligonos(geom));
  }
  // Madeira e Açores: geoBoundaries.
  for (const f of prt.features) {
    if (d3.geoCentroid(endireitar(f.geometry))[0] > -12) continue;
    const bruto = CORRIGE_PT[f.properties.shapeName] || f.properties.shapeName;
    const opcoes = porNome[norm(bruto)];
    if (!opcoes) throw new Error("Concelho sem par: " + bruto);
    f.geometry = endireitar(f.geometry);
    const [lon] = d3.geoCentroid(f);
    // Lagoa e Calheta existem no continente/Madeira e nos Açores.
    const o = opcoes.length === 1 ? opcoes[0] : opcoes.find(x => (lon < -20) === x.d.startsWith("4")) || opcoes[0];
    const chave = o.d + "|" + o.nome;
    if (!juntos.has(chave)) juntos.set(chave, { nome: o.nome.replace(/ \(.*\)/, ""), d: o.d, polys: [] });
    juntos.get(chave).polys.push(...poligonos(f.geometry));
  }
  const base = [...juntos.values()].map(u => ({ nome: u.nome, alt: ALT_PT[u.nome] || [], geom: multi(u.polys), grupo: distritoPt(u.d) }));
  return { r1: "distritos e regiões autónomas", r2: "concelhos", base, grupos: true };
}

// Tira ilhotas muito longe da parte principal de cada unidade (ex.: Ilha de Páscoa no Chile, Selvagens).
function limparIlhotas(base) {
  const centro = d3.geoCentroid({ type: "FeatureCollection", features: base.map(u => ({ type: "Feature", geometry: u.geom })) });
  const proj = d3.geoAzimuthalEqualArea().rotate([-centro[0], -centro[1]]).scale(6371).translate([0, 0]);
  const caixa = poly => d3.geoPath(proj).bounds({ type: "Polygon", coordinates: poly });
  const distancia = (a, b) => Math.max(0, a[0][0] - b[1][0], b[0][0] - a[1][0]) + Math.max(0, a[0][1] - b[1][1], b[0][1] - a[1][1]);
  for (const u of base) {
    const polys = poligonos(u.geom).map(p => ({ p, area: d3.geoArea({ type: "Polygon", coordinates: p }) }));
    if (polys.length < 2) continue;
    const total = polys.reduce((s, x) => s + x.area, 0);
    const maior = polys.reduce((a, b) => a.area > b.area ? a : b), cm = caixa(maior.p);
    u.geom = multi(polys.filter(x => x === maior || x.area > total * .02 || distancia(caixa(x.p), cm) < 100).map(x => x.p));
  }
}

const r1 = v => Math.round(v * 10) / 10;
const num = v => String(r1(v)).replace(/^(-?)0\./, "$1.");
function linha(coords, projetar) {
  const pts = coords.map(projetar).map(([x, y]) => [r1(x), r1(y)]).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
  if (pts.length < 2) return "";
  let s = "M" + num(pts[0][0]) + " " + num(pts[0][1]), px = pts[0][0], py = pts[0][1], prim = true;
  for (const [x, y] of pts.slice(1)) {
    const dx = r1(x - px), dy = r1(y - py);
    s += (prim ? "l" : (dx < 0 ? "" : " ")) + num(dx) + (dy < 0 ? "" : " ") + num(dy);
    prim = false; px = x; py = y;
  }
  return s;
}
function caminho(polys, projetar) {
  let out = "";
  for (const poly of polys) for (const anel of poly) {
    const pts = anel.map(projetar).map(([x, y]) => [r1(x), r1(y)]).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
    if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    if (pts.length < 3) continue;
    let s = "M" + num(pts[0][0]) + " " + num(pts[0][1]), px = pts[0][0], py = pts[0][1], prim = true;
    for (const [x, y] of pts.slice(1)) {
      const dx = r1(x - px), dy = r1(y - py);
      s += (prim ? "l" : (dx < 0 ? "" : " ")) + num(dx) + (dy < 0 ? "" : " ") + num(dy);
      prim = false; px = x; py = y;
    }
    out += s + "z";
  }
  return out;
}

function gerarPais(cc, dados) {
  const { base } = dados;
  limparIlhotas(base);
  // Topologia: fronteiras partilhadas simplificam-se da mesma forma dos dois lados.
  const fc = { type: "FeatureCollection", features: base.map((u, i) => ({ type: "Feature", id: i, geometry: u.geom })) };
  let topo = presimplify(topology({ u: fc }, 1e5));
  const alvo = cc === "pt" ? 20000 : dados.grupos ? 13000 : 8000;
  const pontos = topo.arcs.reduce((s, a) => s + a.length, 0);
  if (pontos > alvo) topo = simplify(topo, quantile(topo, alvo / pontos));
  const feats = feature(topo, topo.objects.u).features;
  base.forEach((u, i) => { u.g = feats[i].geometry; });
  const vivas = base.filter(u => u.g && poligonos(u.g).length);

  // Nível 1: as unidades, ou a junção das unidades de cada grupo.
  let nivel1;
  if (dados.grupos) {
    const grupos = new Map();
    vivas.forEach(u => { if (!grupos.has(u.grupo)) grupos.set(u.grupo, []); grupos.get(u.grupo).push(u); });
    nivel1 = [...grupos.entries()].map(([nome, us]) => ({
      nome, alt: [...new Set(us.map(u => u.grupoOriginal).filter(x => x && x !== nome)), ...((ALT_GRUPO[cc] || {})[nome] || [])],
      filhos: us,
    }));
  } else nivel1 = vivas.map(u => ({ nome: u.nome, alt: u.alt, g: u.g }));

  // Grupos de polígonos separados por mais de 350 km: o maior é o mapa principal, os outros vão em caixas à parte.
  const centro = d3.geoCentroid({ type: "FeatureCollection", features: vivas.map(u => ({ type: "Feature", geometry: u.g })) });
  const pk = d3.geoAzimuthalEqualArea().rotate([-centro[0], -centro[1]]).scale(6371).translate([0, 0]);
  const todos = [];
  vivas.forEach(u => poligonos(u.g).forEach(p => todos.push({ u, p, b: d3.geoPath(pk).bounds({ type: "Polygon", coordinates: p }), a: d3.geoArea({ type: "Polygon", coordinates: p }) })));
  const pai = todos.map((_, i) => i);
  const raiz = i => pai[i] === i ? i : (pai[i] = raiz(pai[i]));
  const perto = (a, b) => Math.max(0, a[0][0] - b[1][0], b[0][0] - a[1][0]) < 350 && Math.max(0, a[0][1] - b[1][1], b[0][1] - a[1][1]) < 350;
  for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) if (raiz(i) !== raiz(j) && perto(todos[i].b, todos[j].b)) pai[raiz(i)] = raiz(j);
  const grupos = new Map();
  todos.forEach((t, i) => { const r = raiz(i); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(t); });
  // Um polígono cuja unidade está quase toda noutro grupo é uma ilhota longe: sai (ex.: ilhas remotas de um estado).
  const areaUnidadeGrupo = new Map();
  todos.forEach((t, i) => { const k = t.u, r = raiz(i); if (!areaUnidadeGrupo.has(k)) areaUnidadeGrupo.set(k, new Map()); const m = areaUnidadeGrupo.get(k); m.set(r, (m.get(r) || 0) + t.a); });
  const grupoPrincipalDe = u => [...areaUnidadeGrupo.get(u).entries()].sort((a, b) => b[1] - a[1])[0][0];
  const tirados = new Set();
  todos.forEach((t, i) => { if (raiz(i) !== grupoPrincipalDe(t.u)) tirados.add(t.p); });
  for (const u of vivas) {
    const ps = poligonos(u.g).filter(p => !tirados.has(p));
    u.g = ps.length === 1 ? { type: "Polygon", coordinates: ps[0] } : multi(ps);
  }
  const chave = c => c[0].toFixed(6) + "," + c[1].toFixed(6);
  const vertTirados = new Set(), vertFicam = new Set();
  todos.forEach(t => t.p[0].forEach(c => (tirados.has(t.p) ? vertTirados : vertFicam).add(chave(c))));
  // Nível 1 agrupado: o preenchimento é a soma dos filhos e as fronteiras desenham-se à parte (mesh),
  // o que evita os erros de juntar polígonos.
  let fronteiras = null;
  if (dados.grupos) {
    nivel1.forEach(n => { n.g = multi(n.filhos.flatMap(u => poligonos(u.g))); });
    const grupoDe = new Map(base.map((u, i) => [i, u.grupo]));
    const linhas = mesh(topo, topo.objects.u, (a, b) => a === b || grupoDe.get(a.id) !== grupoDe.get(b.id));
    fronteiras = linhas.coordinates.filter(l => !l.every(c => vertTirados.has(chave(c)) && !vertFicam.has(chave(c))));
  }
  todos.forEach((t, i) => { if (tirados.has(t.p)) grupos.get(raiz(i)).splice(grupos.get(raiz(i)).indexOf(t), 1); });
  for (const [k, v] of [...grupos.entries()]) if (!v.length) grupos.delete(k);
  const lista = [...grupos.values()].map(ts => ({ ts, area: ts.reduce((s, t) => s + t.a, 0) })).sort((a, b) => b.area - a.area);

  // Projeção de cada grupo: o principal cabe em 1000×900; os outros vão em caixas
  // à esquerda (países altos, como Portugal) ou por baixo (países largos, como os EUA).
  const centroDe = ts => d3.geoCentroid(multi(ts.map(t => t.p)));
  const principal = lista[0];
  const c0 = centroDe(principal.ts);
  const proj0 = d3.geoAzimuthalEqualArea().rotate([-c0[0], -c0[1]]).fitSize([1000, 900], multi(principal.ts.map(t => t.p)));
  const [[ax, ay], [bx, by]] = d3.geoPath(proj0).bounds(multi(principal.ts.map(t => t.p)));
  proj0.translate([proj0.translate()[0] - ax, proj0.translate()[1] - ay]);
  principal.proj = proj0;
  const largP = bx - ax, altP = by - ay, escala0 = proj0.scale();
  const caixas = lista.slice(1).map(gr => {
    const c = centroDe(gr.ts), geom = multi(gr.ts.map(t => t.p));
    const p = d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(escala0).translate([0, 0]);
    let [[x0, y0], [x1, y1]] = d3.geoPath(p).bounds(geom);
    const k = Math.min(1, 240 / Math.max(1, x1 - x0), 170 / Math.max(1, y1 - y0));
    if (k < 1) { p.scale(escala0 * k); [[x0, y0], [x1, y1]] = d3.geoPath(p).bounds(geom); }
    gr.proj = p;
    return { gr, p, x0, y0, x1, y1, w: Math.max(x1 - x0, 24) + 24, h: Math.max(y1 - y0, 24) + 24 };
  });
  const aEsquerda = largP < 650 && caixas.reduce((s, c) => s + c.h + 30, 0) <= altP + 200;
  if (aEsquerda) {
    // Em coluna, de baixo para cima, encostadas à esquerda do mapa principal.
    // A mais a sul fica em baixo (ex.: a Madeira por baixo dos Açores).
    let y = altP;
    caixas.slice().sort((a, b) => centroDe(a.gr.ts)[1] - centroDe(b.gr.ts)[1]).forEach(c => { y -= c.h; c.x = -30 - c.w; c.y = y; y -= 30; });
  } else {
    let x = 0, y = altP + 40, alturaLinha = 0;
    caixas.forEach(c => {
      if (x + c.w > 1000 && x > 0) { x = 0; y += alturaLinha + 30; alturaLinha = 0; }
      c.x = x; c.y = y; x += c.w + 20; alturaLinha = Math.max(alturaLinha, c.h);
    });
  }
  const minX = Math.min(0, ...caixas.map(c => c.x)), minY = Math.min(0, ...caixas.map(c => c.y));
  const maxX = Math.max(largP, ...caixas.map(c => c.x + c.w)), maxY = Math.max(altP, ...caixas.map(c => c.y + c.h));
  proj0.translate([proj0.translate()[0] - minX, proj0.translate()[1] - minY]);
  const molduras = caixas.map(c => {
    const x = c.x - minX, y = c.y - minY;
    c.p.translate([x + 12 - c.x0 + (c.w - 24 - (c.x1 - c.x0)) / 2, y + 12 - c.y0 + (c.h - 24 - (c.y1 - c.y0)) / 2]);
    return [x, y, c.w, c.h].map(r1);
  });
  const LARG = Math.ceil(maxX - minX), altura = maxY - minY;
  const projDe = new Map();
  lista.forEach(gr => gr.ts.forEach(t => projDe.set(t.p, gr.proj)));
  // Cada polígono de nível 1 usa a projeção do grupo onde cai o seu primeiro ponto.
  const grupoDoPonto = pt => {
    const q = pk(pt);
    let melhor = lista[0], dist = Infinity;
    for (const gr of lista) for (const t of gr.ts) {
      const d = Math.max(0, t.b[0][0] - q[0], q[0] - t.b[1][0]) + Math.max(0, t.b[0][1] - q[1], q[1] - t.b[1][1]);
      if (d < dist) { dist = d; melhor = gr; }
    }
    return melhor.proj;
  };

  function desenhar(polys) {
    let d = "", maior = null, amax = -1, bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity, area = 0;
    for (const original of polys) {
      const pr = projDe.get(original) || grupoDoPonto(original[0][0]);
      const poly = poligonos(endireitar({ type: "Polygon", coordinates: original }))[0];
      const proj = c => pr(c);
      d += caminho([poly], proj);
      const g = { type: "Polygon", coordinates: poly };
      const path = d3.geoPath(pr);
      const a = path.area(g); area += a;
      const [[a0, b0], [a1, b1]] = path.bounds(g);
      bx0 = Math.min(bx0, a0); by0 = Math.min(by0, b0); bx1 = Math.max(bx1, a1); by1 = Math.max(by1, b1);
      if (a > amax) { amax = a; maior = { g, path }; }
    }
    const p = maior ? maior.path.centroid(maior.g) : [0, 0];
    return { d, p: p.map(r1), b: [bx0, by0, bx1, by1].map(r1), a: r1(area) };
  }

  const usados = new Set();
  const idDe = nome => { let id = slug(nome) || "x", k = 2; while (usados.has(id)) id = slug(nome) + "-" + k++; usados.add(id); return id; };
  const saida1 = nivel1.map(n => ({ id: idDe(n.nome), n: n.nome, alt: [...new Set(n.alt)].filter(a => norm(a) !== norm(n.nome)), ...desenhar(poligonos(n.g)), _filhos: n.filhos }));
  const saida2 = [];
  if (dados.grupos) for (const n of saida1) for (const u of n._filhos) {
    saida2.push({ id: idDe(n.id + "-" + u.nome), n: u.nome, alt: [...new Set(u.alt)].filter(a => norm(a) !== norm(u.nome)), pai: n.id, ...desenhar(poligonos(u.g)) });
  }
  // Agrupado: o desenho de cada região é a soma dos filhos; o site junta-os (poupa metade do ficheiro).
  saida1.forEach(n => { delete n._filhos; if (!n.alt.length) delete n.alt; if (dados.grupos) delete n.d; });
  saida2.forEach(n => { if (!n.alt.length) delete n.alt; });
  let f1 = null;
  if (fronteiras) f1 = fronteiras.map(l => linha(l, grupoDoPonto(l[0]))).join("");
  return { largura: LARG, altura: Math.ceil(altura), molduras, r1: dados.r1, r2: dados.r2 || null, n1: saida1, n2: saida2.length ? saida2 : null, f1 };
}

const adm1 = JSON.parse(fs.readFileSync(ficheiroAdm1, "utf8"));
const prt = JSON.parse(fs.readFileSync(ficheiroPrt, "utf8").replace(/^﻿/, ""));
const indice = {};
for (const cc of CODIGOS) {
  const dados = unidadesDoPais(cc, adm1, prt);
  if (!dados) continue;
  const r = gerarPais(cc, dados);
  if (r.n1.length < 2) continue;
  const json = JSON.stringify(r);
  fs.writeFileSync(path.join(destino, cc + ".json"), json);
  indice[cc] = [r.r1, r.n1.length, r.r2, r.n2 ? r.n2.length : 0];
  process.stderr.write(`${cc} ${r.n1.length}${r.n2 ? "/" + r.n2.length : ""} ${Math.round(json.length / 1024)}KB ${r.molduras.length ? r.molduras.length + " caixas" : ""}\n`);
}
fs.writeFileSync(path.join(repo, "public/js/mapa-sub.js"),
  "// Gerado por ferramentas/gerar-paises.mjs. Países com subdivisões no mapa:\n" +
  "// código → [nome do 1.º nível, quantos, nome do 2.º nível, quantos]. Os mapas estão em dados/mapa/<código>.json.\n" +
  "const SUBDIVISOES = " + JSON.stringify(indice) + ";\n");
