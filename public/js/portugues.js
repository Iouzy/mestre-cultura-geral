// =====================================================================
//  Português correto nas perguntas e factos gerados a partir das tabelas.
//  Carregado depois de factos.js e antes de app.js.
//
//  Importante: o id de cada pergunta é calculado a partir do texto ANTIGO
//  (t.qId / t.invId), para não perder o progresso de ninguém nem estragar
//  desafios já criados. Aqui só muda o texto que se vê.
// =====================================================================

// Artigo definido de cada nome (países, cidades, regiões, coisas). Sem entrada = sem artigo.
const ARTIGO = {};
const comArtigo = (art, nomes) => nomes.split("|").forEach(n => { ARTIGO[n.trim()] = art; });

// Países e regiões
comArtigo("o", "Afeganistão|Azerbaijão|Bahrein|Bangladesh|Belize|Benim|Botsuana|Brasil|Brunei|Burkina Faso|Butão|Cairo|Camboja|Canadá|Catar|Cazaquistão|Chade|Chile|Djibuti|Egito|Equador|Funchal|Gabão|Gana|Haiti|Havai|Iémen|Irão|Iraque|Japão|Kosovo|Kuwait|Laos|Lesoto|Líbano|Liechtenstein|Luxemburgo|Malawi|Mali|México|Minho|Mónaco|Montenegro|Myanmar|Nepal|Níger|Panamá|Paquistão|Paraguai|Peru|Porto|Quénia|Quirguistão|Reino Unido|Rio de Janeiro|Ruanda|Senegal|Sri Lanka|Sudão|Sudão do Sul|Suriname|Tajiquistão|Togo|Turquemenistão|Uganda|Uruguai|Usbequistão|Vietname|Zimbabué|Alentejo|Algarve|Ártico|País de Gales|Uluru|Kremlin");
comArtigo("a", "África do Sul|Albânia|Alemanha|Alemanha Ocidental|Arábia Saudita|Argélia|Argentina|Arménia|Austrália|Áustria|Bélgica|Bielorrússia|Bolívia|Bósnia e Herzegovina|Bulgária|Chéquia|China|Colômbia|Coreia|Coreia do Norte|Coreia do Sul|Costa do Marfim|Costa Rica|Croácia|Dinamarca|Eritreia|Escócia|Eslováquia|Eslovénia|Espanha|Estónia|Etiópia|Finlândia|França|Gâmbia|Geórgia|Grécia|Guatemala|Guiana|Guiné|Guiné Equatorial|Guiné-Bissau|Holanda|Hungria|Índia|Indonésia|Inglaterra|Irlanda|Islândia|Itália|Jamaica|Jordânia|Jugoslávia|Letónia|Libéria|Líbia|Lituânia|Macedónia do Norte|Malásia|Mauritânia|Maurícia|Moldávia|Mongólia|Namíbia|Nicarágua|Nigéria|Noruega|Nova Zelândia|Papua-Nova Guiné|Polónia|República Centro-Africana|República Democrática do Congo|República do Congo|República Dominicana|Roménia|Rússia|Sérvia|Serra Leoa|Síria|Somália|Suécia|Suíça|Tailândia|Tanzânia|Tunísia|Turquia|Ucrânia|União Soviética|Venezuela|Zâmbia|Cidade do México|Cidade da Guatemala|Cidade do Panamá|Cidade do Kuwait|Haia|Ásia|Europa|Oceânia|Antártida|América do Sul|América do Norte|Madeira|Bairrada|Serra da Estrela|Batalha|Polinésia");
comArtigo("os", "Estados Unidos|Países Baixos|Emirados Árabes Unidos|Camarões|Açores");
comArtigo("as", "Filipinas|Bahamas|Maldivas|Seicheles|Comores|Honduras|Caldas da Rainha");

