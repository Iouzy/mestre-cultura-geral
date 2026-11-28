// Gera public/js/mapa-geo.js: as fronteiras dos países já projetadas em caminhos SVG.
// Dados: Natural Earth 1:50m (domínio público), via world-atlas.
// Uso (numa pasta à parte):
//   npm i world-atlas@2 d3-geo@3 topojson-client@3 topojson-simplify@3
//   node gerar-mapa.mjs > public/js/mapa-geo.js
import { createRequire } from "module";
const require = createRequire(process.cwd() + "/");
const topo = require("world-atlas/countries-50m.json");
const { feature } = require("topojson-client");
const { presimplify, simplify, quantile } = require("topojson-simplify");
const d3 = require("d3-geo");

// Nome inglês (world-atlas) → código ISO. Ficam de fora os territórios (desenhados, mas não contam).
const EN = {
  "Afghanistan":"af","Albania":"al","Algeria":"dz","Andorra":"ad","Angola":"ao","Antigua and Barb.":"ag","Argentina":"ar","Armenia":"am",
  "Australia":"au","Austria":"at","Azerbaijan":"az","Bahamas":"bs","Bahrain":"bh","Bangladesh":"bd","Barbados":"bb","Belarus":"by",
  "Belgium":"be","Belize":"bz","Benin":"bj","Bhutan":"bt","Bolivia":"bo","Bosnia and Herz.":"ba","Botswana":"bw","Brazil":"br",
  "Brunei":"bn","Bulgaria":"bg","Burkina Faso":"bf","Burundi":"bi","Cabo Verde":"cv","Cambodia":"kh","Cameroon":"cm","Canada":"ca",
  "Central African Rep.":"cf","Chad":"td","Chile":"cl","China":"cn","Colombia":"co","Comoros":"km","Congo":"cg","Costa Rica":"cr",
  "Côte d'Ivoire":"ci","Croatia":"hr","Cuba":"cu","Cyprus":"cy","N. Cyprus":"cy","Czechia":"cz","Dem. Rep. Congo":"cd","Denmark":"dk",
  "Djibouti":"dj","Dominica":"dm","Dominican Rep.":"do","Ecuador":"ec","Egypt":"eg","El Salvador":"sv","Eq. Guinea":"gq","Eritrea":"er",
  "Estonia":"ee","eSwatini":"sz","Ethiopia":"et","Fiji":"fj","Finland":"fi","Åland":"fi","France":"fr","Gabon":"ga","Gambia":"gm",
  "Georgia":"ge","Germany":"de","Ghana":"gh","Greece":"gr","Grenada":"gd","Guatemala":"gt","Guinea":"gn","Guinea-Bissau":"gw",
  "Guyana":"gy","Haiti":"ht","Honduras":"hn","Hungary":"hu","Iceland":"is","India":"in","Indonesia":"id","Iran":"ir","Iraq":"iq",
  "Ireland":"ie","Israel":"il","Italy":"it","Jamaica":"jm","Japan":"jp","Jordan":"jo","Kazakhstan":"kz","Kenya":"ke","Kiribati":"ki",
  "Kosovo":"xk","Kuwait":"kw","Kyrgyzstan":"kg","Laos":"la","Latvia":"lv","Lebanon":"lb","Lesotho":"ls","Liberia":"lr","Libya":"ly",
  "Liechtenstein":"li","Lithuania":"lt","Luxembourg":"lu","Madagascar":"mg","Malawi":"mw","Malaysia":"my","Maldives":"mv","Mali":"ml",
  "Malta":"mt","Marshall Is.":"mh","Mauritania":"mr","Mauritius":"mu","Mexico":"mx","Micronesia":"fm","Moldova":"md","Monaco":"mc",
  "Mongolia":"mn","Montenegro":"me","Morocco":"ma","Mozambique":"mz","Myanmar":"mm","Namibia":"na","Nauru":"nr","Nepal":"np",
  "Netherlands":"nl","New Zealand":"nz","Nicaragua":"ni","Niger":"ne","Nigeria":"ng","North Korea":"kp","Macedonia":"mk","Norway":"no",
  "Oman":"om","Pakistan":"pk","Palau":"pw","Palestine":"ps","Panama":"pa","Papua New Guinea":"pg","Paraguay":"py","Peru":"pe",
  "Philippines":"ph","Poland":"pl","Portugal":"pt","Qatar":"qa","Romania":"ro","Russia":"ru","Rwanda":"rw","St. Kitts and Nevis":"kn",
  "Saint Lucia":"lc","St. Vin. and Gren.":"vc","Samoa":"ws","San Marino":"sm","São Tomé and Principe":"st","Saudi Arabia":"sa",
  "Senegal":"sn","Serbia":"rs","Seychelles":"sc","Sierra Leone":"sl","Singapore":"sg","Slovakia":"sk","Slovenia":"si","Solomon Is.":"sb",
  "Somalia":"so","Somaliland":"so","South Africa":"za","South Korea":"kr","S. Sudan":"ss","Spain":"es","Sri Lanka":"lk","Sudan":"sd",
  "Suriname":"sr","Sweden":"se","Switzerland":"ch","Syria":"sy","Taiwan":"tw","Tajikistan":"tj","Tanzania":"tz","Thailand":"th",
  "Timor-Leste":"tl","Togo":"tg","Tonga":"to","Trinidad and Tobago":"tt","Tunisia":"tn","Turkey":"tr","Turkmenistan":"tm","Uganda":"ug",
  "Ukraine":"ua","United Arab Emirates":"ae","United Kingdom":"gb","United States of America":"us","Uruguay":"uy","Uzbekistan":"uz",
  "Vanuatu":"vu","Vatican":"va","Venezuela":"ve","Vietnam":"vn","Yemen":"ye","Zambia":"zm","Zimbabwe":"zw","Siachen Glacier":"in",
};

