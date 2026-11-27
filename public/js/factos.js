// =====================================================================
//  Frases de facto: transformam cada par (A, B) de uma tabela numa frase
//  completa, mostrada nas lições e depois de cada resposta.
//  Carregado depois de data.js/data2.js e antes de app.js.
// =====================================================================

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const min = s => s.charAt(0).toLowerCase() + s.slice(1);

const FACTOS = {
  capitais: (a, b) => `A capital de ${a} é ${b}.`,
  continentes: (a, b) => `${cap(a)} fica em: ${b}.`,
  montanhas: (a, b) => `A montanha mais alta de ${a}: ${b}.`,
  elementos: (a, b) => `O símbolo químico do ${a} é ${b}.`,
  unidades: (a, b) => `A unidade SI de ${a} é o ${b}.`,
  escritores: (a, b) => `"${a}" foi escrito por ${b}.`,
  escritores2: (a, b) => `"${a}" foi escrito por ${b}.`,
  pintores: (a, b) => `"${a}" foi pintado por ${b}.`,
  pintores2: (a, b) => `"${a}" foi pintado por ${b}.`,
  invencoes: (a, b) => `${cap(a)} atribui-se a ${b}.`,
  "animais-nomes": (a, b) => `Cria de ${a}: ${min(b)}.`,
  "grupos-animais": (a, b) => `Um grupo de ${a} chama-se ${min(b)}.`,
  ossos: (a, b) => `${cap(a)}: ${min(b)}.`,
  orgaos: (a, b) => `${cap(a)}: serve para ${min(b)}.`,
  neurotransmissores: (a, b) => `A ${b} está associada a ${a}.`,
  "teorias-psi": (a, b) => `${b} é associado a ${a}.`,
  mundiais: (a, b) => `O Mundial de ${a} foi ganho por: ${b}.`,
  jogadores: (a, b) => `${a} destacou-se em: ${b}.`,
  filmes: (a, b) => `"${a}" foi realizado por ${b}.`,
  bandas: (a, b) => `"${a}" é de ${b}.`,
  musica2: (a, b) => `"${a}" é cantada por ${b}.`,
  distritos: (a, b) => `Em ${a} passa o rio ${b}.`,
  moedas: (a, b) => `A moeda de ${a}: ${b}.`,
  "linguas-oficiais": (a, b) => `Línguas oficiais de ${a}: ${b}.`,
  gentilicos: (a, b) => `Quem nasce em ${a} é ${min(b)}.`,
  "monumentos-pais": (a, b) => `${cap(a)} fica em: ${b}.`,
  "rios-cidades": (a, b) => `O rio que atravessa ${a} é o ${b}.`,
  anos: (a, b) => `${b}: ${a}.`,
  lideres: (a, b) => `${a} → ${b}.`,
  formulas: (a, b) => `A fórmula de ${a} é ${b}.`,
  ramos: (a, b) => `A ${a} estuda: ${min(b)}.`,
  especialidades: (a, b) => `A ${a} trata: ${min(b)}.`,
  "doencas-orgao": (a, b) => `A ${a} afeta: ${min(b)}.`,
  causas: (a, b) => `${cap(a)} é causada por: ${min(b)}.`,
  vitaminas: (a, b) => `A falta de ${a} provoca ${min(b)}.`,
  hormonas: (a, b) => `${cap(a)} — produzida em: ${b}.`,
  musculos: (a, b) => `${cap(a)}: ${min(b)}.`,
  classes: (a, b) => `${cap(a)}: ${min(b)}.`,
  vozes: (a, b) => `${cap(a)}: ${min(b)}.`,
  "origem-animais": (a, b) => `${cap(a)}: nativo de ${b}.`,
  profissoes: (a, b) => `${a}: ${min(b)}.`,
  alcunhas: (a, b) => `"${a}" é a alcunha de ${b}.`,
  "personagens-livros": (a, b) => `${cap(a)} é personagem de "${b}".`,
  compositores: (a, b) => `"${a}" foi composto por ${b}.`,
  "personagens-tv": (a, b) => `${a} é personagem de "${b}".`,
  herois: (a, b) => `${a} é ${b}.`,
  videojogos: (a, b) => `"${a}" é de ${b}.`,
  clubes: (a, b) => `${a}: clube de ${b}.`,
  estadios: (a, b) => `O ${a} é a casa do ${b}.`,
  "jogadores-equipa": (a, b) => `No ${a} cada equipa tem ${b} jogadores em campo.`,
  olimpicos: (a, b) => `Os Jogos Olímpicos de ${a} foram em ${b}.`,
  "termos-desporto": (a, b) => `"${a}" é um termo de ${min(b)}.`,
  "origem-desportos": (a, b) => `${cap(a)}: nasceu em ${b}.`,
  defesa: (a, b) => `${cap(a)}: ${min(b)}.`,
  vieses: (a, b) => `${cap(a)}: ${min(b)}.`,
  fobias: (a, b) => `A ${a} é o medo de: ${min(b)}.`,
  farmacos: (a, b) => `${cap(a)} é: ${b}.`,
  "deuses-gregos": (a, b) => `${a} — ${min(b)}.`,
  "grego-romano": (a, b) => `${a} (grego) = ${b} (romano).`,
  "deuses-outros": (a, b) => `${a}: ${min(b)}.`,
  "livros-sagrados": (a, b) => `O livro sagrado do ${a}: ${b}.`,
  fundadores: (a, b) => `${cap(a)}: ${b}.`,
  latim: (a, b) => `"${a}" significa "${min(b)}".`,
  ola: (a, b) => `"${a}" é "olá" em ${min(b)}.`,
  "origem-palavras": (a, b) => `A palavra "${a}" vem do ${min(b)}.`,
  figuras: (a, b) => `${cap(a)}: ${min(b)}.`,
  siglas: (a, b) => `${a} = ${b}.`,
  sedes: (a, b) => `${a}: sede em ${b}.`,
  "termos-economia": (a, b) => `${cap(a)}: ${min(b)}.`,
  "obras-politicas": (a, b) => `"${a}" foi escrito por ${b}.`,
  cognomes: (a, b) => `${a} ficou conhecido como "${b}".`,
  "gentilicos-pt": (a, b) => `Quem é de ${a} é ${min(b)}.`,
  "monumentos-pt": (a, b) => `${cap(a)} fica em ${b}.`,
  "comida-pt": (a, b) => `${cap(a)} — especialidade de: ${b}.`,
};