// Nomes comuns (em minúsculas, como aparecem nas frases)
comArtigo("o", "hidrogénio|hélio|carbono|azoto (nitrogénio)|oxigénio|sódio|potássio|ferro|ouro|cobre|chumbo|mercúrio|estanho|cálcio|magnésio|fósforo|enxofre|cloro|flúor|zinco|urânio|silício|alumínio|néon|árgon|iodo|tungsténio|antimónio");
comArtigo("a", "prata|platina");
comArtigo("o", "cavalo|porco|cão|gato|leão|sapo|burro|pato|urso|coelho|lobo|elefante|pombo|corvo|grilo|canguru|coala|lémure|panda-gigante|lama|tigre|urso-polar|pinguim-imperador|orangotango|gorila|kiwi|dragão-de-komodo|hipopótamo|guaxinim|lince-ibérico|ornitorrinco|bisonte-americano|iaque|tucano|morcego|pinguim|crocodilo|tubarão|cavalo-marinho|escorpião|caranguejo|polvo|caracol|golfinho|axolote|camarão|ácaro|emu|tritão|mexilhão|percebe");
comArtigo("a", "vaca|ovelha|cabra|galinha|borboleta|cobra|rã|abelha|chita|preguiça|alpaca|morsa|girafa|baleia|avestruz|tartaruga|salamandra|carraça|lagosta|lula|formiga|libélula|enguia|ostra|joaninha|foca|iguana|raia");
comArtigo("o", "fémur|úmero|rádio|esterno|calcâneo|cóccix|estribo");
comArtigo("a", "tíbia|rótula (patela)|clavícula|omoplata (escápula)|mandíbula");
comArtigo("o", "coração|fígado|pâncreas|baço|intestino delgado|intestino grosso|cerebelo|hipotálamo|sistema nervoso|sangue|aparelho digestivo|cancro|aparelho urinário|aparelho reprodutor feminino|cristalino do olho|nervo ótico|estômago|apêndice|ouvido|músculo do coração|glaucoma|cortisol|estrogénio|ombro|peito|abdómen|maxilar|escuro|número 13|basquetebol|ténis|atletismo|golfe|boxe|motociclismo|hóquei no gelo|futebol americano|xadrez|judo|ciclismo|surf|basebol|rugby|críquete|bowling|futebol moderno|voleibol|karaté|taekwondo|sumo|jogo do pau|muay thai|sal de cozinha (cloreto de sódio)|dióxido de carbono|amoníaco|metano|ácido sulfúrico|ácido clorídrico|ozono|monóxido de carbono|bicarbonato de sódio|carbonato de cálcio (calcário)|etanol (álcool)|ácido nítrico|gás hilariante (óxido nitroso)|eufemismo|pleonasmo|oxímoro|ministério");
comArtigo("os", "pulmões|rins|olhos|idosos|ossos|seios nasais|brônquios|testículos|ovários|isquiotibiais|gémeos (gastrocnémio)|lados das costas");
comArtigo("a", "vesícula biliar|tiroide|pele|bexiga|laringe|conjuntiva do olho|hipófise|glândula pineal|frente do braço|parte de trás do braço|frente da coxa|parte de trás da coxa|barriga da perna|parte superior das costas e pescoço|lateral do pescoço|natação|fórmula 1|ginástica|esgrima|capoeira|morte|água|glicose|água oxigenada|soda cáustica|sacarose (açúcar de mesa)|metáfora|comparação|hipérbole|ironia|onomatopeia|aliteração|personificação|antítese|anáfora");
comArtigo("as", "crianças|doenças mentais|doenças reumáticas e autoimunes|meninges (membranas do cérebro)|articulações|amígdalas|gengivas|nádegas|glândulas suprarrenais|paratiroides");
// Clubes, estádios, organizações, livros, heróis
comArtigo("a", "ONU|NATO|OMS|UNESCO|CPLP|OPEP|FIFA|UEFA|Comissão Europeia|Agência Europeia da Segurança Marítima|Mulher-Maravilha|Viúva Negra|Bíblia|Torá");
comArtigo("o", "Estádio da Luz|Estádio do Dragão|Estádio José Alvalade|Santiago Bernabéu|Camp Nou|Old Trafford|Allianz Arena|Signal Iduna Park|Parc des Princes|Emirates Stadium|Estádio Municipal de Braga|Metropolitano|FMI|BCE|Tribunal Internacional de Justiça|Comité Olímpico Internacional|Parlamento Europeu (sessões plenárias)|Banco Mundial|Batman|Super-Homem|Homem-Aranha|Homem de Ferro|Hulk|Capitão América|Pantera Negra|Flash|Wolverine|Lanterna Verde|Doutor Estranho|Aquaman|Demolidor|Deadpool|Alcorão|Guru Granth Sahib|Avesta|Tao Te Ching|Tipitaka (Cânone Pāli)|Kilimanjaro|Aconcágua|Denali|Maciço Vinson|Evereste|Elbrus|Irmãos Wright|Infante D. Henrique|futebol|andebol|polo aquático|futsal|hóquei em patins|rugby (XV)");
comArtigo("os", "Vedas");

