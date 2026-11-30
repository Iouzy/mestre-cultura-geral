// =====================================================================
//  Dados dos jogos: tabela periódica, listas para "Escreve todos" e
//  outros dados que não vêm das perguntas.
// =====================================================================

// Tabela periódica: [número atómico, símbolo, nome (pt-PT), outros nomes aceites...]
const ELEMENTOS = [
  [1, "H", "Hidrogénio"], [2, "He", "Hélio"], [3, "Li", "Lítio"], [4, "Be", "Berílio"], [5, "B", "Boro"],
  [6, "C", "Carbono"], [7, "N", "Azoto", "Nitrogénio", "Nitrogênio"], [8, "O", "Oxigénio", "Oxigênio"], [9, "F", "Flúor"], [10, "Ne", "Néon", "Neônio", "Neon"],
  [11, "Na", "Sódio"], [12, "Mg", "Magnésio"], [13, "Al", "Alumínio"], [14, "Si", "Silício"], [15, "P", "Fósforo"],
  [16, "S", "Enxofre"], [17, "Cl", "Cloro"], [18, "Ar", "Árgon", "Argônio", "Argon", "Árgão"], [19, "K", "Potássio"], [20, "Ca", "Cálcio"],
  [21, "Sc", "Escândio"], [22, "Ti", "Titânio"], [23, "V", "Vanádio"], [24, "Cr", "Crómio", "Cromo", "Crômio"], [25, "Mn", "Manganês"],
  [26, "Fe", "Ferro"], [27, "Co", "Cobalto"], [28, "Ni", "Níquel"], [29, "Cu", "Cobre"], [30, "Zn", "Zinco"],
  [31, "Ga", "Gálio"], [32, "Ge", "Germânio"], [33, "As", "Arsénio", "Arsênio"], [34, "Se", "Selénio", "Selênio"], [35, "Br", "Bromo"],
  [36, "Kr", "Crípton", "Kripton", "Criptônio", "Crípton"], [37, "Rb", "Rubídio"], [38, "Sr", "Estrôncio"], [39, "Y", "Ítrio"], [40, "Zr", "Zircónio", "Zircônio"],
  [41, "Nb", "Nióbio"], [42, "Mo", "Molibdénio", "Molibdênio"], [43, "Tc", "Tecnécio"], [44, "Ru", "Ruténio", "Rutênio"], [45, "Rh", "Ródio"],
  [46, "Pd", "Paládio"], [47, "Ag", "Prata"], [48, "Cd", "Cádmio"], [49, "In", "Índio"], [50, "Sn", "Estanho"],
  [51, "Sb", "Antimónio", "Antimônio"], [52, "Te", "Telúrio"], [53, "I", "Iodo"], [54, "Xe", "Xénon", "Xenônio", "Xenon"], [55, "Cs", "Césio"],
  [56, "Ba", "Bário"], [57, "La", "Lantânio"], [58, "Ce", "Cério"], [59, "Pr", "Praseodímio"], [60, "Nd", "Neodímio"],
  [61, "Pm", "Promécio"], [62, "Sm", "Samário"], [63, "Eu", "Európio"], [64, "Gd", "Gadolínio"], [65, "Tb", "Térbio"],
  [66, "Dy", "Disprósio"], [67, "Ho", "Hólmio"], [68, "Er", "Érbio"], [69, "Tm", "Túlio"], [70, "Yb", "Itérbio"],
  [71, "Lu", "Lutécio"], [72, "Hf", "Háfnio"], [73, "Ta", "Tântalo"], [74, "W", "Tungsténio", "Tungstênio", "Volfrâmio"], [75, "Re", "Rénio", "Rênio"],
  [76, "Os", "Ósmio"], [77, "Ir", "Irídio"], [78, "Pt", "Platina"], [79, "Au", "Ouro"], [80, "Hg", "Mercúrio"],
  [81, "Tl", "Tálio"], [82, "Pb", "Chumbo"], [83, "Bi", "Bismuto"], [84, "Po", "Polónio", "Polônio"], [85, "At", "Ástato", "Astato"],
  [86, "Rn", "Rádon", "Radônio", "Radão"], [87, "Fr", "Frâncio"], [88, "Ra", "Rádio"], [89, "Ac", "Actínio", "Actínio"], [90, "Th", "Tório"],
  [91, "Pa", "Protactínio", "Protoactínio"], [92, "U", "Urânio"], [93, "Np", "Neptúnio", "Netúnio"], [94, "Pu", "Plutónio", "Plutônio"], [95, "Am", "Amerício"],
  [96, "Cm", "Cúrio"], [97, "Bk", "Berquélio", "Berquélio"], [98, "Cf", "Califórnio"], [99, "Es", "Einsténio", "Einstênio"], [100, "Fm", "Férmio"],
  [101, "Md", "Mendelévio"], [102, "No", "Nobélio"], [103, "Lr", "Laurêncio", "Lawrêncio"], [104, "Rf", "Rutherfórdio"], [105, "Db", "Dúbnio"],
  [106, "Sg", "Seabórgio"], [107, "Bh", "Bóhrio"], [108, "Hs", "Hássio"], [109, "Mt", "Meitnério"], [110, "Ds", "Darmstádtio"],
  [111, "Rg", "Roentgénio", "Roentgênio"], [112, "Cn", "Copernício"], [113, "Nh", "Nihónio", "Nihônio"], [114, "Fl", "Fleróvio"], [115, "Mc", "Moscóvio"],
  [116, "Lv", "Livermório"], [117, "Ts", "Tenesso", "Tenessino"], [118, "Og", "Oganésson", "Oganessônio"],
];