// Contexto extra (o "porquê") para alguns temas — aparece nas lições e no feedback.
const CONTEXTO = {
  cognomes: {
    "D. Afonso Henriques": "Conquistou aos mouros Lisboa, Santarém e muito território, e foi o primeiro rei.",
    "D. Sancho I": "Mandou povoar e fundar terras conquistadas, sobretudo no interior.",
    "D. Afonso II": "Sofria de obesidade, provavelmente por doença.",
    "D. Sancho II": "Usava o 'capelo', um capuz de frade, por devoção desde criança.",
    "D. Afonso III": "Antes de ser rei viveu em França e casou com Matilde, condessa de Bolonha.",
    "D. Dinis": "Incentivou a agricultura e mandou plantar o Pinhal de Leiria. Também fundou a universidade e era poeta.",
    "D. Afonso IV": "Distinguiu-se pela coragem na Batalha do Salado (1340).",
    "D. Pedro I": "Aplicava a justiça com mão pesada; também lhe chamam 'o Cruel' pela vingança da morte de Inês de Castro.",
    "D. Fernando": "Era famoso pela sua beleza.",
    "D. João I": "Deixou boa memória ao povo: venceu Aljubarrota (1385) e iniciou a dinastia de Avis.",
    "D. Duarte": "Rei culto, escreveu o 'Leal Conselheiro'.",
    "D. Afonso V": "Conquistou praças no Norte de África, como Arzila e Tânger.",
    "D. João II": "Governo firme e visionário: preparou o caminho marítimo para a Índia e o Tratado de Tordesilhas.",
    "D. Manuel I": "Teve 'ventura' (sorte): no seu reinado chegou-se à Índia (1498) e ao Brasil (1500).",
    "D. João III": "Muito religioso: trouxe a Inquisição e os Jesuítas para Portugal.",
    "D. Sebastião": "O seu nascimento foi muito desejado para garantir a sucessão do trono.",
    "D. João IV": "Restaurou a independência em 1640, iniciando a dinastia de Bragança.",
    "D. João V": "Generosidade e luxo pagos pelo ouro do Brasil — o Convento de Mafra é o exemplo.",
    "D. José I": "No seu reinado o Marquês de Pombal fez grandes reformas (e reconstruiu Lisboa após 1755).",
    "D. Pedro IV": "Combateu na guerra civil pelos liberais contra o irmão, D. Miguel. Foi também D. Pedro I do Brasil.",
    "D. Luís I": "Era muito estimado pelo povo.",
    "D. Carlos I": "Destacou-se nas relações internacionais e visitas de Estado. Foi assassinado em 1908.",
    "D. Manuel II": "Último rei; mesmo no exílio em Inglaterra manteve-se dedicado a Portugal.",
  },
  "comida-pt": {
    "a francesinha": "Sandes com várias carnes, coberta de queijo derretido e um molho picante à base de tomate e cerveja.",
    "o pastel de Belém": "A receita vem dos monges do Mosteiro dos Jerónimos e é vendida em Belém desde 1837.",
    "os ovos moles": "Doce conventual de gemas e açúcar, envolto em hóstia com formas de conchas e peixes.",
    "o leitão assado": "Assado em forno a lenha; a Mealhada é a capital do leitão.",
    "a alheira": "Segundo a tradição, foi inventada por judeus para parecer que comiam enchidos de porco.",
    "o cozido das Furnas": "É cozinhado enterrado no solo, com o calor vulcânico da terra.",
    "o bolo do caco": "Pão achatado cozido numa pedra (o 'caco'), servido com manteiga de alho.",
    "os pastéis de Tentúgal": "Massa finíssima, quase transparente, recheada com doce de ovos.",
    "os travesseiros": "Massa folhada com creme de amêndoa e ovo; os da Piriquita são os mais famosos.",
    "a açorda": "Pão, alho, coentros, azeite e água a ferver, muitas vezes com ovo escalfado.",
    "a cataplana": "É o nome do recipiente de cobre em forma de concha onde se cozinha, sobretudo com marisco.",
    "o queijo da Serra": "Queijo de leite de ovelha, amanteigado, coalhado com flor de cardo.",
    "a sopa da pedra": "Diz a lenda que um frade 'fez sopa com uma pedra' — e foi pedindo os outros ingredientes.",
    "o pão-de-ló": "O de Ovar é famoso por ser húmido e cremoso no centro.",
    "as papas de sarrabulho": "Papas feitas com sangue de porco, carnes e cominhos.",
    "o pastel de Chaves": "Massa folhada em meia-lua recheada com carne picada; tem Indicação Geográfica Protegida.",
    "as cavacas": "Bolo seco e leve coberto com uma camada de açúcar branco.",
    "as tripas": "Diz-se que em 1415 o Porto deu a carne às naus que foram a Ceuta e ficou com as tripas — daí 'tripeiros'.",
  },
  "monumentos-pt": {
    "a Torre de Belém": "Século XVI, estilo manuelino; defendia a entrada do Tejo.",
    "o Mosteiro da Batalha": "Construído para agradecer a vitória de Aljubarrota (1385).",
    "o Mosteiro de Alcobaça": "Guarda os túmulos de D. Pedro I e Inês de Castro.",
    "o Convento de Cristo": "Sede dos Templários e depois da Ordem de Cristo; tem a famosa janela manuelina.",
    "o Palácio da Pena": "Palácio romântico do século XIX, mandado construir por D. Fernando II.",
    "o Palácio Nacional de Mafra": "Mandado construir por D. João V com o ouro do Brasil — tema do 'Memorial do Convento'.",
    "a Torre dos Clérigos": "Barroca, projetada por Nicolau Nasoni no século XVIII.",
    "o Santuário do Bom Jesus do Monte": "Famoso pelo escadório barroco; é Património Mundial desde 2019.",
    "o Templo Romano (de Diana)": "Construído no século I, é um dos símbolos de Évora (Património Mundial).",
    "o Castelo onde 'nasceu Portugal'": "Ligado a D. Afonso Henriques e à Batalha de São Mamede (1128).",
    "a Biblioteca Joanina": "Biblioteca barroca da Universidade; uma colónia de morcegos protege os livros dos insetos.",
    "o Santuário de Fátima": "Construído no local das aparições de 1917.",
    "o Cristo-Rei": "Inaugurado em 1959, inspirado no Cristo Redentor do Rio de Janeiro.",
    "a Fortaleza de Sagres": "Associada ao Infante D. Henrique e aos Descobrimentos.",
    "o Castelo de Almourol": "Castelo templário numa pequena ilha no meio do rio Tejo.",
    "as Ruínas de Conímbriga": "Uma das maiores cidades romanas descobertas em Portugal.",
  },
};

// Junta os contextos de contexto-1/2/3.js (carregados antes deste ficheiro).
for (const bloco of (typeof CONTEXTOS !== "undefined" ? CONTEXTOS : [])) {
  for (const [id, itens] of Object.entries(bloco)) CONTEXTO[id] = { ...(CONTEXTO[id] || {}), ...itens };
}

for (const t of TABELAS) {
  const extra = CONTEXTO[t.id];
  if (!extra) continue;
  for (const item of t.itens) if (extra[item[0]] && !item[2]) item[2] = extra[item[0]];
}

// Frase completa para qualquer pergunta (usada nas lições e no feedback).
function factoDe(p) {
  if (p.par && FACTOS[p.fonte]) return FACTOS[p.fonte](p.par[0], p.par[1]);
  return null;
}