const CONTRACAO = {
  de: { o: "do", a: "da", os: "dos", as: "das" },
  em: { o: "no", a: "na", os: "nos", as: "nas" },
  a: { o: "ao", a: "à", os: "aos", as: "às" },
  por: { o: "pelo", a: "pela", os: "pelos", as: "pelas" },
};
// Expressões compostas que não seguem a regra simples.
const EXPRESSOES = {
  "em|Zâmbia e Zimbabué": "na Zâmbia e no Zimbabué",
  "de|Guiné-Bissau e Cabo Verde": "da Guiné-Bissau e de Cabo Verde",
  "em|Havai / Polinésia": "no Havai e na Polinésia",
  "de|ouvidos, nariz e garganta": "dos ouvidos, do nariz e da garganta",
  "de|ossos e articulações": "dos ossos e das articulações",
  "de|hormonas e glândulas": "das hormonas e das glândulas",
  "em|Açores (São Miguel)": "nos Açores (São Miguel)",
  "de|Açores (São Miguel)": "dos Açores (São Miguel)",
  "em|entre o tórax e o abdómen": "entre o tórax e o abdómen",
};

// Artigo de um nome; ignora um parêntese no fim ("Europa (incluindo o Cáucaso)").
function artigoDe(x) {
  if (ARTIGO[x] !== undefined) return ARTIGO[x];
  const sem = x.replace(/\s*\([^)]*\)$/, "");
  return ARTIGO[sem] || "";
}
// prep("de", "Catar") → "do Catar"; prep("em", "a Mongólia") → "na Mongólia"; prep("de", "Portugal") → "de Portugal"
function prep(p, x) {
  if (EXPRESSOES[p + "|" + x]) return EXPRESSOES[p + "|" + x];
  const m = x.match(/^(o|a|os|as) (.+)$/);
  if (m) return `${CONTRACAO[p][m[1]]} ${m[2]}`;
  const art = artigoDe(x);
  return art ? `${CONTRACAO[p][art]} ${x}` : `${p} ${x}`;
}
// Com artigo: "Catar" → "o Catar"
const comArt = x => /^(o|a|os|as) /.test(x) ? x : (artigoDe(x) ? `${artigoDe(x)} ${x}` : x);
const ePlural = x => /^(os|as) /.test(comArt(x));
const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
// Minúscula só se não for sigla ("ISRS" fica igual)
const minuscula = s => /^[A-ZÀ-Ý]{2}|^Fórmula 1/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const ou = s => s.replace(/ \/ /g, " ou ");
// Doenças e hormonas: femininas, salvo indicação no dicionário (o glaucoma, o cortisol…)
const comArtF = x => artigoDe(x) ? comArt(x) : "a " + x;
// "a" + lista: "ao inconsciente coletivo e aos arquétipos"
const aCoord = x => prep("a", x).replace(/ e (o|a|os|as) /, (_, art) => ` e ${CONTRACAO.a[art]} `);
// Clubes: masculinos, menos a Juventus
const clube = x => (x === "Juventus" ? "a " : "o ") + x;
// Siglas: género da primeira palavra do nome por extenso
const comArtSigla = b => (/^(Organização|Comunidade|Polícia|Guarda|Agência)/.test(b) ? "a " : "o ") + minuscula(b);
const generoMoeda = b => /^(Libra|Rupia|Coroa|Lira|Naira|Hryvnia|Dobra)/.test(b) ? "a" : "o";
const semArtigo = x => x.replace(/^(o|a|os|as|um|uma) /, "");
const varios = s => / e /.test(s) && !/^(Bósnia|São Tomé|Trindade)/.test(s);