const LARG = 1000;
const simpl = simplify(presimplify(topo), quantile(presimplify(topo), 0.35));
const todasFeats = feature(simpl, simpl.objects.countries).features;
const feats = todasFeats.filter(f => f.properties.name !== "Antarctica");
const antartida = todasFeats.find(f => f.properties.name === "Antarctica");
// Os países muito pequenos (Vaticano, Mónaco...) ficam com o desenho original, sem simplificar.
const originais = new Map(feature(topo, topo.objects.countries).features.map(f => [f.properties.name, f]));
// Tuvalu não vem nos dados 1:50m: fica como ponto.
const proj = d3.geoNaturalEarth1().rotate([-11, 0]).fitWidth(LARG, { type: "Sphere" });
const ALT = Math.ceil(d3.geoPath(proj).bounds({ type: "Sphere" })[1][1]);

// Caminho SVG compacto: coordenadas relativas com 1 casa decimal.
const r1 = v => Math.round(v * 10) / 10;
const n = v => { const s = String(r1(v)); return s.replace(/^(-?)0\./, "$1."); };
function caminho(geom) {
  let out = "";
  const ctx = {
    _x: 0, _y: 0, _pts: [],
    moveTo(x, y) { this._pts = [[x, y]]; },
    lineTo(x, y) { this._pts.push([x, y]); },
    closePath() {
      const pts = this._pts.map(([x, y]) => [r1(x), r1(y)]).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
      if (pts.length < 3) return;
      let s = "M" + n(pts[0][0]) + " " + n(pts[0][1]), px = pts[0][0], py = pts[0][1], prim = true;
      for (const [x, y] of pts.slice(1)) {
        const dx = r1(x - px), dy = r1(y - py);
        s += (prim ? "l" : (dx < 0 ? "" : " ")) + n(dx) + (dy < 0 ? "" : " ") + n(dy);
        prim = false; px = x; py = y;
      }
      out += s + "z";
    },
    arc() {}, rect() {},
  };
  d3.geoPath(proj, ctx)(geom);
  return out;
}

const porCodigo = {};
const outros = [];
for (const f of feats) {
  const c = EN[f.properties.name];
  if (!c) { const d = caminho(f); if (d) outros.push(d); continue; }
  (porCodigo[c] = porCodigo[c] || []).push(f);
}

const paises = {};
for (const [c, fs] of Object.entries(porCodigo)) {
  const geom = { type: "FeatureCollection", features: fs };
  const p = d3.geoPath(proj);
  const [[x0, y0], [x1, y1]] = p.bounds(geom);
  // Ponto do nome: centro do maior polígono.
  let maior = null, area = -1;
  for (const f of fs) {
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const coords of polys) {
      const g = { type: "Polygon", coordinates: coords }, a = p.area(g);
      if (a > area) { area = a; maior = g; }
    }
  }
  const [lx, ly] = p.centroid(maior);
  let d = fs.map(caminho).join("");
  if (p.area(geom) < 30) d = fs.map(f => caminho(originais.get(f.properties.name))).join("");
  // Caixa da parte principal (sem territórios longe, ex.: Guiana Francesa), para aproximar o mapa ao país.
  const polsTodos = fs.flatMap(f => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map(c => ({ type: "Polygon", coordinates: c })));
  const amax = Math.max(...polsTodos.map(g => p.area(g)));
  const principais = { type: "GeometryCollection", geometries: polsTodos.filter(g => p.area(g) >= amax * .2) };
  const [[m0, n0], [m1, n1]] = p.bounds(principais);
  paises[c] = { m: [m0, n0, m1, n1].map(r1), d, p: [r1(lx), r1(ly)], b: [x0, y0, x1, y1].map(r1), a: r1(p.area(geom)) };
}
const tv = proj([179.2, -8.5]);
paises.tv = { d: "", p: tv.map(r1), b: [tv[0], tv[1], tv[0], tv[1]].map(r1), a: 0 };

// Enquadramento de cada continente (longitudes/latitudes escolhidas à mão).
const caixa = (l0, l1, f0, f1) => {
  const pts = [];
  for (let l = l0; l <= l1; l += 2.5) for (let f = f0; f <= f1; f += 2.5) pts.push(proj([l > 180 ? l - 360 : l, f]));
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(r1);
};
const continentes = {
  europa: caixa(-25, 45, 34, 71),
  asia: caixa(25, 150, -11, 56),
  africa: caixa(-26, 58, -36, 38),
  "america-norte": caixa(-168, -52, 7, 72),
  "america-sul": caixa(-92, -32, -56, 13),
  oceania: caixa(110, 190, -48, 12),
};

const contorno = d3.geoPath(proj)({ type: "Sphere" });
process.stdout.write(
  "// Gerado por ferramentas/gerar-mapa.mjs a partir de Natural Earth 1:50m (domínio público). Não editar à mão.\n" +
  "const MAPA_GEO = " + JSON.stringify({ largura: LARG, altura: ALT, esfera: caminho({ type: "Sphere" }) || contorno, continentes, paises, outros, antartida: { d: caminho(antartida), p: proj([0, -80]).map(r1) } }) + ";\n");