// Posição na tabela: [coluna 1-18, linha 1-7; 9 = lantanídeos, 10 = actinídeos].
function posicaoElemento(z) {
  if (z === 1) return [1, 1];
  if (z === 2) return [18, 1];
  if (z <= 10) return [z <= 4 ? z - 2 : z + 8, 2];
  if (z <= 18) return [z <= 12 ? z - 10 : z, 3];
  if (z <= 36) return [z - 18, 4];
  if (z <= 54) return [z - 36, 5];
  if (z <= 56) return [z - 54, 6];
  if (z <= 71) return [z - 54, 9];          // La–Lu: colunas 3 a 17
  if (z <= 86) return [z - 68, 6];
  if (z <= 88) return [z - 86, 7];
  if (z <= 103) return [z - 86, 10];        // Ac–Lr
  return [z - 100, 7];
}

// Tipo de cada elemento (só para a legenda e para jogar por grupos).
function tipoElemento(z) {
  const [g, l] = posicaoElemento(z);
  if (l >= 9) return l === 9 ? "lantanideo" : "actinideo";
  if (z === 1) return "nao-metal";
  if (g === 18) return "gas-nobre";
  if (g === 17) return "halogeneo";
  if (g === 1) return "alcalino";
  if (g === 2) return "alcalino-terroso";
  if (g >= 3 && g <= 12) return "transicao";
  if ([5, 14, 32, 33, 51, 52].includes(z)) return "semimetal";
  if ([6, 7, 8, 15, 16, 34].includes(z)) return "nao-metal";
  return "outro-metal";
}
const TIPOS_ELEMENTO = {
  "alcalino": "Metais alcalinos", "alcalino-terroso": "Metais alcalinoterrosos", "transicao": "Metais de transição",
  "outro-metal": "Outros metais", "semimetal": "Semimetais", "nao-metal": "Não metais", "halogeneo": "Halogéneos",
  "gas-nobre": "Gases nobres", "lantanideo": "Lantanídeos", "actinideo": "Actinídeos",
};