// Textos novos: q (pergunta), inv (pergunta ao contrário) e f (frase de facto).
const TEXTOS = {
  capitais: {
    q: a => `Qual é a capital ${prep("de", a)}?`,
    inv: b => `${maiuscula(comArt(b))} é a capital de que país?`,
    f: (a, b) => `A capital ${prep("de", a)} é ${comArt(b)}.`,
  },
  continentes: {
    q: a => `Em que continente ${ePlural(a) ? "ficam" : "fica"} ${a}?`,
    f: (a, b) => `${maiuscula(a)} ${ePlural(a) ? "ficam" : "fica"} ${prep("em", b)}.`,
  },
  montanhas: {
    q: a => `Qual é a montanha mais alta ${prep("de", a)}?`,
    inv: b => `${maiuscula(comArt(b))} é a montanha mais alta de que continente?`,
    f: (a, b) => `A montanha mais alta ${prep("de", a)} é ${comArt(b)}.`,
  },
  elementos: {
    q: a => `Qual é o símbolo químico ${prep("de", a.toLowerCase())}?`,
    inv: b => `O símbolo químico ${b} corresponde a que elemento?`,
    f: (a, b) => `O símbolo químico ${prep("de", a.toLowerCase())} é ${b}.`,
  },
  unidades: {
    f: (a, b) => `A unidade SI de ${a} é ${/^(Candela|Mole)$/.test(b) ? "a" : "o"} ${minuscula(b)}.`,
  },
  escritores: { f: (a, b) => `${b} escreveu "${a}".` },
  escritores2: { f: (a, b) => `${b} escreveu "${a}".` },
  pintores: { f: (a, b) => `${b} pintou "${a}".` },
  pintores2: { f: (a, b) => `${b} pintou "${a}".` },
  compositores: { f: (a, b) => `${b} compôs "${a}".` },
  filmes: { f: (a, b) => `${b} realizou "${a}".` },
  "obras-politicas": {
    inv: b => `Qual é a obra mais famosa de ${b}, entre estas?`,
    f: (a, b) => `${b} ${varios(b) ? "escreveram" : "escreveu"} "${a}".`,
  },
  invencoes: {
    q: a => `A quem se ${ePlural(a) ? "atribuem" : "atribui"} ${a}?`,
    f: (a, b) => `${maiuscula(a)} ${ePlural(a) ? "atribuem-se" : "atribui-se"} ${prep("a", b === "Irmãos Wright" ? "os irmãos Wright" : b)}.`,
  },
  "animais-nomes": {
    q: a => `Como se chama a cria ${prep("de", a)}?`,
    f: (a, b) => `A cria ${prep("de", a)} chama-se ${ou(minuscula(b))}.`,
  },
  "grupos-animais": {
    q: a => `Como se chama um grupo de ${a}?`,
    f: (a, b) => `Um grupo de ${a} chama-se ${minuscula(b)}.`,
  },
  ossos: {
    q: a => `Onde fica ${comArt(a)}?`,
    f: (a, b) => `${maiuscula(comArt(a))} fica ${({
      "Coxa": "na coxa", "Perna (canela)": "na perna, na canela", "Braço": "no braço", "Antebraço": "no antebraço",
      "Peito (centro do tórax)": "no peito, ao centro do tórax", "Joelho": "no joelho", "Ombro / base do pescoço": "no ombro, na base do pescoço",
      "Costas, junto ao ombro": "nas costas, junto ao ombro", "Face (maxilar inferior)": "na face: é o maxilar inferior",
      "Calcanhar": "no calcanhar", "Final da coluna vertebral": "no fim da coluna vertebral", "Ouvido médio": "no ouvido médio",
    })[b] || prep("em", minuscula(b))}.`,
  },
  orgaos: {
    q: a => `Qual é a função principal ${prep("de", a)}?`,
    f: (a, b) => `Função ${prep("de", a)}: ${minuscula(b)}.`,
  },
  neurotransmissores: {
    q: a => `Que neurotransmissor está mais ligado a isto: ${a}?`,
    f: (a, b) => `${b}: ${a}.`,
  },
  "teorias-psi": {
    q: a => `Quem é associado ${aCoord(a)}?`,
    f: (a, b) => `${b} é associado ${aCoord(a)}.`,
  },
  mundiais: { f: (a, b) => `O Mundial de ${a} foi ganho ${prep("por", b)}.` },
  jogadores: { f: (a, b) => `${a} destacou-se ${prep("em", minuscula(b))}.` },
  bandas: { q: a => `Que artista ou banda é conhecido por "${a}"?`, f: (a, b) => `"${a}" é de ${b}.` },
  musica2: { f: (a, b) => `"${a}" é de ${b}.` },
  distritos: {
    q: a => a.startsWith("Aveiro") ? "Que rio desagua na ria de Aveiro?" : a.includes("(perto)") ? `Que rio passa perto de ${a.replace(" (perto)", "")}?` : `Que rio passa ${prep("em", a)}?`,
    f: (a, b) => a.startsWith("Aveiro") ? `O rio ${b} desagua na ria de Aveiro.` : a.includes("(perto)") ? `O rio ${b} passa perto de ${a.replace(" (perto)", "")}.` : `O rio ${b} passa ${prep("em", a)}.`,
  },
  moedas: {
    q: a => `Qual é a moeda ${prep("de", a)}?`,
    inv: b => `${maiuscula(generoMoeda(b))} ${minuscula(b)} é a moeda de que país?`,
    f: (a, b) => `A moeda ${prep("de", a)} é ${generoMoeda(b)} ${minuscula(b)}.`,
  },
  "linguas-oficiais": {
    q: a => `Que língua ou línguas são oficiais ${prep("em", a)}?`,
    f: (a, b) => `${maiuscula(prep("em", a))} ${/ e |,/.test(b) ? "falam-se" : "fala-se"} oficialmente ${minuscula(b)}.`,
  },
  gentilicos: {
    q: a => `Como se chama quem nasce ${prep("em", a)}?`,
    inv: b => `De onde é natural um ${minuscula(b)}?`,
    f: (a, b) => `Quem nasce ${prep("em", a)} é ${minuscula(b)}.`,
  },
  "monumentos-pais": {
    q: a => `Em que país ${ePlural(a) ? "ficam" : "fica"} ${a}?`,
    f: (a, b) => `${maiuscula(a)} ${ePlural(a) ? "ficam" : "fica"} ${prep("em", b)}.`,
  },
  "rios-cidades": {
    q: a => `Que rio atravessa ${comArt(a)}?`,
    f: (a, b) => `O rio que atravessa ${comArt(a)} é o ${b}.`,
  },
  "origem-animais": {
    q: a => `De que região do mundo vem ${comArt(a)}?`,
    f: (a, b) => `${maiuscula(comArt(a))} vem ${prep("de", b)}.`,
  },
  "origem-desportos": {
    q: a => `Onde nasceu ${comArt(a)}?`,
    f: (a, b) => `${maiuscula(comArt(a))} nasceu ${prep("em", b)}.`,
  },
  clubes: {
    q: a => `De que cidade é ${clube(a)}?`,
    f: (a, b) => `${maiuscula(clube(a))} é ${prep("de", b)}.`,
  },
  estadios: {
    q: a => `Que clube joga em casa ${a === "La Bombonera" ? "na Bombonera" : prep("em", a)}?`,
    inv: b => `Como se chama o estádio ${prep("de", clube(b))}?`,
    f: (a, b) => `${a === "La Bombonera" ? "La Bombonera" : maiuscula(comArt(a))} é a casa ${prep("de", clube(b))}.`,
  },
  "jogadores-equipa": {
    f: (a, b) => `${maiuscula(prep("em", a))}, cada equipa tem ${b} jogadores em campo.`,
  },
  olimpicos: {
    q: a => a.includes("próximos") ? `Que cidade vai organizar os Jogos Olímpicos de verão de ${a.replace(/\s*\(próximos\)/, "")}?` : `Que cidade organizou os Jogos Olímpicos de verão de ${a}?`,
    f: (a, b) => a.includes("próximos") ? `Os Jogos Olímpicos de ${a.replace(/\s*\(próximos\)/, "")} vão ser ${prep("em", b)}.` : `Os Jogos Olímpicos de ${a} foram ${prep("em", b)}.`,
  },
  "termos-desporto": {
    f: (a, b) => `${maiuscula(prep("em", minuscula(b)))}, usa-se o termo "${a}".`,
  },
  defesa: { f: (a, b) => `${maiuscula(a)}: ${minuscula(b)}.` },
  vieses: {
    q: a => `O que é ${/^(falácia|heurística|aversão)/.test(a) ? "a" : "o"} ${a}?`,
    f: (a, b) => `${maiuscula(a)}: ${minuscula(b)}.`,
  },
  fobias: {
    q: a => `A ${a} é o medo de quê?`,
    inv: b => `Como se chama o medo ${prep("de", minuscula(b))}?`,
    f: (a, b) => `A ${a} é o medo ${prep("de", minuscula(b))}.`,
  },
  farmacos: {
    f: (a, b) => `${maiuscula(a)} é ${b.startsWith("Benzodiazepina") ? "uma" : "um"} ${minuscula(b)}.`,
  },
  "deuses-gregos": {
    q: a => `Na mitologia grega, ${a} é ${/^(Hera|Atena|Ártemis|Afrodite|Deméter|Héstia|Nice|Gaia)$/.test(a) ? "a deusa" : "o deus"} de quê?`,
    inv: b => `Que divindade grega está ligada a isto: ${minuscula(b)}?`,
    f: (a, b) => `Na mitologia grega, ${a} é ${({
      "Céu e trovão (rei dos deuses)": "o deus do céu e do trovão, e rei dos deuses", "Casamento e família": "a deusa do casamento e da família",
      "Mar": "o deus do mar", "Mundo dos mortos": "o deus do mundo dos mortos", "Sabedoria e estratégia militar": "a deusa da sabedoria e da estratégia militar",
      "Sol, música e artes": "o deus do Sol, da música e das artes", "Caça e Lua": "a deusa da caça e da Lua", "Guerra": "o deus da guerra",
      "Amor e beleza": "a deusa do amor e da beleza", "Fogo e forja": "o deus do fogo e da forja", "Mensageiro dos deuses e comércio": "o mensageiro dos deuses e o deus do comércio",
      "Vinho e festas": "o deus do vinho e das festas", "Agricultura e colheitas": "a deusa da agricultura e das colheitas", "Lar": "a deusa do lar",
      "Desejo amoroso": "o deus do desejo amoroso", "Vitória": "a deusa da vitória", "Sono": "o deus do sono", "Morte": "o deus da morte", "Terra": "a deusa da Terra",
    })[b] || minuscula(b)}.`,
  },
  "grego-romano": { f: (a, b) => `${a}, na Grécia, é ${b} em Roma.` },
  "deuses-outros": {
    inv: b => `Quem é ${b.startsWith("Deusa") ? "a" : "o"} ${minuscula(b)}?`,
    f: (a, b) => `${a} é ${b.startsWith("Deusa") ? "a" : "o"} ${minuscula(b)}.`,
  },
  "livros-sagrados": {
    inv: b => `${maiuscula(comArt(b))} ${ePlural(b) ? "são os textos sagrados" : "é o texto sagrado"} de que religião?`,
    f: (a, b) => ePlural(b) ? `Os livros sagrados do ${a} são ${comArt(b)}.` : `O livro sagrado do ${a} é ${comArt(b)}.`,
  },
  fundadores: {
    q: a => `Quem fundou ou inspirou o ${a}?`,
    f: (a, b) => `${b} está na origem do ${a}.`,
  },
  ola: { f: (a, b) => `"${a}" quer dizer "olá" em ${minuscula(b)}.` },
  "origem-palavras": { f: (a, b) => `A palavra "${a}" vem do ${minuscula(b)}.` },
  figuras: {
    q: a => `O que é ${comArt(a)}?`,
    f: (a, b) => `${maiuscula(a)}: ${minuscula(b)}.`,
  },
  siglas: {
    inv: b => `Qual é a sigla ${prep("de", comArtSigla(b))}?`,
    f: (a, b) => a === "NASA" ? "NASA é a agência espacial dos Estados Unidos." : `${a} significa ${b}.` },
  sedes: {
    q: a => `Onde fica a sede ${prep("de", a)}?`,
    f: (a, b) => `A sede ${prep("de", a)} fica ${prep("em", b)}.`,
  },
  "termos-economia": { f: (a, b) => `${maiuscula(semArtigo(a))}: ${minuscula(b)}.` },
  cognomes: { inv: b => `Que rei ficou conhecido como "${b}"?` },
  "gentilicos-pt": {
    q: a => `Como se chama quem é ${prep("de", a)}?`,
    inv: b => `De onde é um ${ou(minuscula(b))}?`,
    f: (a, b) => `Quem é ${prep("de", a)} é ${ou(minuscula(b))}.`,
  },
  "monumentos-pt": {
    q: a => `Onde ${ePlural(a) ? "ficam" : "fica"} ${a}?`,
    f: (a, b) => `${maiuscula(a)} ${ePlural(a) ? "ficam" : "fica"} ${prep("em", b)}.`,
  },
  "comida-pt": {
    q: a => `De onde ${ePlural(a) ? "vêm" : "vem"} ${a}?`,
    f: (a, b) => `${maiuscula(a)} ${ePlural(a) ? "vêm" : "vem"} ${prep("de", b)}.`,
  },
  lideres: {
    q: a => `A que país está mais ligado o nome de ${a}?`,
    f: (a, b) => `${a}${a.includes(", ") ? "," : ""} marcou a história ${prep("de", b)}.`,
  },
  anos: { q: a => `${a}: em que ano?` },
  formulas: {
    q: a => `Qual é a fórmula química ${prep("de", a)}?`,
    inv: b => `${b} é a fórmula química de que substância?`,
    f: (a, b) => `A fórmula química ${prep("de", a)} é ${b}.`,
  },
  ramos: {
    inv: b => `Que ciência estuda ${minuscula(b)}?`,
    f: (a, b) => `A ${a} estuda ${minuscula(b)}.`,
  },
  especialidades: {
    inv: b => `Que especialidade médica trata ${prep("de", minuscula(b))}?`,
    f: (a, b) => `A ${a} trata ${prep("de", minuscula(b))}.`,
  },
  "doencas-orgao": {
    q: a => `Que parte do corpo é afetada ${prep("por", comArtF(a))}?`,
    inv: b => `Que doença afeta ${comArt(minuscula(b))}?`,
    f: (a, b) => `${maiuscula(comArtF(a))} afeta ${comArt(minuscula(b))}.`,
  },
  causas: {
    f: (a, b) => `${maiuscula(a)} é ${a.startsWith("o ") ? "causado" : "causada"} por ${/^(Bactéria)/.test(b) ? "uma" : "um"} ${minuscula(b)}.`,
  },
  vitaminas: {
    q: a => `O que provoca a falta de ${a}?`,
    inv: b => `Que carência provoca ${minuscula(b)}?`,
  },
  hormonas: {
    q: a => {
      const x = comArtF(a);
      return `Onde é ${x.startsWith("o ") ? "produzido" : "produzida"} ${x}?`;
    },
    f: (a, b) => {
      const x = comArtF(a);
      return `${maiuscula(x)} é ${x.startsWith("o ") ? "produzido" : "produzida"} ${prep("em", minuscula(b))}.`;
    },
  },
  musculos: {
    q: a => ePlural(a) ? `Onde ficam os ${a}?` : `Onde fica o ${a}?`,
    inv: b => `Que músculo fica ${prep("em", minuscula(b))}?`,
    f: (a, b) => `${ePlural(a) ? "Os" : "O"} ${a} ${ePlural(a) ? "ficam" : "fica"} ${prep("em", minuscula(b))}.`,
  },
  classes: {
    q: a => `Que tipo de animal é ${comArt(a)}?`,
    f: (a, b) => `${maiuscula(comArt(a))} é ${b === "Ave" ? "uma" : "um"} ${minuscula(b)}.`,
  },
  vozes: {
    q: a => `Completa: ${comArt(a)}…`,
    f: (a, b) => `${maiuscula(comArt(a))} ${minuscula(b)}.`,
  },
  profissoes: {
    q: a => `Quem é ou foi ${a}?`,
    f: (a, b) => `${a}: ${minuscula(b)}.`,
  },
  alcunhas: {
    q: a => `De quem é a alcunha "${ou(a)}"?`,
    inv: b => `Qual é a alcunha famosa ${prep("de", b)}?`,
    f: (a, b) => `"${ou(a)}" é a alcunha ${prep("de", b)}.`,
  },
  "personagens-livros": {
    q: a => `Em que obra ${varios(a) ? "aparecem" : "aparece"} ${a}?`,
    f: (a, b) => `${maiuscula(a)} ${varios(a) ? "são personagens" : "é uma personagem"} de "${b}".`,
  },
  "personagens-tv": {
    q: a => varios(a) ? `De que série ou filme são as personagens ${a}?` : `De que série ou filme é a personagem ${a}?`,
    f: (a, b) => `${a} ${varios(a) ? "são personagens" : "é uma personagem"} de "${b}".`,
  },
  herois: {
    q: a => `Qual é a identidade secreta ${prep("de", a)}?`,
    f: (a, b) => `A identidade secreta ${prep("de", a)} é ${b}.`,
  },
  videojogos: {
    q: a => `Que empresa ou criador está por trás de "${a}"?`,
    f: (a, b) => `${b.replace(" / ", " e ")} ${/ \/ /.test(b) ? "criaram" : "criou"} "${a}".`,
  },
};

