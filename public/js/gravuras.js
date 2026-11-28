// =====================================================================
//  Gravuras das áreas: ilustrações de linhas finas, no espírito das
//  gravuras das enciclopédias antigas. Desenhadas com código (SVG),
//  uma cor só (a do texto), três intensidades de traço:
//    .t fino e discreto, .m médio, .f forte.
// =====================================================================

const GRAVURA_L = 640, GRAVURA_A = 200;

function aleatorioDe(semente) {
  let s = 0;
  for (const c of semente) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const r1 = n => Math.round(n * 10) / 10;
const linha = (pts, cls = "m") => `<polyline class="${cls}" points="${pts.map(p => p.map(r1).join(",")).join(" ")}"/>`;
const circ = (x, y, r, cls = "m") => `<circle class="${cls}" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`;
const elip = (x, y, rx, ry, rot = 0, cls = "m") => `<ellipse class="${cls}" cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}"${rot ? ` transform="rotate(${rot} ${r1(x)} ${r1(y)})"` : ""}/>`;
const ret = (x, y, w, h, cls = "m", rx = 0) => `<rect class="${cls}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${rx}"` : ""}/>`;
const cam = (d, cls = "m") => `<path class="${cls}" d="${d}"/>`;

const DESENHOS = {
  geografia() {
    let s = "";
    const cx = 470, cy = 100, R = 150, inc = 0.35;
    s += circ(cx, cy, R, "f");
    for (let lat = -60; lat <= 60; lat += 20) {
      const f = lat * Math.PI / 180;
      s += elip(cx, cy - R * Math.sin(f) * Math.cos(inc), R * Math.cos(f), R * Math.cos(f) * Math.sin(inc), 0, lat === 0 ? "m" : "t");
    }
    for (let lon = 15; lon < 180; lon += 30) s += elip(cx, cy, R * Math.abs(Math.cos(lon * Math.PI / 180)), R, 0, "t");
    s += `<line class="t" x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}"/>`;
    // rosa dos ventos
    const rx = 110, ry = 100;
    s += circ(rx, ry, 46, "t") + circ(rx, ry, 38, "t");
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, comp = i % 4 === 0 ? 62 : i % 2 === 0 ? 44 : 30, lado = i % 4 === 0 ? 7 : 4;
      const p = [rx + Math.cos(a) * comp, ry + Math.sin(a) * comp];
      const e = [rx + Math.cos(a + Math.PI / 2) * lado, ry + Math.sin(a + Math.PI / 2) * lado];
      const d = [rx + Math.cos(a - Math.PI / 2) * lado, ry + Math.sin(a - Math.PI / 2) * lado];
      s += linha([e, p, d, e], i % 4 === 0 ? "f" : "m");
    }
    s += `<text class="letra" x="${rx}" y="${ry - 68}" text-anchor="middle" font-size="12">N</text>`;
    return s;
  },
  historia() {
    let s = "";
    const base = 182, topo = 74, n = 8, x0 = 54, passo = 76;
    s += linha([[20, base], [620, base]], "f") + linha([[30, base - 6], [610, base - 6]], "t");
    s += linha([[30, topo - 2], [610, topo - 2]], "f") + linha([[30, topo - 14], [610, topo - 14]], "m") + linha([[30, topo - 22], [610, topo - 22]], "f");
    s += linha([[30, topo - 22], [320, 4], [610, topo - 22]], "f") + linha([[70, topo - 26], [320, 14], [570, topo - 26]], "t");
    for (let i = 0; i < 24; i++) s += ret(36 + i * 24.4, topo - 13, 8, 9, "t");
    for (let i = 0; i < n; i++) {
      const x = x0 + i * passo;
      s += ret(x - 4, topo, 34, 8, "m") + ret(x - 2, base - 12, 30, 6, "m");
      s += linha([[x, topo + 8], [x + 2, base - 12]], "m") + linha([[x + 26, topo + 8], [x + 24, base - 12]], "m");
      for (let k = 1; k < 4; k++) s += linha([[x + k * 6.5, topo + 10], [x + 1 + k * 6, base - 14]], "t");
    }
    return s;
  },
  ciencias() {
    let s = "";
    const cx = 470, cy = 100;
    for (const rot of [0, 60, 120]) s += elip(cx, cy, 128, 40, rot, "m");
    s += circ(cx, cy, 10, "f") + circ(cx, cy, 4, "f");
    for (const [a, rot] of [[0.6, 0], [2.4, 60], [4.1, 120]]) {
      const x = 128 * Math.cos(a), y = 40 * Math.sin(a), r = rot * Math.PI / 180;
      s += circ(cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r), 5, "f");
    }
    // anéis de benzeno
    const hex = (x, y, r, cls) => linha(Array.from({ length: 7 }, (_, i) => [x + r * Math.cos(Math.PI / 6 + i * Math.PI / 3), y + r * Math.sin(Math.PI / 6 + i * Math.PI / 3)]), cls);
    const r = 30, w = r * Math.sqrt(3);
    [[90, 70], [90 + w, 70], [90 + w / 2, 70 + r * 1.5], [90 + w * 1.5, 70 + r * 1.5]].forEach(([x, y], i) => { s += hex(x, y, r, "m"); if (i % 2 === 0) s += circ(x, y, r * .55, "t"); });
    for (let i = 0; i < 14; i++) s += circ(250 + (i % 7) * 14, 30 + Math.floor(i / 7) * 150, 1.6, "t");
    return s;
  },
  corpo() {
    let s = "";
    for (let x = 0; x <= GRAVURA_L; x += 20) s += linha([[x, 0], [x, GRAVURA_A]], x % 100 === 0 ? "m t" : "t");
    for (let y = 0; y <= GRAVURA_A; y += 20) s += linha([[0, y], [GRAVURA_L, y]], y % 100 === 0 ? "m t" : "t");
    const pts = [], y0 = 112;
    for (let b = -40; b < GRAVURA_L + 40; b += 150) {
      pts.push([b, y0], [b + 30, y0], [b + 38, y0 - 8], [b + 46, y0], [b + 58, y0], [b + 64, y0 + 10], [b + 72, y0 - 78], [b + 80, y0 + 26], [b + 87, y0], [b + 104, y0], [b + 116, y0 - 16], [b + 130, y0]);
    }
    s += linha(pts, "f");
    return s;
  },
  animais() {
    let s = "";
    const pata = (x, y, ang, esc) => {
      const g = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)}) scale(${esc})">`;
      return g + elip(0, 8, 13, 11, 0, "f") + elip(-14, -10, 5, 7, -20, "f") + elip(-5, -18, 5, 7, -5, "f") + elip(6, -18, 5, 7, 5, "f") + elip(15, -10, 5, 7, 20, "f") + "</g>";
    };
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 70, y = 100 + Math.sin(i * .8) * 34 + (i % 2 ? 22 : -22);
      s += pata(x, y, 90 + Math.cos(i * .8) * 20, i % 2 ? .95 : .85);
    }
    for (let i = 0; i < 40; i++) s += circ(16 * i, 186 - (i % 3) * 3, 1, "t");
    return s;
  },
  pessoas() {
    let s = "";
    const busto = (x, y, w, h) => elip(x, y, w, h, 0, "f") + elip(x, y, w - 6, h - 6, 0, "t") + circ(x, y - h * .22, w * .32, "m") + cam(`M${r1(x - w * .62)} ${r1(y + h * .7)} Q ${r1(x)} ${r1(y - h * .05)} ${r1(x + w * .62)} ${r1(y + h * .7)}`, "m");
    [[70, 104, 44, 60], [180, 92, 52, 72], [300, 108, 40, 56], [410, 96, 50, 68], [520, 104, 44, 60], [612, 92, 38, 54]].forEach(b => { s += busto(...b); });
    s += linha([[0, 178], [640, 178]], "t");
    return s;
  },
  arte() {
    let s = "";
    const quadro = (x, y, w, h) => ret(x, y, w, h, "f") + ret(x + 7, y + 7, w - 14, h - 14, "t");
    s += quadro(30, 40, 120, 92) + linha([[44, 118], [72, 86], [92, 104], [116, 70], [136, 118]], "m") + circ(118, 62, 8, "m");
    s += quadro(178, 22, 92, 128) + elip(224, 76, 22, 28, 0, "m") + cam("M196 140 Q224 100 252 140", "m");
    s += quadro(298, 56, 150, 100);
    for (let i = 0; i < 6; i++) s += cam(`M${310 + i * 6} ${140 - i * 4} Q ${360 + i * 8} ${70 + i * 6} ${436 - i * 4} ${100 + i * 5}`, i % 2 ? "t" : "m");
    s += quadro(476, 30, 70, 70) + ret(490, 44, 20, 42, "m") + ret(514, 60, 18, 26, "m") + quadro(476, 112, 70, 56);
    s += quadro(568, 48, 64, 110) + circ(600, 86, 14, "m") + circ(600, 126, 9, "t");
    s += linha([[0, 186], [640, 186]], "t");
    return s;
  },
  entretenimento() {
    let s = `<g transform="rotate(-7 320 100)">`;
    s += ret(-20, 52, 700, 104, "f");
    for (let x = -10; x < 680; x += 24) s += ret(x, 58, 12, 9, "m", 2) + ret(x, 141, 12, 9, "m", 2);
    for (let x = -20; x < 680; x += 120) { s += linha([[x, 72], [x, 136]], "m"); s += ret(x + 10, 76, 100, 56, "t"); }
    s += cam("M300 90 L300 118 L324 104 Z", "f");
    s += "</g>";
    s += cam("M520 0 L420 200", "t") + cam("M560 0 L620 200", "t") + cam("M80 0 L20 200", "t") + cam("M120 0 L210 200", "t");
    return s;
  },
  desporto() {
    let s = "";
    for (let i = 0; i < 7; i++) {
      const w = 520 + i * 36, h = 120 + i * 26;
      s += ret(320 - w / 2, 100 - h / 2, w, h, i === 0 || i === 6 ? "f" : "t", h / 2);
    }
    for (let i = 0; i < 6; i++) s += linha([[150, 100 + 60 + i * 13 + 6], [150, 100 + 60 + i * 13 + 13]], "m");
    s += circ(320, 100, 34, "f") + cam("M290 86 Q320 106 350 86", "m") + cam("M296 122 Q318 96 330 67", "m") + cam("M344 122 Q326 106 334 68", "m");
    return s;
  },
  psicologia() {
    let s = "";
    const pts = [];
    for (let t = 0; t < 30; t += .08) pts.push([470 + 4.6 * t * Math.cos(t), 100 + 4.6 * t * Math.sin(t)]);
    s += linha(pts, "m");
    for (let r = 20; r < 180; r += 26) s += `<circle class="t tracejado" cx="150" cy="100" r="${r}"/>`;
    s += circ(150, 100, 6, "f");
    return s;
  },
  psiquiatria() {
    let s = "";
    const rnd = aleatorioDe("psiquiatria");
    for (let k = 0; k < 7; k++) {
      const y = 22 + k * 26, freq = .04 + k * .018, amp = 5 + rnd() * 7;
      const pts = [];
      for (let x = 0; x <= GRAVURA_L; x += 3) pts.push([x, y + Math.sin(x * freq + k) * amp + (rnd() - .5) * amp * .25]);
      s += linha(pts, k === 3 ? "f" : k % 2 ? "t" : "m");
    }
    return s;
  },
  portugal() {
    let s = "";
    const t = 50;
    for (let x = 0; x <= GRAVURA_L; x += t) s += linha([[x, 0], [x, GRAVURA_A]], "t");
    for (let y = 0; y <= GRAVURA_A; y += t) s += linha([[0, y], [GRAVURA_L, y]], "t");
    for (let x = 0; x < GRAVURA_L; x += t) for (let y = 0; y < GRAVURA_A; y += t) {
      const cx = x + t / 2, cy = y + t / 2;
      s += circ(x, y, 13, "m");
      s += cam(`M${cx} ${cy - 15} L${cx + 15} ${cy} L${cx} ${cy + 15} L${cx - 15} ${cy} Z`, "m");
      s += elip(cx, cy - 8, 3.5, 7, 0, "f") + elip(cx, cy + 8, 3.5, 7, 0, "f") + elip(cx - 8, cy, 7, 3.5, 0, "f") + elip(cx + 8, cy, 7, 3.5, 0, "f");
      s += circ(cx, cy, 2.5, "f");
    }
    return s;
  },
  mitologia() {
    let s = "";
    const rnd = aleatorioDe("mitologia");
    for (let i = 0; i < 70; i++) s += circ(rnd() * GRAVURA_L, rnd() * GRAVURA_A, .6 + rnd() * 1.4, "t");
    const figuras = [
      [[60, 60], [100, 40], [140, 70], [130, 120], [90, 150], [60, 120], [60, 60]],
      [[230, 50], [260, 80], [250, 110], [280, 140], [320, 120]],
      [[380, 40], [400, 90], [430, 90], [450, 40]],
      [[400, 90], [395, 150], [430, 150], [430, 90]],
    ];
    for (const f of figuras) { s += linha(f, "m"); for (const [x, y] of f) s += circ(x, y, 2.6, "f"); }
    s += cam("M570 40 A52 52 0 1 0 610 140 A40 40 0 1 1 570 40 Z", "f");
    return s;
  },
  linguas() {
    const rnd = aleatorioDe("linguas");
    const letras = ["A", "α", "Ж", "あ", "ع", "文", "ש", "ñ", "ß", "ç", "Ω", "한", "ä", "λ", "Я", "ب", "字", "é", "ø", "Σ", "ã", "ك"];
    let s = "";
    letras.forEach((l, i) => {
      const x = 20 + (i % 11) * 58 + rnd() * 20, y = 70 + Math.floor(i / 11) * 90 + rnd() * 20, t = 28 + rnd() * 36;
      s += `<text class="letra ${i % 4 === 0 ? "forte" : ""}" x="${r1(x)}" y="${r1(y)}" font-size="${r1(t)}">${l}</text>`;
    });
    return s;
  },
  economia() {
    let s = "";
    for (let y = 30; y <= 180; y += 30) s += linha([[0, y], [GRAVURA_L, y]], "t");
    for (let i = 0; i < 16; i++) { const h = 14 + i * 7 + (i % 3) * 8; s += ret(200 + i * 26, 180 - h, 14, h, "t"); }
    const rnd = aleatorioDe("economia");
    const pts = [];
    for (let x = 200; x <= 630; x += 15) pts.push([x, 160 - (x - 200) * .3 - rnd() * 22]);
    s += linha(pts, "f");
    for (let i = 0; i < 7; i++) s += elip(90, 170 - i * 12, 46, 12, 0, i === 6 ? "f" : "m");
    s += elip(90, 98, 46, 12, 0, "f") + circ(160, 60, 24, "m") + circ(160, 60, 18, "t");
    return s;
  },
};

// SVG decorativo da área (aria-hidden: é só ilustração).
function gravura(cat) {
  const d = DESENHOS[cat];
  if (!d) return "";
  return `<svg class="gravura-svg" viewBox="0 0 ${GRAVURA_L} ${GRAVURA_A}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${d()}</svg>`;
}