// Listas para "Escreve todos". Cada item: [nome mostrado, outros nomes aceites...].
// `paises: true` usa os nomes do mapa (aceita as mesmas variantes).
const LISTAS = [
  { id: "planetas", nome: "Planetas do Sistema Solar", cat: "ciencias", icone: "orbit", ordem: true,
    itens: [["Mercúrio"], ["Vénus", "Venus", "Vênus"], ["Terra"], ["Marte"], ["Júpiter"], ["Saturno"], ["Úrano", "Urano"], ["Neptuno", "Netuno"]] },
  { id: "gases-nobres", nome: "Gases nobres", cat: "ciencias", icone: "flask",
    itens: [["Hélio"], ["Néon", "Neon", "Neônio"], ["Árgon", "Argon", "Argônio"], ["Crípton", "Kripton", "Criptônio"], ["Xénon", "Xenon", "Xenônio"], ["Rádon", "Radônio", "Radão"], ["Oganésson", "Oganessônio"]] },
  { id: "oceanos", nome: "Oceanos", cat: "geografia", icone: "globe",
    itens: [["Pacífico"], ["Atlântico"], ["Índico"], ["Antártico", "Austral", "Glacial Antártico"], ["Ártico", "Glacial Ártico"]] },
  { id: "arco-iris", nome: "Cores do arco-íris", cat: "ciencias", icone: "sun", ordem: true,
    itens: [["Vermelho"], ["Laranja", "Alaranjado"], ["Amarelo"], ["Verde"], ["Azul"], ["Anil", "Índigo"], ["Violeta", "Roxo"]] },
  { id: "notas", nome: "Notas musicais", cat: "arte", icone: "music", ordem: true,
    itens: [["Dó", "Do"], ["Ré", "Re"], ["Mi"], ["Fá", "Fa"], ["Sol"], ["Lá", "La"], ["Si"]] },
  { id: "maravilhas-modernas", nome: "7 Maravilhas do Mundo Moderno", cat: "geografia", icone: "landmark",
    itens: [["Grande Muralha da China", "Muralha da China", "Grande Muralha"], ["Petra"], ["Cristo Redentor"], ["Machu Picchu", "Machu Pichu"],
      ["Chichén Itzá", "Chichen Itza"], ["Coliseu", "Coliseu de Roma"], ["Taj Mahal"]] },
  { id: "maravilhas-antigas", nome: "7 Maravilhas do Mundo Antigo", cat: "historia", icone: "landmark",
    itens: [["Pirâmide de Gizé", "Grande Pirâmide", "Grande Pirâmide de Gizé", "Pirâmides de Gizé", "Pirâmide de Quéops"],
      ["Jardins Suspensos da Babilónia", "Jardins Suspensos", "Jardins da Babilónia", "Jardins Suspensos da Babilônia"],
      ["Estátua de Zeus", "Estátua de Zeus em Olímpia"], ["Templo de Ártemis", "Templo de Artemis", "Templo de Ártemis em Éfeso"],
      ["Mausoléu de Halicarnasso", "Mausoléu"], ["Colosso de Rodes", "Colosso"], ["Farol de Alexandria", "Farol"]] },
  { id: "olimpicos", nome: "Os 12 deuses do Olimpo", cat: "mitologia", icone: "zap",
    itens: [["Zeus"], ["Hera"], ["Poseidon", "Posídon", "Poséidon"], ["Deméter", "Demeter"], ["Atena", "Atenas", "Palas Atena"], ["Apolo"],
      ["Ártemis", "Artemis"], ["Ares"], ["Afrodite"], ["Hefesto"], ["Hermes"], ["Dionísio", "Dioniso", "Baco"]] },
  { id: "reis", nome: "Reis de Portugal", cat: "portugal", icone: "crown", ordem: true, reis: true,
    itens: [["Afonso Henriques", "Afonso I"], ["Sancho I"], ["Afonso II"], ["Sancho II"], ["Afonso III"], ["Dinis", "Dinis I"], ["Afonso IV"],
      ["Pedro I"], ["Fernando", "Fernando I"], ["João I"], ["Duarte", "Duarte I"], ["Afonso V"], ["João II"], ["Manuel I"], ["João III"],
      ["Sebastião", "Sebastião I"], ["Henrique", "Henrique I", "Cardeal-Rei"], ["Filipe I"], ["Filipe II"], ["Filipe III"], ["João IV"],
      ["Afonso VI"], ["Pedro II"], ["João V"], ["José", "José I"], ["Maria I"], ["João VI"], ["Pedro IV"], ["Miguel", "Miguel I"],
      ["Maria II"], ["Pedro V"], ["Luís", "Luís I"], ["Carlos", "Carlos I"], ["Manuel II"]] },
  { id: "ue", nome: "Países da União Europeia", cat: "geografia", icone: "flag", paises: true,
    itens: ["de", "at", "be", "bg", "cy", "hr", "dk", "sk", "si", "es", "ee", "fi", "fr", "gr", "hu", "ie", "it", "lv", "lt", "lu", "mt", "nl", "pl", "pt", "cz", "ro", "se"] },
  { id: "cplp", nome: "Países de língua portuguesa", cat: "portugal", icone: "languages", paises: true,
    itens: ["ao", "br", "cv", "gw", "gq", "mz", "pt", "st", "tl"] },
  { id: "g7", nome: "Países do G7", cat: "economia", icone: "coins", paises: true,
    itens: ["us", "ca", "gb", "fr", "de", "it", "jp"] },
  { id: "conselho", nome: "Membros permanentes do Conselho de Segurança da ONU", cat: "economia", icone: "shield", paises: true,
    itens: ["us", "ru", "cn", "gb", "fr"] },
  { id: "mundiais", nome: "Seleções campeãs do mundo de futebol", cat: "desporto", icone: "trophy",
    itens: [["Brasil"], ["Alemanha"], ["Itália"], ["Argentina"], ["França"], ["Uruguai"], ["Inglaterra"], ["Espanha"]] },
];