// Aplica: guarda os geradores antigos para o id e troca o texto visível.
for (const t of TABELAS) {
  const novo = TEXTOS[t.id];
  if (!novo) continue;
  t.qId = t.q;
  if (t.inv) t.invId = t.inv;
  if (novo.q) t.q = novo.q;
  if (novo.inv && t.inv) t.inv = novo.inv;
  if (novo.f) FACTOS[t.id] = novo.f;
}

// Limpeza: "Washington, D.C.." → "Washington, D.C."
for (const id of Object.keys(FACTOS)) {
  const f = FACTOS[id];
  FACTOS[id] = (a, b) => f(a, b).replace(/\.\.$/, ".");
}

// Nomes das lições (os títulos em forma de pergunta ficavam estranhos: "Quem escreveu?, parte 2 de 5")
const TITULOS = {
  continentes: "Continentes", escritores: "Livros e autores", pintores: "Quadros e pintores", causas: "Causas das doenças",
  classes: "Classes de animais", "origem-animais": "Origem dos animais", profissoes: "Quem é quem", "origem-desportos": "Origem dos desportos",
  "grego-romano": "Deuses gregos e romanos", "origem-palavras": "Origem das palavras", escritores2: "Mais livros e autores", pintores2: "Mais quadros e pintores",
};
for (const t of TABELAS) if (TITULOS[t.id]) t.titulo = TITULOS[t.id];

