// =====================================================================
//  Bandeiras: imagens SVG de flag-icons (licença MIT, ver img/bandeiras/LICENSE).
//  Mapa nome do país (como está nas tabelas) → código ISO 3166-1.
//  Também cria o tema "Bandeiras do mundo": "De que país é esta bandeira?"
//  Carregado depois de portugues.js e antes de app.js.
// =====================================================================

const CODIGO_PAIS = {
  "Portugal": "pt", "Espanha": "es", "França": "fr", "Alemanha": "de", "Itália": "it", "Reino Unido": "gb", "Irlanda": "ie",
  "Países Baixos": "nl", "Bélgica": "be", "Luxemburgo": "lu", "Suíça": "ch", "Áustria": "at", "Polónia": "pl", "Chéquia": "cz",
  "Eslováquia": "sk", "Hungria": "hu", "Roménia": "ro", "Bulgária": "bg", "Grécia": "gr", "Croácia": "hr", "Sérvia": "rs",
  "Eslovénia": "si", "Bósnia e Herzegovina": "ba", "Albânia": "al", "Macedónia do Norte": "mk", "Montenegro": "me",
  "Dinamarca": "dk", "Suécia": "se", "Noruega": "no", "Finlândia": "fi", "Islândia": "is", "Estónia": "ee", "Letónia": "lv",
  "Lituânia": "lt", "Ucrânia": "ua", "Bielorrússia": "by", "Moldávia": "md", "Rússia": "ru", "Turquia": "tr", "Chipre": "cy",
  "Malta": "mt", "Geórgia": "ge", "Arménia": "am", "Azerbaijão": "az", "Cazaquistão": "kz", "Estados Unidos": "us",
  "Canadá": "ca", "México": "mx", "Cuba": "cu", "Jamaica": "jm", "Guatemala": "gt", "Costa Rica": "cr", "Panamá": "pa",
  "Nicarágua": "ni", "Honduras": "hn", "El Salvador": "sv", "República Dominicana": "do", "Haiti": "ht", "Brasil": "br",
  "Argentina": "ar", "Chile": "cl", "Peru": "pe", "Colômbia": "co", "Venezuela": "ve", "Equador": "ec", "Bolívia": "bo",
  "Paraguai": "py", "Uruguai": "uy", "Guiana": "gy", "Suriname": "sr", "China": "cn", "Japão": "jp", "Coreia do Sul": "kr",
  "Coreia do Norte": "kp", "Mongólia": "mn", "Índia": "in", "Paquistão": "pk", "Bangladesh": "bd", "Nepal": "np",
  "Sri Lanka": "lk", "Afeganistão": "af", "Irão": "ir", "Iraque": "iq", "Síria": "sy", "Líbano": "lb", "Israel": "il",
  "Jordânia": "jo", "Arábia Saudita": "sa", "Emirados Árabes Unidos": "ae", "Catar": "qa", "Kuwait": "kw", "Omã": "om",
  "Iémen": "ye", "Tailândia": "th", "Vietname": "vn", "Camboja": "kh", "Laos": "la", "Myanmar": "mm", "Malásia": "my",
  "Singapura": "sg", "Indonésia": "id", "Filipinas": "ph", "Timor-Leste": "tl", "Austrália": "au", "Nova Zelândia": "nz",
  "Egito": "eg", "Marrocos": "ma", "Argélia": "dz", "Tunísia": "tn", "Líbia": "ly", "Sudão": "sd", "Etiópia": "et",
  "Quénia": "ke", "Tanzânia": "tz", "Uganda": "ug", "Ruanda": "rw", "Nigéria": "ng", "Gana": "gh", "Senegal": "sn",
  "Costa do Marfim": "ci", "Mali": "ml", "Camarões": "cm", "República Democrática do Congo": "cd", "Angola": "ao",
  "Moçambique": "mz", "Cabo Verde": "cv", "Guiné-Bissau": "gw", "São Tomé e Príncipe": "st", "Guiné Equatorial": "gq",
  "África do Sul": "za", "Zimbabué": "zw", "Zâmbia": "zm", "Namíbia": "na", "Botsuana": "bw", "Madagáscar": "mg",
  "Andorra": "ad", "Mónaco": "mc", "San Marino": "sm", "Liechtenstein": "li", "Kosovo": "xk", "Belize": "bz",
  "Bahamas": "bs", "Trindade e Tobago": "tt", "Barbados": "bb", "Usbequistão": "uz", "Turquemenistão": "tm",
  "Tajiquistão": "tj", "Quirguistão": "kg", "Butão": "bt", "Maldivas": "mv", "Brunei": "bn", "Bahrein": "bh",
  "Papua-Nova Guiné": "pg", "Fiji": "fj", "Samoa": "ws", "Tonga": "to", "Eritreia": "er", "Somália": "so",
  "Sudão do Sul": "ss", "Chade": "td", "Níger": "ne", "Burkina Faso": "bf", "Mauritânia": "mr", "Gâmbia": "gm",
  "Guiné": "gn", "Serra Leoa": "sl", "Libéria": "lr", "Togo": "tg", "Benim": "bj", "Gabão": "ga", "República do Congo": "cg",
  "República Centro-Africana": "cf", "Malawi": "mw", "Lesoto": "ls", "Maurícia": "mu", "Seicheles": "sc", "Comores": "km",
  "Djibuti": "dj", "Inglaterra": "gb-eng", "Escócia": "gb-sct", "País de Gales": "gb-wls", "Porto Rico": "pr", "Vaticano": "va",
};

// Caminho da imagem de um país, ou null se não houver bandeira (ex.: "Jugoslávia").
const bandeiraDe = nome => {
  const sem = String(nome || "").replace(/^(o|a|os|as) /, "");
  const c = CODIGO_PAIS[sem];
  return c ? `img/bandeiras/${c}.svg` : null;
};

// Tema novo: a bandeira de cada país das capitais. O texto do id inclui o país
// (todas as perguntas têm o mesmo texto visível).
(() => {
  const paises = TABELAS.find(t => t.id === "capitais").itens.map(i => i[0]).filter(p => CODIGO_PAIS[p]);
  const extra = {
    "Japão": "O círculo vermelho representa o Sol: o Japão é a 'terra do sol nascente'.",
    "Canadá": "A folha de ácer só passou a estar na bandeira em 1965.",
    "Nepal": "É a única bandeira nacional que não é retangular.",
    "Portugal": "A esfera armilar lembra os Descobrimentos; adotada em 1911.",
    "Brasil": "O céu estrelado mostra o Rio de Janeiro na manhã de 15 de novembro de 1889.",
    "Dinamarca": "A Dannebrog é considerada a bandeira nacional mais antiga ainda em uso.",
    "Suíça": "É quadrada, tal como a do Vaticano.",
    "Moçambique": "É a única bandeira com uma arma moderna: uma espingarda AK-47.",
    "Chipre": "Mostra o mapa da própria ilha, tal como a do Kosovo.",
    "Estados Unidos": "Tem 50 estrelas, uma por estado, e 13 riscas, pelas colónias originais.",
    "Líbano": "Tem um cedro, a árvore símbolo do país.",
    "Butão": "Tem um dragão do trovão, o Druk, que dá nome ao país na língua local.",
  };
  TABELAS.push({
    id: "bandeiras", cat: "geografia", titulo: "Bandeiras do mundo",
    q: () => "De que país é esta bandeira?",
    qId: a => `bandeira|${a}`,
    itens: paises.map(p => [p, p, extra[p] || ""]),
    opcoesFixas: paises,
  });
  FACTOS.bandeiras = a => `Esta é a bandeira ${prep("de", a)}.`;
})();