// Acontecimentos com data para a Linha do tempo, Ordenar e Mais ou menos (junta-se a tabela "anos").
// Anos negativos = antes de Cristo.
const ACONTECIMENTOS_EXTRA = [
  [-776, "Primeiros Jogos Olímpicos da Antiguidade"], [-44, "Assassinato de Júlio César"], [476, "Queda do Império Romano do Ocidente"],
  [1143, "Tratado de Zamora: Portugal é reconhecido como reino"], [1385, "Batalha de Aljubarrota"], [1415, "Conquista de Ceuta"],
  [1453, "Queda de Constantinopla"], [1492, "Cristóvão Colombo chega à América"], [1519, "Fernão de Magalhães parte para a volta ao mundo"],
  [1543, "Copérnico publica a teoria heliocêntrica"], [1580, "Início da União Ibérica"], [1640, "Restauração da Independência de Portugal"],
  [1687, "Newton publica os Principia"], [1755, "Terramoto de Lisboa"], [1776, "Declaração de Independência dos EUA"],
  [1789, "Tomada da Bastilha"], [1807, "A corte portuguesa parte para o Brasil"], [1859, "Darwin publica A Origem das Espécies"],
  [1903, "Primeiro voo dos irmãos Wright"], [1910, "Implantação da República em Portugal"], [1914, "Início da Primeira Guerra Mundial"],
  [1918, "Fim da Primeira Guerra Mundial"], [1928, "Fleming descobre a penicilina"], [1939, "Início da Segunda Guerra Mundial"],
  [1945, "Fim da Segunda Guerra Mundial"], [1953, "Descoberta da estrutura do ADN"], [1961, "Gagarin é o primeiro homem no espaço"],
  [1969, "Chegada do Homem à Lua"], [1974, "Revolução dos Cravos"], [1986, "Portugal entra na CEE"], [1989, "Queda do Muro de Berlim"],
  [1991, "A World Wide Web fica disponível ao público"], [1998, "Expo 98 em Lisboa"], [1999, "Macau passa para a China"],
  [2007, "Lançamento do primeiro iPhone"], [2016, "Portugal é campeão europeu de futebol"],
];

