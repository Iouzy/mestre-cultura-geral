// =====================================================================
//  Mapa do mundo: os 197 países que contam (193 da ONU + Vaticano,
//  Palestina, Kosovo e Taiwan), o continente de cada um e os nomes aceites.
//  código ISO → [nome, continente, outros nomes aceites...]
//  As respostas comparam-se sem acentos, maiúsculas, espaços nem hífenes.
// =====================================================================
const CONTINENTES_MAPA = {
  europa: "Europa", asia: "Ásia", africa: "África",
  "america-norte": "América do Norte e Central", "america-sul": "América do Sul", oceania: "Oceânia",
};

const PAISES_MAPA = {
  // Europa
  pt: ["Portugal", "europa"], es: ["Espanha", "europa"], fr: ["França", "europa"], ad: ["Andorra", "europa"],
  mc: ["Mónaco", "europa"], it: ["Itália", "europa"], sm: ["San Marino", "europa", "São Marinho"], va: ["Vaticano", "europa", "Santa Sé", "Cidade do Vaticano"],
  mt: ["Malta", "europa"], ch: ["Suíça", "europa"], li: ["Liechtenstein", "europa", "Listenstaine"], at: ["Áustria", "europa"],
  de: ["Alemanha", "europa"], be: ["Bélgica", "europa"], nl: ["Países Baixos", "europa", "Holanda"], lu: ["Luxemburgo", "europa"],
  gb: ["Reino Unido", "europa", "Grã-Bretanha", "UK"], ie: ["Irlanda", "europa"], is: ["Islândia", "europa"],
  dk: ["Dinamarca", "europa"], no: ["Noruega", "europa"], se: ["Suécia", "europa"], fi: ["Finlândia", "europa"],
  ee: ["Estónia", "europa"], lv: ["Letónia", "europa"], lt: ["Lituânia", "europa"], pl: ["Polónia", "europa"],
  cz: ["Chéquia", "europa", "República Checa", "República Tcheca", "Tchéquia"], sk: ["Eslováquia", "europa"], hu: ["Hungria", "europa"],
  si: ["Eslovénia", "europa"], hr: ["Croácia", "europa"], ba: ["Bósnia e Herzegovina", "europa", "Bósnia", "Bósnia-Herzegovina"],
  rs: ["Sérvia", "europa"], me: ["Montenegro", "europa"], xk: ["Kosovo", "europa"], al: ["Albânia", "europa"],
  mk: ["Macedónia do Norte", "europa", "Macedónia"], gr: ["Grécia", "europa"], bg: ["Bulgária", "europa"], ro: ["Roménia", "europa"],
  md: ["Moldávia", "europa", "Moldova"], ua: ["Ucrânia", "europa"], by: ["Bielorrússia", "europa", "Belarus", "Bielorússia"],
  ru: ["Rússia", "europa"], cy: ["Chipre", "europa"],
  // Ásia
  tr: ["Turquia", "asia"], ge: ["Geórgia", "asia"], am: ["Arménia", "asia"], az: ["Azerbaijão", "asia"],
  kz: ["Cazaquistão", "asia"], uz: ["Usbequistão", "asia", "Uzbequistão"], tm: ["Turquemenistão", "asia", "Turcomenistão"],
  kg: ["Quirguistão", "asia", "Quirguízia"], tj: ["Tajiquistão", "asia", "Tadjiquistão"], af: ["Afeganistão", "asia"],
  pk: ["Paquistão", "asia"], in: ["Índia", "asia"], np: ["Nepal", "asia"], bt: ["Butão", "asia"], bd: ["Bangladesh", "asia", "Bangladexe"],
  lk: ["Sri Lanka", "asia", "Ceilão"], mv: ["Maldivas", "asia"], cn: ["China", "asia"], mn: ["Mongólia", "asia"],
  kp: ["Coreia do Norte", "asia"], kr: ["Coreia do Sul", "asia"], jp: ["Japão", "asia"], tw: ["Taiwan", "asia", "Formosa"],
  mm: ["Myanmar", "asia", "Birmânia"], th: ["Tailândia", "asia"], la: ["Laos", "asia"], kh: ["Camboja", "asia"],
  vn: ["Vietname", "asia", "Vietnã", "Vietnam"], my: ["Malásia", "asia"], sg: ["Singapura", "asia", "Cingapura"],
  bn: ["Brunei", "asia"], id: ["Indonésia", "asia"], ph: ["Filipinas", "asia"], tl: ["Timor-Leste", "asia", "Timor"],
  ir: ["Irão", "asia", "Irã", "Iran"], iq: ["Iraque", "asia"], sy: ["Síria", "asia"], lb: ["Líbano", "asia"],
  il: ["Israel", "asia"], ps: ["Palestina", "asia"], jo: ["Jordânia", "asia"], sa: ["Arábia Saudita", "asia"],
  ye: ["Iémen", "asia", "Iêmen", "Yemen"], om: ["Omã", "asia", "Oman"], ae: ["Emirados Árabes Unidos", "asia", "Emirados", "EAU"],
  qa: ["Catar", "asia", "Qatar"], bh: ["Barém", "asia", "Bahrein", "Bahrain", "Barein"], kw: ["Kuwait", "asia", "Koweit"],
  // África
  ma: ["Marrocos", "africa"], dz: ["Argélia", "africa"], tn: ["Tunísia", "africa"], ly: ["Líbia", "africa"], eg: ["Egito", "africa", "Egipto"],
  sd: ["Sudão", "africa"], ss: ["Sudão do Sul", "africa"], er: ["Eritreia", "africa"], dj: ["Djibuti", "africa", "Jibuti"],
  et: ["Etiópia", "africa"], so: ["Somália", "africa"], ke: ["Quénia", "africa", "Kenya"], ug: ["Uganda", "africa"],
  rw: ["Ruanda", "africa"], bi: ["Burundi", "africa"], tz: ["Tanzânia", "africa"], mr: ["Mauritânia", "africa"],
  ml: ["Mali", "africa"], ne: ["Níger", "africa"], td: ["Chade", "africa"], sn: ["Senegal", "africa"], gm: ["Gâmbia", "africa"],
  gw: ["Guiné-Bissau", "africa"], gn: ["Guiné", "africa", "Guiné-Conacri"], sl: ["Serra Leoa", "africa"], lr: ["Libéria", "africa"],
  ci: ["Costa do Marfim", "africa"], bf: ["Burkina Faso", "africa"], gh: ["Gana", "africa"], tg: ["Togo", "africa"],
  bj: ["Benim", "africa", "Benin"], ng: ["Nigéria", "africa"], cm: ["Camarões", "africa"], cf: ["República Centro-Africana", "africa", "Centro-Africana"],
  gq: ["Guiné Equatorial", "africa"], ga: ["Gabão", "africa"], cg: ["República do Congo", "africa", "Congo", "Congo-Brazzaville"],
  cd: ["República Democrática do Congo", "africa", "RD Congo", "RDC", "Congo-Kinshasa"], ao: ["Angola", "africa"],
  zm: ["Zâmbia", "africa"], mw: ["Malawi", "africa", "Malaui"], mz: ["Moçambique", "africa"], zw: ["Zimbabué", "africa", "Zimbábue", "Zimbabwe"],
  na: ["Namíbia", "africa"], bw: ["Botsuana", "africa", "Botswana"], za: ["África do Sul", "africa"], ls: ["Lesoto", "africa"],
  sz: ["Essuatíni", "africa", "Suazilândia", "Eswatini"], mg: ["Madagáscar", "africa", "Madagascar"], km: ["Comores", "africa"],
  mu: ["Maurícia", "africa", "Maurício", "Ilhas Maurícias"], sc: ["Seicheles", "africa", "Seychelles"], cv: ["Cabo Verde", "africa"],
  st: ["São Tomé e Príncipe", "africa", "São Tomé"],
  // América do Norte e Central
  ca: ["Canadá", "america-norte"], us: ["Estados Unidos", "america-norte", "EUA", "Estados Unidos da América", "USA"],
  mx: ["México", "america-norte"], gt: ["Guatemala", "america-norte"], bz: ["Belize", "america-norte"], sv: ["El Salvador", "america-norte", "Salvador"],
  hn: ["Honduras", "america-norte"], ni: ["Nicarágua", "america-norte"], cr: ["Costa Rica", "america-norte"], pa: ["Panamá", "america-norte"],
  cu: ["Cuba", "america-norte"], jm: ["Jamaica", "america-norte"], ht: ["Haiti", "america-norte"], do: ["República Dominicana", "america-norte"],
  bs: ["Baamas", "america-norte", "Bahamas"], tt: ["Trindade e Tobago", "america-norte", "Trinidad e Tobago"], bb: ["Barbados", "america-norte"],
  ag: ["Antígua e Barbuda", "america-norte"], dm: ["Dominica", "america-norte"], lc: ["Santa Lúcia", "america-norte"],
  vc: ["São Vicente e Granadinas", "america-norte", "São Vicente e as Granadinas"], gd: ["Granada", "america-norte"],
  kn: ["São Cristóvão e Neves", "america-norte", "São Cristóvão e Névis"],
  // América do Sul
  br: ["Brasil", "america-sul"], ar: ["Argentina", "america-sul"], cl: ["Chile", "america-sul"], uy: ["Uruguai", "america-sul"],
  py: ["Paraguai", "america-sul"], bo: ["Bolívia", "america-sul"], pe: ["Peru", "america-sul"], ec: ["Equador", "america-sul"],
  co: ["Colômbia", "america-sul"], ve: ["Venezuela", "america-sul"], gy: ["Guiana", "america-sul"], sr: ["Suriname", "america-sul", "Surinami"],
  // Oceânia
  au: ["Austrália", "oceania"], nz: ["Nova Zelândia", "oceania"], pg: ["Papua-Nova Guiné", "oceania", "Papua Nova Guiné"],
  fj: ["Fiji", "oceania", "Fiji"], sb: ["Ilhas Salomão", "oceania", "Salomão"], vu: ["Vanuatu", "oceania"], ws: ["Samoa", "oceania"],
  to: ["Tonga", "oceania"], ki: ["Quiribáti", "oceania", "Kiribati", "Quiribati"], tv: ["Tuvalu", "oceania"], nr: ["Nauru", "oceania"],
  mh: ["Ilhas Marshall", "oceania", "Marshall"], fm: ["Micronésia", "oceania", "Estados Federados da Micronésia"], pw: ["Palau", "oceania"],
};