// Perguntas escritas à mão: texto corrigido (o id continua a vir do texto original).
const CORRECOES_PERGUNTAS = {
  "Quantos estados tem os EUA?": "Quantos estados têm os EUA?",
  "Quem dá voz/interpreta o Jack Sparrow?": "Que ator interpreta Jack Sparrow?",
  "Que personagem diz 'Que a Força esteja contigo'?": "Quem diz 'Que a Força esteja contigo'?",
  "O que é a 'hierarquia das necessidades' de Maslow no topo?": "O que está no topo da 'hierarquia das necessidades' de Maslow?",
  "Que piloto ganhou 7 títulos de F1 juntamente com Lewis Hamilton?": "Que piloto partilha com Lewis Hamilton o recorde de 7 títulos de F1?",
};
const CORRECOES_EXPLICACOES = {
  "Fisiológicas → Segurança → Pertença → Estima → Autorrealização.": "Por ordem: fisiológicas, segurança, pertença, estima e autorrealização.",
  "Mais procura → preço sobe; mais oferta → preço desce.": "Mais procura faz o preço subir; mais oferta fá-lo descer.",
  "Tal como 'cão' → 'cães'.": "Tal como 'cão', que passa a 'cães'.",
  "Tal como 'irmão' → 'irmãos'.": "Tal como 'irmão', que passa a 'irmãos'.",
  "'-ão' → '-ões' é o caso mais comum.": "Passar de '-ão' a '-ões' é o caso mais comum.",
};
for (const q of QUESTOES) {
  if (CORRECOES_PERGUNTAS[q[1]]) { q.textoId = q[1]; q[1] = CORRECOES_PERGUNTAS[q[1]]; }
  if (q[1].endsWith("...")) { q.textoId = q.textoId || q[1]; q[1] = q[1].slice(0, -3) + "…"; }
  if (CORRECOES_EXPLICACOES[q[4]]) q[4] = CORRECOES_EXPLICACOES[q[4]];
}