// =====================================================================
//  Corpo humano (vista de frente, 200 × 525). Desenho esquemático a traço.
//  Cada parte: [id, nome com artigo, formas SVG, função ou facto].
//  As partes não se sobrepõem, para que cada toque seja inequívoco.
// =====================================================================
// Curva suave (Catmull-Rom) por uma lista de pontos.
function curvaSuave(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map(n => +n.toFixed(1)).join(" ")} ${c2.map(n => +n.toFixed(1)).join(" ")} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
// Metade esquerda do corpo, do pescoço até ao entrepernas; a direita é o espelho.
// Silhueta atlética de proporções clássicas: ombros largos, braços afastados
// do tronco, cintura em V, coxas e gémeos marcados; cerca de 8 cabeças de altura.
const CORPO_METADE = [[86, 70], [85, 78], [74, 82.5], [62, 87], [48, 93], [39, 98.5], [32, 104.5], [28, 112], [26, 122], [26, 132],
  [24.5, 142], [21, 152], [19.5, 164], [15, 182], [12, 194], [10, 206], [9, 218], [9.5, 230], [9, 244], [8.5, 256],
  [9, 266], [10, 277], [11, 286], [13, 293], [17, 298], [22, 299], [25, 293], [27, 284], [27.5, 272], [24, 262],
  [20.5, 254], [23, 242], [27, 230], [31, 218], [35, 206], [37, 194], [38.5, 182], [42, 170], [46, 158], [50, 146],
  [54, 160], [57.5, 170], [60, 182], [60, 194], [60.5, 206], [60, 216], [57, 226], [55.5, 236], [53.5, 248], [51.5, 260],
  [50.3, 272], [49.8, 290], [50.5, 306], [53, 322], [57, 334], [60.5, 346], [61, 360], [59, 374], [56.5, 388], [55.8, 400],
  [57, 412], [59.5, 428], [63.5, 440], [67.5, 454], [70.5, 468], [71, 480], [68, 489], [63.5, 500], [60, 507], [59, 512.5],
  [62, 515.5], [86, 515.5], [86.5, 510], [86.5, 496], [86, 484], [84, 470], [84, 456], [85.5, 440], [87, 424], [90, 410],
  [90.5, 400], [88, 390], [85.5, 378], [87, 366], [89.5, 352], [90.5, 336], [92, 322], [95, 310], [97.5, 300], [100, 296]];
// Cabeça: crânio, orelha, maxilar e queixo (metade esquerda, de cima para baixo).
const CABECA_METADE = [[100, 9], [89, 11], [81, 19], [78, 31], [78.5, 41], [75.5, 39], [74, 44], [75.5, 51], [79, 54], [81, 61], [87, 68], [94, 72.5], [100, 73.5]];
const espelho = (metade) => [...metade, ...metade.slice(0, -1).reverse().map(([x, y]) => [200 - x, y])];
const CORPO_CONTORNO = `<path d="${curvaSuave(espelho(CORPO_METADE))}Z"/>
  <path d="${curvaSuave(espelho(CABECA_METADE))}Z"/>`;

const ORGAOS = [
  ["cerebro", "o cérebro", `<path d="M82 34C81 20 90 13 100 13C111 13 119 20 118 34C118 41 113 45 106 45L94 45C87 45 82 41 82 34Z"/><path class="deco" d="M88 24C92 28 96 21 100 25C104 29 108 21 112 27M87 34C92 36 96 30 101 34C105 37 110 31 114 35"/>`, "Centro do pensamento, da memória, da linguagem e dos sentidos."],
  ["cerebelo", "o cerebelo", `<ellipse cx="107" cy="52" rx="8" ry="4.5"/>`, "Coordena o equilíbrio e o movimento. Fica na parte de trás, por baixo do cérebro."],
  ["tiroide", "a tiroide", `<path d="M93 76C92 71 96 70 98 74L102 74C104 70 108 71 107 76C107 81 103 82 100 80C97 82 93 81 93 76Z"/>`, "Regula o metabolismo através de hormonas."],
  ["traqueia", "a traqueia", `<rect x="97.5" y="84" width="5" height="18" rx="2"/>`, "Leva o ar da garganta até aos pulmões."],
  ["pulmoes", "os pulmões", `<path d="M94 106C80 104 71 114 70 132C69 148 70 162 73 172C82 174 90 172 95 168Z"/><path d="M106 106C120 104 129 114 130 132C131 148 130 162 127 172C124 174 121 174 119 172C124 164 126 156 124 148C123 138 118 131 110 131L106 131Z"/>`, "Fazem as trocas gasosas: o oxigénio entra no sangue e o dióxido de carbono sai."],
  ["coracao", "o coração", `<path d="M103 140C101 134 108 133 111 138C115 134 122 138 120 146C119 153 113 160 106 166C101 161 98 155 98 149C98 144 100 141 103 140Z"/>`, "Bombeia o sangue pelo corpo; bate cerca de 100 000 vezes por dia."],
  ["figado", "o fígado", `<path d="M71 182C84 176 102 176 112 180C112 186 108 192 100 196C92 200 84 203 78 203C73 200 71 192 71 182Z"/>`, "O maior órgão interno: trata do metabolismo, desintoxica e produz a bílis."],
  ["vesicula", "a vesícula biliar", `<ellipse cx="91" cy="208" rx="3.5" ry="4.5"/>`, "Guarda a bílis que o fígado produz."],
  ["estomago", "o estômago", `<path d="M115 180C122 176 126 182 125 191C124 200 118 208 109 209C104 209 102 205 104 202C110 202 115 198 115 192C115 188 113 184 115 180Z"/>`, "Digere os alimentos com ácido e enzimas."],
  ["baco", "o baço", `<ellipse cx="126.3" cy="202" rx="2.5" ry="6"/>`, "Filtra o sangue e ajuda a imunidade."],
  ["pancreas", "o pâncreas", `<path d="M97 217C102 213 109 213 115 215C113 219 108 221 103 221C100 221 97 220 97 217Z"/>`, "Produz insulina e enzimas digestivas."],
  ["rins", "os rins", `<path d="M78 213C73 213 71 218 71 223C71 229 74 233 78 233C82 233 83 229 81 226C80 224 80 222 81 220C83 217 82 213 78 213Z"/><path d="M122 213C127 213 129 218 129 223C129 229 126 233 122 233C118 233 117 229 119 226C120 224 120 222 119 220C117 217 118 213 122 213Z"/>`, "Filtram o sangue e produzem a urina."],
  ["grosso", "o intestino grosso", `<path d="M72 237L128 237Q132 237 132 241L132 272L124 272L124 244L76 244L76 272L68 272L68 241Q68 237 72 237Z"/>`, "Absorve a água e forma as fezes."],
  ["delgado", "o intestino delgado", `<path d="M80 247L120 247L120 267C108 273 92 273 80 267Z"/><path class="deco" d="M84 253C91 249 96 258 103 253C110 248 114 256 117 254M84 262C91 258 96 266 103 262C109 258 113 264 116 262"/>`, "Absorve os nutrientes dos alimentos; mede cerca de 6 metros."],
  ["bexiga", "a bexiga", `<path d="M93 282C93 277 107 277 107 282C107 288 104 292 100 292C96 292 93 288 93 282Z"/>`, "Guarda a urina até ser expulsa."],
];

