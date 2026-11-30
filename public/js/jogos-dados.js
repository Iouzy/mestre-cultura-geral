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
//  Corpo humano (vista de frente, 200 × 460). Desenho esquemático a traço.
//  Cada parte: [id, nome com artigo, formas SVG, função ou facto].
// =====================================================================
const CORPO_CONTORNO = `<ellipse cx="100" cy="40" rx="25" ry="31"/>
  <path d="M88 70C88 80 86 86 78 90L58 96C47 100 42 108 41 120L37 196C36 212 34 228 31 244L27 258C25 266 29 272 34 268L39 258L46 212C48 198 50 178 52 158L56 128C58 165 60 196 58 222C57 236 57 248 59 262L64 338C66 368 66 392 64 410L60 428C70 433 80 433 85 428L86 410C88 380 92 340 96 296L100 288L104 296C108 340 112 380 114 410L115 428C120 433 130 433 140 428L136 410C134 392 134 368 136 338L141 262C143 248 143 236 142 222C140 196 142 165 144 128L148 158C150 178 152 198 154 212L161 258L166 268C171 272 175 266 173 258L169 244C166 228 164 212 163 196L159 120C158 108 153 100 142 96L122 90C114 86 112 80 112 70"/>`;

const ORGAOS = [
  ["cerebro", "o cérebro", `<path d="M80 36C80 20 92 14 102 14C114 14 122 22 121 34C121 42 116 46 108 46L92 46C85 46 80 42 80 36Z"/><path class="deco" d="M88 24C92 28 96 22 100 26C104 30 108 22 112 28M86 34C92 36 96 30 102 34C106 38 112 32 116 36"/>`, "Centro do pensamento, da memória, da linguagem e dos sentidos."],
  ["cerebelo", "o cerebelo", `<ellipse cx="108" cy="52" rx="9" ry="5"/>`, "Coordena o equilíbrio e o movimento. Fica na parte de trás, por baixo do cérebro."],
  ["tiroide", "a tiroide", `<path d="M94 80C92 76 96 74 98 78L102 78C104 74 108 76 106 80C106 85 102 86 100 84C98 86 94 85 94 80Z"/>`, "Regula o metabolismo através de hormonas."],
  ["traqueia", "a traqueia", `<rect x="97.5" y="86" width="5" height="20" rx="2"/>`, "Leva o ar da garganta até aos pulmões."],
  ["pulmoes", "os pulmões", `<path d="M94 104C80 102 70 112 68 130C66 148 67 164 71 176C80 178 90 175 95 170Z"/><path d="M106 104C120 102 130 112 132 130C134 148 133 164 129 176C122 178 114 176 111 172L112 160C110 150 108 140 106 132Z"/>`, "Fazem as trocas gasosas: o oxigénio entra no sangue e o dióxido de carbono sai."],
  ["coracao", "o coração", `<path d="M104 132C101 126 110 122 114 128C120 124 128 130 124 140C121 148 114 155 108 162C102 156 98 150 98 144C97 138 100 133 104 132Z"/>`, "Bombeia o sangue pelo corpo; bate cerca de 100 000 vezes por dia."],
  ["figado", "o fígado", `<path d="M68 180C84 174 110 176 120 182C116 194 104 200 88 204C76 205 69 196 68 180Z"/>`, "O maior órgão interno: trata do metabolismo, desintoxica e produz a bílis."],
  ["vesicula", "a vesícula biliar", `<ellipse cx="92" cy="205" rx="4" ry="5"/>`, "Guarda a bílis que o fígado produz."],
  ["estomago", "o estômago", `<path d="M116 186C128 180 138 188 136 202C134 214 122 218 112 212C118 206 120 198 116 192Z"/>`, "Digere os alimentos com ácido e enzimas."],
  ["baco", "o baço", `<ellipse cx="140" cy="196" rx="4.5" ry="9"/>`, "Filtra o sangue e ajuda a imunidade."],
  ["pancreas", "o pâncreas", `<path d="M86 214C100 210 118 210 130 214C120 220 100 222 86 219Z"/>`, "Produz insulina e enzimas digestivas."],
  ["rins", "os rins", `<ellipse cx="77" cy="222" rx="6" ry="10"/><ellipse cx="123" cy="222" rx="6" ry="10"/>`, "Filtram o sangue e produzem a urina."],
  ["grosso", "o intestino grosso", `<path d="M70 230L130 230Q134 230 134 234L134 266L126 266L126 238L74 238L74 266L66 266L66 234Q66 230 70 230Z"/>`, "Absorve a água e forma as fezes."],
  ["delgado", "o intestino delgado", `<path d="M78 240L122 240L122 262C110 268 90 268 78 262Z"/><path class="deco" d="M82 246C90 242 96 252 104 246C112 240 116 250 120 248M82 256C90 252 96 262 104 256C110 252 114 258 118 256"/>`, "Absorve os nutrientes dos alimentos; mede cerca de 6 metros."],
  ["bexiga", "a bexiga", `<path d="M92 274C92 268 108 268 108 274C108 281 104 285 100 285C96 285 92 281 92 274Z"/>`, "Guarda a urina até ser expulsa."],
];

