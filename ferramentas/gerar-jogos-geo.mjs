// Gera public/js/jogos-geo.js: para cada país, população, área, capital (latitude, longitude) e vizinhos.
// Dados: Natural Earth 1:50m (domínio público) — países (população estimada) e cidades (capitais);
// vizinhos e área calculados a partir de world-atlas (o mesmo desenho do mapa do mundo).
// Uso (numa pasta à parte, com en.mjs = o objeto EN de gerar-mapa.mjs exportado):
//   npm i world-atlas@2 topojson-client@3 d3-geo@3
//   curl -O https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_populated_places_simple.geojson
//   curl -O https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
//   node gerar-jogos-geo.mjs > public/js/jogos-geo.js
import fs from "fs";
import { createRequire } from "module";
import { EN } from "./en.mjs";
const require = createRequire(process.cwd() + "/");
const d3 = require("d3-geo");
const topo = require("world-atlas/countries-50m.json");
const { neighbors } = require("topojson-client");

// Vizinhos: países que partilham fronteira no desenho do mapa.
const geoms = topo.objects.countries.geometries;
const nb = neighbors(geoms);
const viz = {};
geoms.forEach((g, i) => {
  const a = EN[g.properties.name]; if (!a) return;
  for (const j of nb[i]) {
    const b = EN[geoms[j].properties.name];
    if (!b || b === a) continue;
    (viz[a] ||= new Set()).add(b); (viz[b] ||= new Set()).add(a);
  }
});

const R = 6371;
const out = {};
const adm = JSON.parse(fs.readFileSync("ne_50m_admin_0_countries.geojson", "utf8")).features;
for (const f of adm) {
  const p = f.properties;
  let cc = (p.ISO_A2 && p.ISO_A2 !== "-99" ? p.ISO_A2 : p.ISO_A2_EH).toLowerCase();
  if (p.NAME === "Kosovo") cc = "xk";
  if (p.NAME === "Taiwan") cc = "tw";
  if (cc === "-99") continue;
  const o = out[cc] ||= { pop: 0, area: 0 };
  o.pop += p.POP_EST || 0;
  o.area += Math.round(d3.geoArea(f) * R * R);
}
// Capital: a cidade marcada como capital (a maior, se houver várias); algumas acertadas à mão
// para coincidirem com a capital das perguntas (ex.: Bolívia → Sucre).
const pp = JSON.parse(fs.readFileSync("ne_50m_populated_places_simple.geojson", "utf8")).features.map(f => f.properties);
for (const p of pp) {
  const o = out[p.iso_a2.toLowerCase()];
  if (p.adm0cap != 1 || !o || (o.cap && p.pop_max < o.capPop)) continue;
  o.cap = [p.latitude, p.longitude]; o.capPop = p.pop_max;
}
const FIX = { bo: [-19.04, -65.26], za: [-25.75, 28.19], nr: [-0.55, 166.92], ps: [31.9, 35.2], ss: [4.85, 31.58],
  xk: [42.67, 21.17], tw: [25.03, 121.56], ci: [6.82, -5.28], tz: [-6.17, 35.74], me: [42.44, 19.26] };
for (const [k, v] of Object.entries(FIX)) if (out[k]) out[k].cap = v;

const r = {};
for (const cc of [...new Set(Object.values(EN))].sort()) {
  const o = out[cc];
  if (!o || !o.cap) { console.error("Sem dados:", cc); continue; }
  r[cc] = [o.pop, o.area, +o.cap[0].toFixed(2), +o.cap[1].toFixed(2), [...(viz[cc] || [])].sort().join(" ")];
}
console.log(`// Gerado por ferramentas/gerar-jogos-geo.mjs (Natural Earth, domínio público). Não editar à mão.
// código → [população estimada, área em km², latitude da capital, longitude da capital, "vizinhos"]
const JOGOS_GEO = ${JSON.stringify(r)};`);