// Ossos: os traços finos têm uma área de toque maior (classe "toque"),
// mais estreita quando dois ossos estão lado a lado.
const linhaOsso = (d, w = 3, toque = 9) => `<path class="osso-linha" d="${d}" style="stroke-width:${w}"/><path class="toque" d="${d}" style="stroke-width:${toque}"/>`;
const vertebras = (y0, n, passo = 7.6) => Array.from({ length: n }, (_, i) => `<rect x="96.5" y="${+(y0 + i * passo).toFixed(1)}" width="7" height="5" rx="1.5"/>`).join("");
const OSSOS = [
  ["cranio", "o crânio", `<path d="M80 38C79 20 89 12 100 12C111 12 121 20 120 38C120 46 117 52 113 56L87 56C83 52 80 46 80 38Z"/><circle class="deco" cx="92" cy="38" r="5"/><circle class="deco" cx="108" cy="38" r="5"/><path class="deco" d="M98 50L100 46L102 50"/>`, "Protege o cérebro; é formado por vários ossos soldados entre si."],
  ["mandibula", "a mandíbula", `<path d="M86 59C87 64 92 68 100 68C108 68 113 64 114 59L110 60C108 63 104 65 100 65C96 65 92 63 90 60Z"/>`, "O maxilar inferior: o único osso do crânio que se mexe."],
  ["clavicula", "as clavículas", linhaOsso("M94 95C84 92 66 94 46 101", 2.6, 7) + linhaOsso("M106 95C116 92 134 94 154 101", 2.6, 7), "Ligam o esterno aos ombros."],
  ["omoplata", "as omoplatas", `<path d="M47 107L61 109L53 128Z"/><path d="M153 107L139 109L147 128Z"/>`, "Ossos triangulares nas costas, junto aos ombros (vistos por transparência)."],
  ["esterno", "o esterno", `<path d="M96 98L104 98L103 146L100 152L97 146Z"/>`, "O osso plano no centro do peito, onde se prendem as costelas."],
  ["costelas", "as costelas", Array.from({ length: 6 }, (_, i) => { const y = 103 + i * 8, fim = 73 - (i > 2 ? i - 2 : 0); return linhaOsso(`M93 ${y}C85 ${y - 3} ${fim + 2} ${y + 2} ${fim} ${y + 14}`, 1.8, 5) + linhaOsso(`M107 ${y}C115 ${y - 3} ${200 - fim - 2} ${y + 2} ${200 - fim} ${y + 14}`, 1.8, 5); }).join(""), "12 pares que protegem o coração e os pulmões."],
  ["coluna", "a coluna vertebral", vertebras(70, 3) + vertebras(157, 11), "33 vértebras que sustentam o corpo e protegem a medula espinal (no peito ficam escondidas atrás do esterno)."],
  ["coccix", "o cóccix", `<path d="M97 268L103 268L100 277Z"/>`, "O final da coluna vertebral."],
  ["umero", "o úmero", linhaOsso("M37 110L24 198", 4, 9) + linhaOsso("M163 110L176 198", 4, 9), "O osso do braço, entre o ombro e o cotovelo."],
  ["radio", "o rádio", linhaOsso("M17 208L12.5 248", 2.6, 5) + linhaOsso("M183 208L187.5 248", 2.6, 5), "Um dos ossos do antebraço, do lado do polegar."],
  ["cubito", "o cúbito", linhaOsso("M25 208L18.5 247", 2.6, 5) + linhaOsso("M175 208L181.5 247", 2.6, 5), "O outro osso do antebraço, do lado do dedo mindinho (também se chama ulna)."],
  ["pelvis", "a bacia", `<path d="M70 246C78 238 90 242 96 250L104 250C110 242 122 238 130 246C136 258 130 274 120 280C112 284 106 276 104 266L96 266C94 276 88 284 80 280C70 274 64 258 70 246Z"/>`, "Também se chama pélvis: liga a coluna às pernas e protege os órgãos do baixo-ventre."],
  ["femur", "o fémur", linhaOsso("M66 288L74 352", 5, 9) + linhaOsso("M134 288L126 352", 5, 9), "O osso mais longo e mais forte do corpo, na coxa."],
  ["rotula", "a rótula", `<circle cx="74" cy="361" r="4.5"/><circle cx="126" cy="361" r="4.5"/>`, "Também se chama patela: protege a frente do joelho."],
  ["tibia", "a tíbia", linhaOsso("M80 372L79 470", 4, 6) + linhaOsso("M120 372L121 470", 4, 6), "O osso da canela, à frente da perna."],
  ["peronio", "o perónio", linhaOsso("M68 374L73 466", 2, 5) + linhaOsso("M132 374L127 466", 2, 5), "O osso fino ao lado da tíbia (também se chama fíbula)."],
  ["calcaneo", "o calcâneo", `<ellipse cx="75" cy="506" rx="6" ry="3.5"/><ellipse cx="125" cy="506" rx="6" ry="3.5"/>`, "O osso do calcanhar."],
];