// Ossos: os traços finos têm uma área de toque maior (classe "toque").
const linhaOsso = (d, w = 3) => `<path class="osso-linha" d="${d}" style="stroke-width:${w}"/><path class="toque" d="${d}"/>`;
const OSSOS = [
  ["cranio", "o crânio", `<path d="M78 38C76 18 90 10 100 10C112 10 124 18 122 38C122 48 118 54 114 58L86 58C82 54 78 48 78 38Z"/><circle class="deco" cx="91" cy="38" r="5"/><circle class="deco" cx="109" cy="38" r="5"/>`, "Protege o cérebro; é formado por vários ossos soldados entre si."],
  ["mandibula", "a mandíbula", `<path d="M86 58C86 66 92 72 100 72C108 72 114 66 114 58L110 60C108 66 104 68 100 68C96 68 92 66 90 60Z"/>`, "O maxilar inferior: o único osso do crânio que se mexe."],
  ["clavicula", "as clavículas", linhaOsso("M97 92C88 90 74 92 60 96") + linhaOsso("M103 92C112 90 126 92 140 96"), "Ligam o esterno aos ombros."],
  ["omoplata", "as omoplatas", `<path d="M62 100L80 104L70 132Z"/><path d="M138 100L120 104L130 132Z"/>`, "Ossos triangulares nas costas, junto aos ombros (vistos por transparência)."],
  ["esterno", "o esterno", `<path d="M96 100L104 100L103 150L100 156L97 150Z"/>`, "O osso plano no centro do peito, onde se prendem as costelas."],
  ["costelas", "as costelas", Array.from({ length: 6 }, (_, i) => linhaOsso(`M96 ${108 + i * 8}C84 ${104 + i * 8} 72 ${110 + i * 8} 70 ${124 + i * 8}`, 1.8) + linhaOsso(`M104 ${108 + i * 8}C116 ${104 + i * 8} 128 ${110 + i * 8} 130 ${124 + i * 8}`, 1.8)).join(""), "12 pares que protegem o coração e os pulmões."],
  ["coluna", "a coluna vertebral", Array.from({ length: 21 }, (_, i) => `<rect x="96" y="${74 + i * 8.4}" width="8" height="6" rx="1.5"/>`).join(""), "33 vértebras que sustentam o corpo e protegem a medula espinal."],
  ["coccix", "o cóccix", `<path d="M96.5 270L103.5 270L100 280Z"/>`, "O final da coluna vertebral."],
  ["umero", "o úmero", linhaOsso("M58 102L47 170", 4) + linhaOsso("M142 102L153 170", 4), "O osso do braço, entre o ombro e o cotovelo."],
  ["radio", "o rádio", linhaOsso("M44 176L35 240") + linhaOsso("M156 176L165 240"), "Um dos ossos do antebraço, do lado do polegar."],
  ["cubito", "o cúbito", linhaOsso("M50 176L43 240") + linhaOsso("M150 176L157 240"), "O outro osso do antebraço, do lado do dedo mindinho (também se chama ulna)."],
  ["pelvis", "a bacia", `<path d="M72 246C80 240 92 246 100 250C108 246 120 240 128 246C134 258 128 272 118 276C112 278 104 272 100 268C96 272 88 278 82 276C72 272 66 258 72 246Z"/>`, "Também se chama pélvis: liga a coluna às pernas e protege os órgãos do baixo-ventre."],
  ["femur", "o fémur", linhaOsso("M82 280L77 360", 5) + linhaOsso("M118 280L123 360", 5), "O osso mais longo e mais forte do corpo, na coxa."],
  ["rotula", "a rótula", `<circle cx="77" cy="366" r="4.5"/><circle cx="123" cy="366" r="4.5"/>`, "Também se chama patela: protege a frente do joelho."],
  ["tibia", "a tíbia", linhaOsso("M76 373L73 424", 4) + linhaOsso("M124 373L127 424", 4), "O osso da canela, à frente da perna."],
  ["peronio", "o perónio", linhaOsso("M84 375L81 422", 2) + linhaOsso("M116 375L119 422", 2), "O osso fino ao lado da tíbia (também se chama fíbula)."],
  ["calcaneo", "o calcâneo", `<ellipse cx="72" cy="430" rx="6" ry="3.5"/><ellipse cx="128" cy="430" rx="6" ry="3.5"/>`, "O osso do calcanhar."],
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
