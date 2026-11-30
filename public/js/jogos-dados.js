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