// =====================================================================
//  Sistema solar: planetas (distância média ao Sol em milhões de km, raio
//  relativo para o desenho) e luas.
// =====================================================================
const PLANETAS = [
  { id: "mercurio", nome: "Mercúrio", raio: 5, dist: 58, facto: "O mais pequeno e o mais perto do Sol." },
  { id: "venus", nome: "Vénus", raio: 8, dist: 108, facto: "O mais quente: a atmosfera espessa prende o calor." },
  { id: "terra", nome: "Terra", raio: 8.5, dist: 150, facto: "O único planeta conhecido com vida." },
  { id: "marte", nome: "Marte", raio: 6.5, dist: 228, facto: "O planeta vermelho, por causa do óxido de ferro." },
  { id: "jupiter", nome: "Júpiter", raio: 22, dist: 778, facto: "O maior; a Grande Mancha Vermelha é uma tempestade enorme." },
  { id: "saturno", nome: "Saturno", raio: 18, dist: 1430, facto: "Famoso pelos anéis de gelo e rocha." },
  { id: "urano", nome: "Úrano", raio: 13, dist: 2870, facto: "Roda deitado: o eixo está inclinado quase 98°." },
  { id: "neptuno", nome: "Neptuno", raio: 12.5, dist: 4500, facto: "O mais longe do Sol, com os ventos mais fortes." },
];
const LUAS = [
  ["Lua", "terra"], ["Fobos", "marte"], ["Deimos", "marte"], ["Io", "jupiter"], ["Europa", "jupiter"], ["Ganimedes", "jupiter"],
  ["Calisto", "jupiter"], ["Titã", "saturno"], ["Encélado", "saturno"], ["Titânia", "urano"], ["Oberon", "urano"],
  ["Miranda", "urano"], ["Tritão", "neptuno"],
];
// Perguntas de "toca no planeta".
const PERGUNTAS_PLANETAS = [
  ["Qual é o maior planeta?", "jupiter"], ["Qual é o planeta mais quente?", "venus"], ["Qual é o planeta vermelho?", "marte"],
  ["Qual é o planeta mais perto do Sol?", "mercurio"], ["Qual é o planeta mais longe do Sol?", "neptuno"],
  ["Que planeta roda deitado?", "urano"], ["Que planeta tem os anéis mais famosos?", "saturno"], ["Onde vivemos?", "terra"],
  ["Qual é o planeta mais pequeno?", "mercurio"], ["Que planeta tem a Grande Mancha Vermelha?", "jupiter"],
  ["Que planeta tem a lua Titã?", "saturno"], ["Que planeta tem as luas Fobos e Deimos?", "marte"],
  ["Qual é o planeta com mais luas conhecidas?", "saturno"], ["Que planeta tem um dia mais longo do que o ano?", "venus"],
  ["Qual foi o primeiro planeta descoberto com telescópio?", "urano"], ["Que planeta tem a lua Tritão?", "neptuno"],
];

// Quadros famosos (imagens do domínio público, da Wikimedia Commons: ver img/quadros/CREDITOS.md).
// [id da imagem, título, pintor, data]
const QUADROS = [
  ["mona-lisa", "Mona Lisa", "Leonardo da Vinci", "c. 1503–1519"], ["ultima-ceia", "A Última Ceia", "Leonardo da Vinci", "1495–1498"],
  ["noite-estrelada", "A Noite Estrelada", "Vincent van Gogh", "1889"], ["girassois", "Os Girassóis", "Vincent van Gogh", "1888"],
  ["comedores-batata", "Os Comedores de Batata", "Vincent van Gogh", "1885"], ["o-grito", "O Grito", "Edvard Munch", "1893"],
  ["nascimento-venus", "O Nascimento de Vénus", "Sandro Botticelli", "c. 1485"], ["brinco-perola", "A Rapariga com Brinco de Pérola", "Johannes Vermeer", "c. 1665"],
  ["ronda-noite", "A Ronda da Noite", "Rembrandt", "1642"], ["impressao", "Impressão, Nascer do Sol", "Claude Monet", "1872"],
  ["ninfeias", "Ninfeias", "Claude Monet", "1906"], ["o-beijo", "O Beijo", "Gustav Klimt", "1907–1908"],
  ["meninas", "As Meninas", "Diego Velázquez", "1656"], ["escola-atenas", "A Escola de Atenas", "Rafael", "1509–1511"],
  ["jardim-delicias", "O Jardim das Delícias Terrenas", "Hieronymus Bosch", "c. 1500"], ["liberdade", "A Liberdade Guiando o Povo", "Eugène Delacroix", "1830"],
  ["almoco-relva", "Almoço na Relva", "Édouard Manet", "1863"], ["tres-maio", "O 3 de Maio de 1808", "Francisco de Goya", "1814"],
  ["jangada-medusa", "A Jangada da Medusa", "Théodore Géricault", "1818–1819"], ["grande-jatte", "Um Domingo à Tarde na Ilha de Grande Jatte", "Georges Seurat", "1884–1886"],
  ["viajante-nevoa", "O Viajante sobre o Mar de Névoa", "Caspar David Friedrich", "c. 1818"], ["grande-onda", "A Grande Onda de Kanagawa", "Katsushika Hokusai", "c. 1831"],
  ["criacao-adao", "A Criação de Adão", "Miguel Ângelo", "c. 1512"], ["juramento-horacios", "O Juramento dos Horácios", "Jacques-Louis David", "1784"],
];
