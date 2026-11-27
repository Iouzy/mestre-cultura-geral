// =====================================================================
//  MESTRE DA CULTURA GERAL — base de conhecimento
//  Para acrescentar conteúdo: adiciona linhas às TABELAS (geram perguntas
//  automaticamente nos dois sentidos) ou às QUESTOES (perguntas escritas à mão).
// =====================================================================

const CATEGORIAS = {
  geografia:      { nome: "Geografia",            icone: "🌍" },
  historia:       { nome: "História",             icone: "🏛️" },
  ciencias:       { nome: "Ciências",             icone: "🔬" },
  corpo:          { nome: "Corpo Humano",         icone: "🫀" },
  animais:        { nome: "Animais",              icone: "🐾" },
  pessoas:        { nome: "Pessoas Famosas",      icone: "⭐" },
  arte:           { nome: "Arte & Literatura",    icone: "🎨" },
  entretenimento: { nome: "Entretenimento",       icone: "🎬" },
  desporto:       { nome: "Desporto",             icone: "⚽" },
  psicologia:     { nome: "Psicologia",           icone: "🧩" },
  psiquiatria:    { nome: "Psiquiatria",          icone: "🩺" },
  portugal:       { nome: "Portugal",             icone: "🇵🇹" },
};

// Cada tabela: pares [A, B]. Gera "Qual é o B de A?" e, se houver `inv`, o inverso.
const TABELAS = [
  {
    id: "capitais", cat: "geografia", titulo: "Capitais do mundo",
    q: a => `${a}: qual é a capital?`,
    inv: b => `${b} é a capital de que país?`,
    itens: [
      ["Portugal","Lisboa"],["Espanha","Madrid"],["França","Paris"],["Alemanha","Berlim"],["Itália","Roma"],
      ["Reino Unido","Londres"],["Irlanda","Dublin"],["Países Baixos","Amesterdão"],["Bélgica","Bruxelas"],["Luxemburgo","Luxemburgo"],
      ["Suíça","Berna"],["Áustria","Viena"],["Polónia","Varsóvia"],["Chéquia","Praga"],["Eslováquia","Bratislava"],
      ["Hungria","Budapeste"],["Roménia","Bucareste"],["Bulgária","Sófia"],["Grécia","Atenas"],["Croácia","Zagreb"],
      ["Sérvia","Belgrado"],["Eslovénia","Liubliana"],["Bósnia e Herzegovina","Sarajevo"],["Albânia","Tirana"],["Macedónia do Norte","Escópia"],
      ["Montenegro","Podgorica"],["Dinamarca","Copenhaga"],["Suécia","Estocolmo"],["Noruega","Oslo"],["Finlândia","Helsínquia"],
      ["Islândia","Reiquiavique"],["Estónia","Taline"],["Letónia","Riga"],["Lituânia","Vílnius"],["Ucrânia","Kiev"],
      ["Bielorrússia","Minsk"],["Moldávia","Chisinau"],["Rússia","Moscovo"],["Turquia","Ancara"],["Chipre","Nicósia"],
      ["Malta","Valeta"],["Geórgia","Tbilissi"],["Arménia","Erevan"],["Azerbaijão","Baku"],["Cazaquistão","Astana"],
      ["Estados Unidos","Washington, D.C."],["Canadá","Otava"],["México","Cidade do México"],["Cuba","Havana"],["Jamaica","Kingston"],
      ["Guatemala","Cidade da Guatemala"],["Costa Rica","São José"],["Panamá","Cidade do Panamá"],["Nicarágua","Manágua"],["Honduras","Tegucigalpa"],
      ["El Salvador","São Salvador"],["República Dominicana","Santo Domingo"],["Haiti","Porto Príncipe"],["Brasil","Brasília"],["Argentina","Buenos Aires"],
      ["Chile","Santiago"],["Peru","Lima"],["Colômbia","Bogotá"],["Venezuela","Caracas"],["Equador","Quito"],
      ["Bolívia","Sucre"],["Paraguai","Assunção"],["Uruguai","Montevidéu"],["Guiana","Georgetown"],["Suriname","Paramaribo"],
      ["China","Pequim"],["Japão","Tóquio"],["Coreia do Sul","Seul"],["Coreia do Norte","Pyongyang"],["Mongólia","Ulan Bator"],
      ["Índia","Nova Deli"],["Paquistão","Islamabade"],["Bangladesh","Daca"],["Nepal","Catmandu"],["Sri Lanka","Sri Jayawardenepura Kotte"],
      ["Afeganistão","Cabul"],["Irão","Teerão"],["Iraque","Bagdade"],["Síria","Damasco"],["Líbano","Beirute"],
      ["Israel","Jerusalém"],["Jordânia","Amã"],["Arábia Saudita","Riade"],["Emirados Árabes Unidos","Abu Dhabi"],["Catar","Doha"],
      ["Kuwait","Cidade do Kuwait"],["Omã","Mascate"],["Iémen","Saná"],["Tailândia","Banguecoque"],["Vietname","Hanói"],
      ["Camboja","Phnom Penh"],["Laos","Vientiane"],["Myanmar","Naypyidaw"],["Malásia","Kuala Lumpur"],["Singapura","Singapura"],
      ["Indonésia","Jacarta"],["Filipinas","Manila"],["Timor-Leste","Díli"],["Austrália","Camberra"],["Nova Zelândia","Wellington"],
      ["Egito","Cairo"],["Marrocos","Rabat"],["Argélia","Argel"],["Tunísia","Tunes"],["Líbia","Trípoli"],
      ["Sudão","Cartum"],["Etiópia","Adis Abeba"],["Quénia","Nairobi"],["Tanzânia","Dodoma"],["Uganda","Campala"],
      ["Ruanda","Kigali"],["Nigéria","Abuja"],["Gana","Acra"],["Senegal","Dacar"],["Costa do Marfim","Yamoussoukro"],
      ["Mali","Bamako"],["Camarões","Iaundé"],["República Democrática do Congo","Kinshasa"],["Angola","Luanda"],["Moçambique","Maputo"],
      ["Cabo Verde","Praia"],["Guiné-Bissau","Bissau"],["São Tomé e Príncipe","São Tomé"],["Guiné Equatorial","Malabo"],["África do Sul","Pretória (executiva)"],
      ["Zimbabué","Harare"],["Zâmbia","Lusaca"],["Namíbia","Windhoek"],["Botsuana","Gaborone"],["Madagáscar","Antananarivo"],
    ],
  },
  {
    id: "continentes", cat: "geografia", titulo: "Em que continente fica?",
    q: a => `Em que continente fica ${a}?`,
    opcoesFixas: ["Europa","Ásia","África","América do Norte","América do Sul","Oceânia"],
    itens: [
      ["a Mongólia","Ásia"],["o Chade","África"],["o Uruguai","América do Sul"],["a Moldávia","Europa"],["Fiji","Oceânia"],
      ["o Nepal","Ásia"],["o Botsuana","África"],["a Guiana","América do Sul"],["a Islândia","Europa"],["o Belize","América do Norte"],
      ["a Papua-Nova Guiné","Oceânia"],["o Butão","Ásia"],["a Eritreia","África"],["o Paraguai","América do Sul"],["a Letónia","Europa"],
      ["as Honduras","América do Norte"],["Samoa","Oceânia"],["o Quirguistão","Ásia"],["o Malawi","África"],["o Suriname","América do Sul"],
    ],
  },
  {
    id: "elementos", cat: "ciencias", titulo: "Elementos químicos",
    q: a => `Qual é o símbolo químico do ${a}?`,
    inv: b => `O símbolo químico "${b}" corresponde a que elemento?`,
    itens: [
      ["Hidrogénio","H"],["Hélio","He"],["Carbono","C"],["Azoto (Nitrogénio)","N"],["Oxigénio","O"],
      ["Sódio","Na"],["Potássio","K"],["Ferro","Fe"],["Ouro","Au"],["Prata","Ag"],
      ["Cobre","Cu"],["Chumbo","Pb"],["Mercúrio","Hg"],["Estanho","Sn"],["Cálcio","Ca"],
      ["Magnésio","Mg"],["Fósforo","P"],["Enxofre","S"],["Cloro","Cl"],["Flúor","F"],
      ["Zinco","Zn"],["Urânio","U"],["Platina","Pt"],["Silício","Si"],["Alumínio","Al"],
      ["Néon","Ne"],["Árgon","Ar"],["Iodo","I"],["Tungsténio","W"],["Antimónio","Sb"],
    ],
  },
  {
    id: "unidades", cat: "ciencias", titulo: "Unidades do Sistema Internacional",
    q: a => `Qual é a unidade SI de ${a}?`,
    itens: [
      ["força","Newton"],["energia","Joule"],["potência","Watt"],["pressão","Pascal"],["corrente elétrica","Ampere"],
      ["tensão elétrica","Volt"],["resistência elétrica","Ohm"],["frequência","Hertz"],["temperatura termodinâmica","Kelvin"],["quantidade de matéria","Mole"],
      ["intensidade luminosa","Candela"],["carga elétrica","Coulomb"],["massa","Quilograma"],["tempo","Segundo"],
    ],
  },
  {
    id: "escritores", cat: "arte", titulo: "Quem escreveu?",
    q: a => `Quem escreveu "${a}"?`,
    itens: [
      ["Os Lusíadas","Luís de Camões"],["Mensagem","Fernando Pessoa"],["Os Maias","Eça de Queirós"],["Ensaio sobre a Cegueira","José Saramago"],
      ["Dom Quixote","Miguel de Cervantes"],["Hamlet","William Shakespeare"],["Cem Anos de Solidão","Gabriel García Márquez"],["1984","George Orwell"],
      ["Guerra e Paz","Lev Tolstói"],["Crime e Castigo","Fiódor Dostoiévski"],["A Divina Comédia","Dante Alighieri"],["Odisseia","Homero"],
      ["Orgulho e Preconceito","Jane Austen"],["O Principezinho","Antoine de Saint-Exupéry"],["A Metamorfose","Franz Kafka"],["Os Miseráveis","Victor Hugo"],
      ["Em Busca do Tempo Perdido","Marcel Proust"],["Ulisses","James Joyce"],["O Velho e o Mar","Ernest Hemingway"],["Harry Potter","J. K. Rowling"],
      ["O Senhor dos Anéis","J. R. R. Tolkien"],["Frankenstein","Mary Shelley"],["Drácula","Bram Stoker"],["Madame Bovary","Gustave Flaubert"],
      ["Memorial do Convento","José Saramago"],["Amor de Perdição","Camilo Castelo Branco"],["Dom Casmurro","Machado de Assis"],["O Alquimista","Paulo Coelho"],
      ["Admirável Mundo Novo","Aldous Huxley"],["A Origem das Espécies","Charles Darwin"],["O Capital","Karl Marx"],["O Príncipe","Nicolau Maquiavel"],
    ],
  },
  {
    id: "pintores", cat: "arte", titulo: "Quem pintou?",
    q: a => `Quem pintou "${a}"?`,
    itens: [
      ["Mona Lisa","Leonardo da Vinci"],["A Última Ceia","Leonardo da Vinci"],["A Noite Estrelada","Vincent van Gogh"],["Os Girassóis","Vincent van Gogh"],
      ["Guernica","Pablo Picasso"],["Les Demoiselles d'Avignon","Pablo Picasso"],["O Grito","Edvard Munch"],["A Persistência da Memória","Salvador Dalí"],
      ["O Nascimento de Vénus","Sandro Botticelli"],["A Rapariga com Brinco de Pérola","Johannes Vermeer"],["A Ronda da Noite","Rembrandt"],["Impressão, Nascer do Sol","Claude Monet"],
      ["O Beijo","Gustav Klimt"],["As Meninas","Diego Velázquez"],["O Teto da Capela Sistina","Miguel Ângelo"],["A Escola de Atenas","Rafael"],
      ["O Jardim das Delícias Terrenas","Hieronymus Bosch"],["Nighthawks","Edward Hopper"],["Latas de Sopa Campbell","Andy Warhol"],["A Liberdade Guiando o Povo","Eugène Delacroix"],
    ],
  },
  {
    id: "invencoes", cat: "pessoas", titulo: "Inventores e descobertas",
    q: a => `A quem se atribui ${a}?`,
    itens: [
      ["a teoria da relatividade","Albert Einstein"],["a lei da gravitação universal","Isaac Newton"],["a teoria da evolução por seleção natural","Charles Darwin"],
      ["a descoberta da penicilina","Alexander Fleming"],["a invenção da imprensa de tipos móveis (Europa)","Johannes Gutenberg"],["a vacina contra a raiva","Louis Pasteur"],
      ["a descoberta da radioatividade do rádio e polónio","Marie Curie"],["o telefone (patente de 1876)","Alexander Graham Bell"],["a lâmpada incandescente comercial","Thomas Edison"],
      ["a corrente alternada (motor de indução)","Nikola Tesla"],["o modelo heliocêntrico moderno","Nicolau Copérnico"],["a tabela periódica","Dmitri Mendeleiev"],
      ["as leis da hereditariedade","Gregor Mendel"],["a World Wide Web","Tim Berners-Lee"],["a psicanálise","Sigmund Freud"],["a estrutura em dupla hélice do ADN","Watson e Crick"],
      ["o primeiro voo motorizado controlado","Irmãos Wright"],["a rádio (telegrafia sem fios)","Guglielmo Marconi"],["a lobotomia (Nobel de 1949)","Egas Moniz"],["a máquina a vapor melhorada","James Watt"],
    ],
  },
  {
    id: "animais-nomes", cat: "animais", titulo: "Nomes de crias",
    q: a => `Como se chama a cria do(a) ${a}?`,
    itens: [
      ["vaca","Vitelo / bezerro"],["cavalo","Potro"],["ovelha","Cordeiro"],["porco","Leitão"],["cabra","Cabrito"],
      ["galinha","Pinto"],["cão","Cachorro"],["gato","Gatinho / filhote"],["leão","Leãozinho / cria"],["sapo","Girino"],
      ["burro","Burrico"],["pato","Patinho"],["urso","Ursinho"],["coelho","Láparo"],["borboleta","Lagarta"],
    ],
  },
  {
    id: "grupos-animais", cat: "animais", titulo: "Coletivos de animais",
    q: a => `Um grupo de ${a} chama-se...`,
    itens: [
      ["lobos","Alcateia"],["peixes","Cardume"],["abelhas","Enxame"],["bois","Manada"],["ovelhas","Rebanho"],
      ["cães","Matilha"],["aves","Bando"],["camelos","Cáfila"],["porcos","Vara"],["burros","Récua"],
    ],
  },
  {
    id: "ossos", cat: "corpo", titulo: "Ossos e onde estão",
    q: a => `Onde se localiza o osso chamado ${a}?`,
    itens: [
      ["fémur","Coxa"],["tíbia","Perna (canela)"],["úmero","Braço"],["rádio","Antebraço"],["esterno","Peito (centro do tórax)"],
      ["rótula (patela)","Joelho"],["clavícula","Ombro / base do pescoço"],["omoplata (escápula)","Costas, junto ao ombro"],["mandíbula","Face (maxilar inferior)"],["calcâneo","Calcanhar"],
      ["cóccix","Final da coluna vertebral"],["estribo","Ouvido médio"],
    ],
  },
  {
    id: "orgaos", cat: "corpo", titulo: "Função dos órgãos",
    q: a => `Qual é a função principal do(a) ${a}?`,
    itens: [
      ["coração","Bombear o sangue pelo corpo"],["pulmões","Trocas gasosas (O₂ e CO₂)"],["rins","Filtrar o sangue e produzir urina"],
      ["fígado","Metabolismo, desintoxicação e produção de bílis"],["pâncreas","Produzir insulina e enzimas digestivas"],["baço","Filtrar o sangue e apoiar a imunidade"],
      ["vesícula biliar","Armazenar a bílis"],["intestino delgado","Absorver nutrientes"],["intestino grosso","Absorver água e formar as fezes"],
      ["tiroide","Regular o metabolismo através de hormonas"],["cerebelo","Coordenar o equilíbrio e o movimento"],["hipotálamo","Regular temperatura, fome, sede e hormonas"],
    ],
  },
  {
    id: "neurotransmissores", cat: "psiquiatria", titulo: "Neurotransmissores",
    q: a => `Qual neurotransmissor está mais associado a ${a}?`,
    itens: [
      ["recompensa, motivação e a doença de Parkinson","Dopamina"],["humor, sono e alvo dos ISRS (ex.: fluoxetina)","Serotonina"],
      ["principal inibição do sistema nervoso central","GABA"],["principal excitação do sistema nervoso central","Glutamato"],
      ["memória, contração muscular e a doença de Alzheimer","Acetilcolina"],["resposta de luta ou fuga e alerta","Noradrenalina"],
      ["analgesia natural e o 'runner's high'","Endorfinas"],["vigília (a sua falta causa narcolepsia)","Orexina (hipocretina)"],
    ],
  },
  {
    id: "teorias-psi", cat: "psicologia", titulo: "Quem é quem na psicologia",
    q: a => `Quem é associado a ${a}?`,
    itens: [
      ["a hierarquia (pirâmide) das necessidades","Abraham Maslow"],["o condicionamento clássico com cães","Ivan Pavlov"],["o condicionamento operante e a 'caixa'","B. F. Skinner"],
      ["os estádios do desenvolvimento cognitivo","Jean Piaget"],["o inconsciente coletivo e os arquétipos","Carl Jung"],["a experiência de obediência à autoridade","Stanley Milgram"],
      ["a experiência da prisão de Stanford","Philip Zimbardo"],["a teoria da vinculação (apego)","John Bowlby"],["a zona de desenvolvimento proximal","Lev Vygotsky"],
      ["a terapia centrada no cliente","Carl Rogers"],["a dissonância cognitiva","Leon Festinger"],["as 8 fases do desenvolvimento psicossocial","Erik Erikson"],
      ["a terapia cognitiva para a depressão","Aaron Beck"],["as heurísticas e enviesamentos ('Pensar, Depressa e Devagar')","Daniel Kahneman"],["a experiência do 'Pequeno Albert'","John B. Watson"],
      ["a aprendizagem social e a experiência do boneco Bobo","Albert Bandura"],["o desamparo aprendido","Martin Seligman"],["as inteligências múltiplas","Howard Gardner"],
    ],
  },
  {
    id: "mundiais", cat: "desporto", titulo: "Mundiais de futebol",
    q: a => `Quem venceu o Campeonato do Mundo de futebol de ${a}?`,
    itens: [
      ["1930","Uruguai"],["1958","Brasil"],["1966","Inglaterra"],["1970","Brasil"],["1974","Alemanha Ocidental"],
      ["1978","Argentina"],["1982","Itália"],["1986","Argentina"],["1990","Alemanha Ocidental"],["1994","Brasil"],
      ["1998","França"],["2002","Brasil"],["2006","Itália"],["2010","Espanha"],["2014","Alemanha"],["2018","França"],["2022","Argentina"],
    ],
  },
  {
    id: "jogadores", cat: "desporto", titulo: "Atletas e o seu desporto",
    q: a => `Em que desporto se destacou ${a}?`,
    itens: [
      ["Michael Jordan","Basquetebol"],["Roger Federer","Ténis"],["Usain Bolt","Atletismo (velocidade)"],["Michael Phelps","Natação"],
      ["Lewis Hamilton","Fórmula 1"],["Tiger Woods","Golfe"],["Simone Biles","Ginástica"],["Muhammad Ali","Boxe"],
      ["Rosa Mota","Atletismo (maratona)"],["Valentino Rossi","Motociclismo"],["Wayne Gretzky","Hóquei no gelo"],["Tom Brady","Futebol americano"],
      ["Magnus Carlsen","Xadrez"],["Telma Monteiro","Judo"],["Joaquim Agostinho","Ciclismo"],["Kelly Slater","Surf"],
    ],
  },
  {
    id: "filmes", cat: "entretenimento", titulo: "Realizadores",
    q: a => `Quem realizou "${a}"?`,
    itens: [
      ["O Padrinho","Francis Ford Coppola"],["Pulp Fiction","Quentin Tarantino"],["Tubarão","Steven Spielberg"],["Psico","Alfred Hitchcock"],
      ["2001: Odisseia no Espaço","Stanley Kubrick"],["Titanic","James Cameron"],["Inception (A Origem)","Christopher Nolan"],["A Viagem de Chihiro","Hayao Miyazaki"],
      ["Taxi Driver","Martin Scorsese"],["Parasitas","Bong Joon-ho"],["Oppenheimer","Christopher Nolan"],["O Senhor dos Anéis (filmes)","Peter Jackson"],
      ["Star Wars (1977)","George Lucas"],["Tempos Modernos","Charlie Chaplin"],["Aniki-Bóbó","Manoel de Oliveira"],["Blade Runner","Ridley Scott"],
    ],
  },
  {
    id: "bandas", cat: "entretenimento", titulo: "Música",
    q: a => `Que artista/banda é conhecido(a) por "${a}"?`,
    itens: [
      ["Bohemian Rhapsody","Queen"],["Hey Jude","The Beatles"],["Thriller","Michael Jackson"],["Like a Rolling Stone","Bob Dylan"],
      ["Smells Like Teen Spirit","Nirvana"],["Stairway to Heaven","Led Zeppelin"],["Billie Jean","Michael Jackson"],["Purple Rain","Prince"],
      ["Imagine","John Lennon"],["Satisfaction","The Rolling Stones"],["Rolling in the Deep","Adele"],["Shake It Off","Taylor Swift"],
      ["Barco Negro","Amália Rodrigues"],["Grândola, Vila Morena","Zeca Afonso"],["Amar pelos Dois","Salvador Sobral"],["Wonderwall","Oasis"],
    ],
  },
  {
    id: "distritos", cat: "portugal", titulo: "Rios de Portugal",
    q: a => `Que rio passa em ${a}?`,
    itens: [
      ["Lisboa","Tejo"],["Porto","Douro"],["Coimbra","Mondego"],["Santarém","Tejo"],["Viana do Castelo","Lima"],
      ["Aveiro (desagua na ria)","Vouga"],["Mértola","Guadiana"],["Setúbal","Sado"],["Tavira","Gilão"],["Braga (perto)","Cávado"],
    ],
  },
];

// Perguntas escritas à mão: [categoria, pergunta, resposta certa, [erradas], explicação]
const QUESTOES = [
  // GEOGRAFIA
  ["geografia","Qual é o rio mais longo do mundo (pela medição mais aceite)?","Nilo",["Amazonas","Yangtzé","Mississípi"],"O Nilo tem cerca de 6650 km; o Amazonas disputa o título e é o maior em caudal."],
  ["geografia","Qual é a montanha mais alta do mundo acima do nível do mar?","Evereste",["K2","Kilimanjaro","Monte Branco"],"O Evereste tem 8849 m, nos Himalaias, entre o Nepal e a China."],
  ["geografia","Qual é o maior oceano?","Pacífico",["Atlântico","Índico","Ártico"],"O Pacífico cobre cerca de um terço da superfície da Terra."],
  ["geografia","Qual é o maior país do mundo em área?","Rússia",["Canadá","China","Estados Unidos"],"A Rússia tem cerca de 17 milhões de km²."],
  ["geografia","Qual é o país mais populoso do mundo (desde 2023)?","Índia",["China","Estados Unidos","Indonésia"],"A Índia ultrapassou a China em 2023."],
  ["geografia","Qual é o maior deserto quente do mundo?","Saara",["Gobi","Kalahari","Atacama"],"Se contarmos desertos frios, a Antártida é o maior deserto."],
  ["geografia","Qual é o país mais pequeno do mundo?","Vaticano",["Mónaco","San Marino","Liechtenstein"],"O Vaticano tem cerca de 0,44 km²."],
  ["geografia","Qual é o lago mais profundo do mundo?","Baikal",["Tanganica","Superior","Titicaca"],"O Baikal, na Sibéria, tem mais de 1600 m e guarda ~20% da água doce superficial."],
  ["geografia","Qual é o ponto mais baixo da superfície terrestre em terra firme?","Margens do Mar Morto",["Vale da Morte","Depressão de Afar","Mar Cáspio"],"Fica a mais de 400 m abaixo do nível do mar."],
  ["geografia","Que estreito separa a Europa de África?","Estreito de Gibraltar",["Bósforo","Estreito de Magalhães","Canal da Mancha"],"Tem cerca de 14 km na parte mais estreita."],
  ["geografia","Que linha imaginária divide a Terra em hemisférios Norte e Sul?","Equador",["Meridiano de Greenwich","Trópico de Câncer","Círculo Polar Ártico"],"O Meridiano de Greenwich divide-a em Este e Oeste."],
  ["geografia","Qual é a maior ilha do mundo (que não é continente)?","Gronelândia",["Nova Guiné","Bornéu","Madagáscar"],"A Gronelândia é um território autónomo da Dinamarca."],
  ["geografia","Quantos continentes se consideram habitualmente?","7",["5","6","8"],"África, América do Norte, América do Sul, Antártida, Ásia, Europa e Oceânia (há modelos com 5 ou 6)."],
  ["geografia","Qual é a cordilheira mais longa do mundo?","Andes",["Himalaias","Montanhas Rochosas","Alpes"],"Os Andes estendem-se por cerca de 7000 km na América do Sul."],
  ["geografia","Em que país fica Machu Picchu?","Peru",["Bolívia","Equador","Chile"],"Cidadela inca do século XV nos Andes."],
  ["geografia","Que país tem mais fusos horários (incluindo territórios)?","França",["Rússia","Estados Unidos","Reino Unido"],"Graças aos territórios ultramarinos, a França tem 12 fusos."],
  ["geografia","Qual é a capital da Austrália?","Camberra",["Sydney","Melbourne","Perth"],"Camberra foi construída de raiz como compromisso entre Sydney e Melbourne."],
  ["geografia","Qual é o rio que atravessa mais países?","Danúbio",["Nilo","Reno","Amazonas"],"O Danúbio passa por 10 países e 4 capitais (Viena, Bratislava, Budapeste, Belgrado)."],

  // HISTÓRIA
  ["historia","Em que ano caiu o Muro de Berlim?","1989",["1991","1985","1961"],"Caiu a 9 de novembro de 1989; a Alemanha reunificou-se em 1990."],
  ["historia","Em que ano começou a Primeira Guerra Mundial?","1914",["1918","1912","1939"],"O assassinato do arquiduque Francisco Fernando em Sarajevo foi o detonador."],
  ["historia","Em que ano terminou a Segunda Guerra Mundial?","1945",["1944","1946","1939"],"Na Europa a 8 de maio; no Pacífico a 2 de setembro de 1945."],
  ["historia","Em que ano chegou Cristóvão Colombo à América?","1492",["1498","1500","1488"],"Desembarcou nas Bahamas a 12 de outubro de 1492."],
  ["historia","Em que ano começou a Revolução Francesa?","1789",["1776","1799","1815"],"Simbolizada pela Tomada da Bastilha, a 14 de julho de 1789."],
  ["historia","Quem foi o primeiro imperador romano?","Augusto",["Júlio César","Nero","Constantino"],"Júlio César foi ditador, mas nunca imperador. Augusto governou de 27 a.C. a 14 d.C."],
  ["historia","Em que ano caiu o Império Romano do Ocidente?","476",["1453","410","800"],"Em 1453 caiu Constantinopla, o Império Romano do Oriente."],
  ["historia","Em que ano o Homem pisou a Lua pela primeira vez?","1969",["1965","1972","1957"],"Neil Armstrong e Buzz Aldrin, missão Apollo 11."],
  ["historia","Que civilização construiu as pirâmides de Gizé?","Egípcios",["Maias","Mesopotâmicos","Romanos"],"A Grande Pirâmide de Quéops tem cerca de 4500 anos."],
  ["historia","Quem foi o líder da União Soviética durante a Segunda Guerra Mundial?","Estaline",["Lenine","Khrushchev","Trotsky"],"Lenine morreu em 1924."],
  ["historia","Em que ano a declaração de independência dos EUA foi assinada?","1776",["1789","1783","1812"],"A 4 de julho de 1776."],
  ["historia","Que acontecimento marca tradicionalmente o início da Idade Moderna?","Queda de Constantinopla (1453)",["Revolução Francesa","Queda de Roma","Descoberta do fogo"],"Alguns historiadores usam a chegada à América (1492)."],
  ["historia","Que cidade foi atingida pela primeira bomba atómica usada em guerra?","Hiroxima",["Nagasáqui","Tóquio","Osaka"],"A 6 de agosto de 1945; Nagasáqui foi a 9 de agosto."],
  ["historia","Quem foi Nelson Mandela?","Primeiro presidente negro da África do Sul",["Líder da independência da Índia","Rei da Etiópia","Fundador da ONU"],"Esteve 27 anos preso e foi Nobel da Paz em 1993."],
  ["historia","Em que ano começou a pandemia de gripe espanhola?","1918",["1929","1900","1945"],"Matou entre 20 e 50 milhões de pessoas."],
  ["historia","O que foi a Guerra Fria?","Rivalidade EUA vs URSS sem guerra direta",["Guerra na Antártida","Guerra entre Rússia e Finlândia no inverno","Conflito medieval nórdico"],"Durou aproximadamente de 1947 a 1991."],
  ["historia","Quem liderou a independência da Índia pela não-violência?","Mahatma Gandhi",["Jawaharlal Nehru","Indira Gandhi","Buda"],"A Índia tornou-se independente em 1947."],
  ["historia","Que império foi governado por Gengis Khan?","Mongol",["Otomano","Persa","Chinês Ming"],"Foi o maior império contíguo da história."],

  // CIÊNCIAS
  ["ciencias","Qual é o planeta mais próximo do Sol?","Mercúrio",["Vénus","Marte","Terra"],"Vénus é o mais quente, por causa do efeito de estufa."],
  ["ciencias","Qual é o maior planeta do Sistema Solar?","Júpiter",["Saturno","Neptuno","Úrano"],"Cabem mais de 1300 Terras dentro de Júpiter."],
  ["ciencias","Quantos planetas tem o Sistema Solar?","8",["9","7","10"],"Plutão foi reclassificado como planeta anão em 2006."],
  ["ciencias","Qual é a velocidade da luz no vácuo (aprox.)?","300 000 km/s",["300 000 km/h","30 000 km/s","1 milhão km/s"],"Exatamente 299 792 458 m/s."],
  ["ciencias","Qual é a fórmula química da água?","H₂O",["CO₂","H₂O₂","HO"],"Dois átomos de hidrogénio e um de oxigénio. H₂O₂ é água oxigenada."],
  ["ciencias","Que gás as plantas absorvem na fotossíntese?","Dióxido de carbono",["Oxigénio","Azoto","Hidrogénio"],"Libertam oxigénio como subproduto."],
  ["ciencias","Qual é o gás mais abundante na atmosfera terrestre?","Azoto (nitrogénio)",["Oxigénio","Dióxido de carbono","Árgon"],"~78% azoto, ~21% oxigénio."],
  ["ciencias","A que temperatura ferve a água ao nível do mar?","100 °C",["90 °C","110 °C","0 °C"],"Em altitude ferve a temperaturas mais baixas."],
  ["ciencias","Qual é o zero absoluto em graus Celsius?","−273,15 °C",["−100 °C","−459,67 °C","0 °C"],"−459,67 é o valor em Fahrenheit."],
  ["ciencias","Qual é a partícula com carga negativa no átomo?","Eletrão",["Protão","Neutrão","Fotão"],"Protões têm carga positiva e neutrões não têm carga."],
  ["ciencias","Qual é o pH de uma solução neutra a 25 °C?","7",["0","14","1"],"Abaixo de 7 é ácido, acima é básico (alcalino)."],
  ["ciencias","O que mede a escala de Richter?","Magnitude de sismos",["Dureza de minerais","Velocidade do vento","Acidez"],"A dureza de minerais mede-se na escala de Mohs."],
  ["ciencias","Qual é o mineral mais duro na escala de Mohs?","Diamante",["Quartzo","Topázio","Corindo"],"O diamante tem dureza 10."],
  ["ciencias","Que cientista formulou E = mc²?","Albert Einstein",["Isaac Newton","Niels Bohr","Max Planck"],"Relaciona massa e energia (relatividade restrita, 1905)."],
  ["ciencias","Que organelo é a 'central energética' da célula?","Mitocôndria",["Ribossoma","Núcleo","Complexo de Golgi"],"Produz ATP através da respiração celular."],
  ["ciencias","Quantos cromossomas tem uma célula humana normal?","46",["23","48","44"],"23 pares; os gâmetas têm 23."],
  ["ciencias","Qual é a estrela mais próxima da Terra?","O Sol",["Proxima Centauri","Sírio","Alfa Centauri A"],"Depois do Sol, a mais próxima é Proxima Centauri (~4,2 anos-luz)."],
  ["ciencias","Quanto tempo demora a luz do Sol a chegar à Terra?","Cerca de 8 minutos",["8 segundos","1 hora","1 dia"],"Aproximadamente 8 minutos e 20 segundos."],
  ["ciencias","Qual é o metal líquido à temperatura ambiente?","Mercúrio",["Gálio","Chumbo","Sódio"],"O gálio derrete na mão (~30 °C), mas é sólido à temperatura ambiente."],
  ["ciencias","O que estuda a botânica?","Plantas",["Animais","Fungos","Rochas"],"Zoologia estuda animais, micologia fungos e geologia rochas."],

  // CORPO HUMANO
  ["corpo","Quantos ossos tem um adulto humano?","206",["212","180","300"],"Os bebés nascem com cerca de 300, que se fundem."],
  ["corpo","Qual é o maior órgão do corpo humano?","Pele",["Fígado","Intestino","Pulmões"],"O fígado é o maior órgão interno."],
  ["corpo","Qual é o osso mais longo do corpo humano?","Fémur",["Tíbia","Úmero","Perónio"],"O mais pequeno é o estribo, no ouvido."],
  ["corpo","Qual é o músculo mais forte em relação ao tamanho?","Masséter (mandíbula)",["Bíceps","Glúteo máximo","Coração"],"O maior músculo é o glúteo máximo."],
  ["corpo","Quantas câmaras tem o coração humano?","4",["2","3","6"],"Duas aurículas e dois ventrículos."],
  ["corpo","Que células do sangue transportam oxigénio?","Glóbulos vermelhos (eritrócitos)",["Glóbulos brancos","Plaquetas","Neurónios"],"Contêm hemoglobina, que tem ferro."],
  ["corpo","Que células do sangue ajudam na coagulação?","Plaquetas",["Eritrócitos","Linfócitos","Macrófagos"],"Formam o 'tampão' inicial numa ferida."],
  ["corpo","Qual é o tipo de sangue 'dador universal' de glóbulos vermelhos?","O negativo",["AB positivo","A positivo","B negativo"],"AB positivo é o recetor universal."],
  ["corpo","Quantos dentes tem um adulto com a dentição completa?","32",["28","20","36"],"Incluindo os 4 sisos. As crianças têm 20 dentes de leite."],
  ["corpo","Onde é produzida a insulina?","Pâncreas",["Fígado","Rins","Tiroide"],"Nas células beta das ilhotas de Langerhans."],
  ["corpo","Qual é o lobo cerebral principalmente responsável pela visão?","Occipital",["Frontal","Temporal","Parietal"],"Fica na parte de trás da cabeça."],
  ["corpo","Que parte do olho controla a quantidade de luz que entra?","Íris (pupila)",["Retina","Córnea","Cristalino"],"A íris contrai ou dilata a pupila."],
  ["corpo","Qual é a válvula entre a aurícula esquerda e o ventrículo esquerdo?","Mitral",["Tricúspide","Aórtica","Pulmonar"],"Também se chama bicúspide."],
  ["corpo","Onde fica a tiroide?","No pescoço",["No cérebro","No abdómen","Junto aos rins"],"Tem forma de borboleta, à frente da traqueia."],
  ["corpo","Quantos litros de sangue tem em média um adulto?","Cerca de 5 litros",["1 litro","10 litros","15 litros"],"Aproximadamente 7–8% do peso corporal."],
  ["corpo","Que vitamina o corpo produz com a exposição ao sol?","Vitamina D",["Vitamina C","Vitamina A","Vitamina B12"],"É essencial para absorver cálcio."],
  ["corpo","Qual é o nome da 'caixa de voz'?","Laringe",["Faringe","Traqueia","Esófago"],"Contém as cordas vocais."],

  // ANIMAIS
  ["animais","Qual é o maior animal que alguma vez existiu?","Baleia-azul",["Tubarão-baleia","Elefante-africano","Argentinossauro"],"Pode ultrapassar 30 m e 150 toneladas."],
  ["animais","Qual é o animal terrestre mais rápido?","Chita",["Leão","Antílope","Cavalo"],"Atinge cerca de 100–110 km/h em pequenas distâncias."],
  ["animais","Qual é a ave mais rápida (em voo picado)?","Falcão-peregrino",["Águia-real","Andorinhão","Avestruz"],"Ultrapassa os 300 km/h a picar."],
  ["animais","Quantos corações tem um polvo?","3",["1","2","8"],"Dois bombeiam sangue para as brânquias e um para o resto do corpo. O sangue é azul."],
  ["animais","Que mamífero consegue voar?","Morcego",["Esquilo-voador","Ornitorrinco","Lémure"],"O esquilo-voador apenas plana."],
  ["animais","Que mamífero põe ovos?","Ornitorrinco",["Canguru","Morcego","Golfinho"],"Também a équidna. São os monotrématos."],
  ["animais","Qual é o animal terrestre mais alto?","Girafa",["Elefante","Avestruz","Alce"],"Pode chegar aos 5,5 m."],
  ["animais","Os golfinhos são...","Mamíferos",["Peixes","Anfíbios","Répteis"],"Respiram ar, amamentam as crias e são de sangue quente."],
  ["animais","Quantas patas tem uma aranha?","8",["6","10","12"],"Os insetos têm 6. Aranhas são aracnídeos."],
  ["animais","Que animal tem a gestação mais longa?","Elefante",["Baleia-azul","Girafa","Rinoceronte"],"Cerca de 22 meses."],
  ["animais","Como se chama a 'tromba' que o elefante usa?","Probóscide",["Bico","Antena","Barbatana"],"É a fusão do nariz com o lábio superior."],
  ["animais","Onde ficam as 'papilas gustativas' das borboletas?","Nas patas",["Nas asas","Nas antenas","No abdómen"],"Provam as plantas pousando nelas."],
  ["animais","Que animal muda de cor para comunicar e se camuflar?","Camaleão",["Iguana","Salamandra","Tartaruga"],"Também os polvos e chocos fazem isto muito bem."],
  ["animais","O panda-gigante alimenta-se sobretudo de...","Bambu",["Peixe","Eucalipto","Fruta"],"O coala é que come eucalipto."],
  ["animais","Qual é o único continente sem formigas nativas?","Antártida",["Oceânia","Europa","Ásia"],"Há formigas em todos os outros continentes."],
  ["animais","Que parte do corpo usa a cobra para 'cheirar'?","Língua",["Olhos","Escamas","Cauda"],"Leva partículas ao órgão de Jacobson."],
  ["animais","O que é um animal herbívoro?","Come só plantas",["Come só carne","Come tudo","Come insetos"],"Carnívoro come carne, omnívoro come de tudo, insetívoro come insetos."],
  ["animais","Qual destes NÃO é um mamífero marinho?","Tubarão",["Orca","Foca","Manatim"],"O tubarão é um peixe cartilaginoso; a orca é um golfinho."],
  ["animais","Como se chama o 'bigode' sensorial dos gatos?","Vibrissas",["Antenas","Cílios","Barbilhões"],"Ajudam a medir espaços e a sentir o ar."],

  // PESSOAS FAMOSAS
  ["pessoas","Quem foi o primeiro homem a ir ao espaço?","Yuri Gagarin",["Neil Armstrong","John Glenn","Buzz Aldrin"],"Em abril de 1961, a bordo da Vostok 1."],
  ["pessoas","Quem foi a primeira mulher a ir ao espaço?","Valentina Tereshkova",["Sally Ride","Marie Curie","Amelia Earhart"],"Em 1963."],
  ["pessoas","Quem foi a primeira pessoa a ganhar dois Prémios Nobel?","Marie Curie",["Linus Pauling","Albert Einstein","Niels Bohr"],"Física (1903) e Química (1911)."],
  ["pessoas","Quem fundou a Microsoft com Paul Allen?","Bill Gates",["Steve Jobs","Mark Zuckerberg","Larry Page"],"Em 1975."],
  ["pessoas","Quem fez o discurso 'I Have a Dream'?","Martin Luther King Jr.",["Malcolm X","Barack Obama","Abraham Lincoln"],"Em Washington, em 1963."],
  ["pessoas","Quem foi o primeiro presidente dos Estados Unidos?","George Washington",["Abraham Lincoln","Thomas Jefferson","John Adams"],"Presidiu de 1789 a 1797."],
  ["pessoas","Que filósofo grego foi professor de Alexandre, o Grande?","Aristóteles",["Platão","Sócrates","Pitágoras"],"Aristóteles foi aluno de Platão, que foi aluno de Sócrates."],
  ["pessoas","Quem compôs a 'Nona Sinfonia' com o 'Hino à Alegria'?","Beethoven",["Mozart","Bach","Chopin"],"Compôs-a já praticamente surdo."],
  ["pessoas","Quem escreveu 'O Diário' durante a ocupação nazi?","Anne Frank",["Simone de Beauvoir","Hannah Arendt","Rosa Luxemburgo"],"Escondida em Amesterdão entre 1942 e 1944."],
  ["pessoas","Quem foi Frida Kahlo?","Pintora mexicana",["Cantora argentina","Escritora chilena","Atriz espanhola"],"Famosa pelos autorretratos."],
  ["pessoas","Quem fundou a Apple com Steve Wozniak?","Steve Jobs",["Bill Gates","Elon Musk","Jeff Bezos"],"Em 1976, numa garagem."],
  ["pessoas","Quem foi Cleópatra?","Última rainha do Egito ptolemaico",["Imperatriz romana","Rainha da Pérsia","Deusa grega"],"Aliou-se a Júlio César e a Marco António."],
  ["pessoas","Quem pintou o teto da Capela Sistina?","Miguel Ângelo",["Rafael","Leonardo da Vinci","Donatello"],"Entre 1508 e 1512."],
  ["pessoas","Quem foi o astronauta do 'pequeno passo para o homem'?","Neil Armstrong",["Buzz Aldrin","Yuri Gagarin","Michael Collins"],"Collins ficou em órbita no módulo de comando."],
  ["pessoas","Que físico propôs o princípio da incerteza?","Werner Heisenberg",["Erwin Schrödinger","Niels Bohr","Paul Dirac"],"Não se pode conhecer simultaneamente posição e momento com precisão total."],
  ["pessoas","Quem foi Stephen Hawking?","Físico teórico (buracos negros)",["Biólogo marinho","Matemático grego","Inventor do telefone"],"Autor de 'Breve História do Tempo'."],

  // ARTE & LITERATURA
  ["arte","Em que museu está a Mona Lisa?","Louvre",["Prado","Uffizi","Museu Britânico"],"Em Paris."],
  ["arte","A que movimento artístico pertence Claude Monet?","Impressionismo",["Cubismo","Surrealismo","Barroco"],"O nome vem do seu quadro 'Impressão, Nascer do Sol'."],
  ["arte","Que movimento é associado a Salvador Dalí?","Surrealismo",["Expressionismo","Renascimento","Pop Art"],"Inspirado pelo inconsciente e pelos sonhos."],
  ["arte","Picasso e Braque fundaram que movimento?","Cubismo",["Fauvismo","Dadaísmo","Futurismo"],"Por volta de 1907–1908."],
  ["arte","Que poeta português usou heterónimos como Alberto Caeiro e Álvaro de Campos?","Fernando Pessoa",["Luís de Camões","Florbela Espanca","Sophia de Mello Breyner"],"Também Ricardo Reis e o semi-heterónimo Bernardo Soares."],
  ["arte","Quem é o único escritor de língua portuguesa com Nobel da Literatura?","José Saramago",["Jorge Amado","Fernando Pessoa","Mia Couto"],"Ganhou em 1998."],
  ["arte","Em que cidade se passa 'Romeu e Julieta'?","Verona",["Veneza","Florença","Roma"],"Peça de Shakespeare."],
  ["arte","Que escultor criou 'O Pensador'?","Auguste Rodin",["Miguel Ângelo","Donatello","Bernini"],"Originalmente parte de 'As Portas do Inferno'."],
  ["arte","Quem compôs 'As Quatro Estações'?","Antonio Vivaldi",["Bach","Händel","Mozart"],"Barroco italiano, c. 1720."],
  ["arte","Qual é o nome do detetive criado por Arthur Conan Doyle?","Sherlock Holmes",["Hercule Poirot","Maigret","Philip Marlowe"],"Poirot é de Agatha Christie."],
  ["arte","Que estilo arquitetónico é típico das catedrais com arcos ogivais e vitrais?","Gótico",["Românico","Barroco","Neoclássico"],"Ex.: Notre-Dame de Paris, Mosteiro da Batalha."],
  ["arte","Que estilo arquitetónico é exclusivamente português, com elementos marítimos?","Manuelino",["Pombalino","Mudéjar","Rococó"],"Ex.: Mosteiro dos Jerónimos, Torre de Belém."],

  // ENTRETENIMENTO
  ["entretenimento","Qual foi o filme mais visto (bilheteira) de sempre (sem inflação)?","Avatar",["Titanic","Avengers: Endgame","Star Wars"],"Avatar (2009) ultrapassa os 2,9 mil milhões de dólares."],
  ["entretenimento","Que série tem Walter White como protagonista?","Breaking Bad",["The Sopranos","Better Call Saul","Ozark"],"Um professor de química que vira produtor de metanfetamina."],
  ["entretenimento","Em que série se luta pelo Trono de Ferro?","Game of Thrones",["The Witcher","Vikings","The Crown"],"Baseada nos livros de George R. R. Martin."],
  ["entretenimento","Qual é o nome do rato mais famoso da Disney?","Mickey Mouse",["Jerry","Speedy Gonzales","Stuart Little"],"Criado em 1928 por Walt Disney e Ub Iwerks."],
  ["entretenimento","Qual é o videojogo mais vendido de sempre?","Minecraft",["Tetris","GTA V","Super Mario Bros."],"Mais de 300 milhões de cópias."],
  ["entretenimento","Que personagem diz 'Que a Força esteja contigo'?","Personagens de Star Wars",["Harry Potter","Gandalf","Spock"],"Frase emblemática da saga Star Wars."],
  ["entretenimento","Quantos Óscares é o máximo ganho por um único filme?","11",["9","13","15"],"Ben-Hur, Titanic e O Regresso do Rei."],
  ["entretenimento","Em que cidade fica Hollywood?","Los Angeles",["Nova Iorque","São Francisco","Las Vegas"],"Bairro de Los Angeles, na Califórnia."],
  ["entretenimento","Quem é conhecido como o 'Rei do Pop'?","Michael Jackson",["Elvis Presley","Prince","Justin Timberlake"],"Elvis é o 'Rei do Rock'."],
  ["entretenimento","Que banda era composta por John, Paul, George e Ringo?","The Beatles",["The Rolling Stones","Queen","The Who"],"Banda de Liverpool."],
  ["entretenimento","Qual é o festival de cinema mais famoso de França?","Cannes",["Veneza","Berlim","Sundance"],"O prémio máximo é a Palma de Ouro."],
  ["entretenimento","Em que ano Portugal ganhou a Eurovisão?","2017",["2010","2019","Nunca ganhou"],"Com Salvador Sobral e 'Amar pelos Dois'."],
  ["entretenimento","Que personagem de anime/manga quer ser Rei dos Piratas?","Monkey D. Luffy",["Naruto","Goku","Ichigo"],"Protagonista de One Piece."],
  ["entretenimento","Como se chama o canalizador mascote da Nintendo?","Mario",["Luigi","Sonic","Link"],"Luigi é o irmão; Sonic é da Sega."],

  // DESPORTO
  ["desporto","Quantos jogadores tem uma equipa de futebol em campo?","11",["10","9","12"],"Incluindo o guarda-redes."],
  ["desporto","De quantos em quantos anos se realizam os Jogos Olímpicos de verão?","4",["2","3","5"],"Os de inverno também a cada 4, desfasados 2 anos."],
  ["desporto","Qual é a distância de uma maratona?","42,195 km",["40 km","42 km","50 km"],"Fixada nos Jogos de Londres de 1908."],
  ["desporto","Em que desporto se faz um 'ace'?","Ténis",["Golfe","Futebol","Basquetebol"],"Serviço que o adversário nem toca."],
  ["desporto","Quantos pontos vale um cesto de fora da linha de 3 pontos?","3",["2","4","1"],"Lance livre vale 1."],
  ["desporto","Que país inventou o judo?","Japão",["China","Coreia do Sul","Tailândia"],"Criado por Jigoro Kano em 1882."],
  ["desporto","Qual é o torneio de ténis jogado em relva?","Wimbledon",["Roland Garros","US Open","Open da Austrália"],"Roland Garros é em terra batida."],
  ["desporto","Em que desporto se usa o termo 'birdie'?","Golfe",["Badminton","Ténis","Críquete"],"Um abaixo do par num buraco."],
  ["desporto","Que seleção ganhou o Euro 2016?","Portugal",["França","Alemanha","Espanha"],"Golo de Éder na final contra a França."],
  ["desporto","Quantos anéis tem a bandeira olímpica?","5",["4","6","7"],"Representam os continentes habitados unidos."],
  ["desporto","Quantas vezes Cristiano Ronaldo ganhou a Bola de Ouro?","5",["4","6","7"],"2008, 2013, 2014, 2016 e 2017."],
  ["desporto","Quem tem mais Bolas de Ouro na história?","Lionel Messi",["Cristiano Ronaldo","Michel Platini","Johan Cruyff"],"Messi tem 8."],
  ["desporto","Em que desporto se disputa o Tour de France?","Ciclismo",["Automobilismo","Atletismo","Vela"],"Desde 1903."],
  ["desporto","Qual é a duração regulamentar de um jogo de futebol?","90 minutos",["80 minutos","100 minutos","60 minutos"],"Duas partes de 45 minutos."],
  ["desporto","Em que modalidade se usa um 'tatami'?","Judo / artes marciais",["Natação","Esgrima","Hipismo"],"É o tapete de combate."],
  ["desporto","Que nadador tem mais medalhas olímpicas de ouro?","Michael Phelps",["Mark Spitz","Ian Thorpe","Caeleb Dressel"],"23 medalhas de ouro."],

  // PSICOLOGIA
  ["psicologia","O que é o 'efeito placebo'?","Melhoria por acreditar num tratamento sem efeito ativo",["Efeito secundário de um medicamento","Memória de um trauma","Medo de médicos"],"O 'nocebo' é o oposto: piorar por expectativa negativa."],
  ["psicologia","O que é a dissonância cognitiva?","Desconforto por ter crenças ou ações contraditórias",["Dificuldade em ouvir sons","Perda de memória","Ouvir vozes"],"Tendemos a mudar crenças para reduzir esse desconforto."],
  ["psicologia","O que é o 'efeito Dunning-Kruger'?","Pessoas pouco competentes sobrestimam a sua competência",["Esquecer nomes","Medo de falar em público","Confiar em estranhos"],"Também, quem é muito competente tende a subestimar-se."],
  ["psicologia","O que é o 'viés de confirmação'?","Procurar informação que confirma o que já acreditamos",["Confiar nas primeiras impressões","Lembrar mais do fim","Copiar o grupo"],"Um dos enviesamentos cognitivos mais estudados."],
  ["psicologia","Segundo Maslow, qual está na base da pirâmide?","Necessidades fisiológicas",["Autorrealização","Estima","Segurança"],"Fisiológicas → Segurança → Pertença → Estima → Autorrealização."],
  ["psicologia","Segundo Freud, quais são as 3 instâncias da personalidade?","Id, Ego e Superego",["Corpo, Mente e Alma","Consciente, Subconsciente e Sonho","Razão, Emoção e Instinto"],"O Id busca prazer; o Superego é a moral; o Ego medeia."],
  ["psicologia","O que é o 'efeito espectador'?","Menor probabilidade de ajudar quando há mais pessoas presentes",["Assistir a espetáculos melhora o humor","Imitar quem nos observa","Ficar nervoso em palco"],"Estudado após o caso Kitty Genovese (1964)."],
  ["psicologia","Qual é a 'regra' da memória de curto prazo de George Miller?","7 ± 2 itens",["3 ± 1 itens","20 itens","100 itens"],"Estudos recentes apontam para ~4 'blocos'."],
  ["psicologia","O que é a 'curva do esquecimento' de Ebbinghaus?","Perda rápida de memória ao longo do tempo sem revisão",["Melhoria com a idade","Memória de rostos","Curva do QI"],"Base da repetição espaçada — usada neste site!"],
  ["psicologia","O que são os 'Big Five' (Cinco Grandes)?","Traços de personalidade",["Fases do luto","Tipos de memória","Emoções básicas"],"Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo (OCEAN)."],
  ["psicologia","Quais são as 5 fases do luto (Kübler-Ross)?","Negação, raiva, negociação, depressão, aceitação",["Choque, medo, fuga, luta, paz","Tristeza, alegria, raiva, medo, nojo","Infância, adolescência, adulto, velhice, morte"],"Não são lineares nem universais."],
  ["psicologia","O que é a 'teoria da mente'?","Capacidade de atribuir estados mentais aos outros",["Teoria sobre o cérebro físico","Leitura de pensamentos","Hipnose"],"Desenvolve-se por volta dos 4 anos."],
  ["psicologia","O que é a 'síndrome do impostor'?","Sentir-se uma fraude apesar das conquistas",["Mentir compulsivamente","Fingir ser outra pessoa","Medo de multidões"],"Não é um diagnóstico clínico oficial."],
  ["psicologia","O que significa 'resiliência' em psicologia?","Capacidade de recuperar da adversidade",["Resistência física","Teimosia","Falta de emoções"],"Pode ser treinada."],
  ["psicologia","O que é 'flow' (estado de fluxo) segundo Csikszentmihalyi?","Imersão total numa tarefa desafiante",["Ansiedade intensa","Sonho lúcido","Meditação passiva"],"Acontece quando desafio e competência estão equilibrados."],
  ["psicologia","O que é o 'efeito halo'?","Uma qualidade positiva influencia a avaliação global",["Ver luz à volta das pessoas","Lembrar só o mau","Confiar em autoridades"],"Ex.: achar pessoas bonitas mais inteligentes."],

  // PSIQUIATRIA
  ["psiquiatria","O que é o DSM-5?","Manual de diagnóstico de perturbações mentais",["Um antidepressivo","Um teste de QI","Uma técnica de terapia"],"Publicado pela Associação Americana de Psiquiatria. A OMS usa a CID-11."],
  ["psiquiatria","Que perturbação alterna episódios de mania e depressão?","Perturbação bipolar",["Esquizofrenia","Perturbação obsessivo-compulsiva","Distimia"],"O lítio é um tratamento clássico."],
  ["psiquiatria","O que são alucinações?","Perceções sem estímulo real",["Crenças falsas fixas","Perda de memória","Medo irracional"],"Crenças falsas fixas são delírios."],
  ["psiquiatria","O que são delírios em psiquiatria?","Crenças falsas e fixas, resistentes à evidência",["Ver coisas que não existem","Ataques de pânico","Confusão por febre"],"Ex.: delírios de perseguição ou de grandeza."],
  ["psiquiatria","O que significa a sigla PTSD / PSPT?","Perturbação de stress pós-traumático",["Perturbação severa de personalidade","Psicose tóxica","Pânico social"],"Envolve flashbacks, evitamento e hipervigilância."],
  ["psiquiatria","O que é a POC (perturbação obsessivo-compulsiva)?","Pensamentos intrusivos e rituais para aliviar ansiedade",["Gostar de arrumação","Perturbação do sono","Dependência de jogo"],"Obsessões são pensamentos; compulsões são comportamentos."],
  ["psiquiatria","O que significa PHDA?","Perturbação de hiperatividade e défice de atenção",["Perturbação hereditária de ansiedade","Psicose de humor depressivo","Pânico de alturas"],"Em inglês, ADHD. Muitas vezes tratada com metilfenidato."],
  ["psiquiatria","Que classe de fármacos inclui fluoxetina e sertralina?","ISRS (antidepressivos)",["Benzodiazepinas","Antipsicóticos","Estabilizadores de humor"],"Inibidores seletivos da recaptação de serotonina."],
  ["psiquiatria","Que classe de fármacos inclui diazepam e alprazolam?","Benzodiazepinas",["ISRS","Antipsicóticos","Opioides"],"Ansiolíticos que atuam no GABA; risco de dependência."],
  ["psiquiatria","A esquizofrenia significa 'dupla personalidade'?","Não — é uma psicose; dupla personalidade é perturbação dissociativa de identidade",["Sim, é o mesmo","Sim, mas só em adultos","Não, é uma perturbação de ansiedade"],"Mito muito comum."],
  ["psiquiatria","O que é a anedonia?","Incapacidade de sentir prazer",["Medo de dor","Perda de olfato","Excesso de energia"],"Sintoma central da depressão."],
  ["psiquiatria","O que é a anorexia nervosa?","Perturbação alimentar com restrição extrema e medo de engordar",["Falta de apetite por doença","Comer em excesso","Comer coisas não comestíveis"],"Comer coisas não comestíveis chama-se pica."],
  ["psiquiatria","O que é a agorafobia?","Medo de situações de onde é difícil fugir ou pedir ajuda",["Medo de aranhas","Medo de alturas","Medo de água"],"Aracnofobia (aranhas), acrofobia (alturas), aquafobia (água)."],
  ["psiquiatria","Que terapia psicológica tem mais evidência para ansiedade e depressão?","Terapia cognitivo-comportamental (TCC)",["Hipnose","Psicanálise clássica","Terapia de regressão"],"Trabalha pensamentos, emoções e comportamentos."],
  ["psiquiatria","O que é a perturbação borderline da personalidade?","Instabilidade emocional, relacional e da autoimagem",["Personalidade muito tímida","Desconfiança constante","Falta de empatia"],"A terapia dialética comportamental (DBT) é muito usada."],
  ["psiquiatria","Que pioneiro português ganhou o Nobel pela leucotomia pré-frontal?","Egas Moniz",["Júlio de Matos","Miguel Bombarda","Sobral Cid"],"Em 1949; hoje o procedimento é abandonado e controverso. Também inventou a angiografia cerebral."],
  ["psiquiatria","O que é a demência mais comum?","Doença de Alzheimer",["Demência vascular","Doença de Parkinson","Huntington"],"Representa 60–70% dos casos."],
  ["psiquiatria","O que é a perturbação afetiva sazonal?","Depressão ligada às estações (geralmente inverno)",["Alergia sazonal","Insónia de verão","Bipolaridade rápida"],"A fototerapia é um dos tratamentos."],

  // PORTUGAL
  ["portugal","Em que ano se deu a Revolução dos Cravos?","1974",["1975","1968","1980"],"A 25 de abril de 1974, pôs fim ao Estado Novo."],
  ["portugal","Quem foi o primeiro rei de Portugal?","D. Afonso Henriques",["D. Dinis","D. Sancho I","D. João I"],"Reconhecido pelo Papa em 1179; Tratado de Zamora em 1143."],
  ["portugal","Quem chegou à Índia por via marítima em 1498?","Vasco da Gama",["Pedro Álvares Cabral","Bartolomeu Dias","Fernão de Magalhães"],"Cabral chegou ao Brasil em 1500; Dias dobrou o Cabo da Boa Esperança em 1488."],
  ["portugal","Em que ano ocorreu o grande terramoto de Lisboa?","1755",["1775","1640","1910"],"A 1 de novembro de 1755; o Marquês de Pombal liderou a reconstrução."],
  ["portugal","Em que ano foi implantada a República em Portugal?","1910",["1926","1974","1890"],"A 5 de outubro de 1910."],
  ["portugal","Em que ano Portugal recuperou a independência de Espanha?","1640",["1580","1385","1668"],"A 1 de dezembro de 1640 (dinastia de Bragança)."],
  ["portugal","Que batalha de 1385 garantiu a independência de Portugal?","Aljubarrota",["Ourique","Alcácer-Quibir","Montes Claros"],"Com D. João I e D. Nuno Álvares Pereira."],
  ["portugal","Em que batalha desapareceu D. Sebastião?","Alcácer-Quibir",["Aljubarrota","Toro","Buçaco"],"Em 1578, em Marrocos. Daí nasceu o sebastianismo."],
  ["portugal","Qual é o ponto mais alto de Portugal?","Montanha do Pico (Açores)",["Serra da Estrela","Gerês","Serra de Monchique"],"2351 m. No continente é a Torre, na Serra da Estrela (1993 m)."],
  ["portugal","Quantos distritos tem Portugal continental?","18",["20","16","22"],"Mais as regiões autónomas dos Açores e da Madeira."],
  ["portugal","Quantas ilhas tem o arquipélago dos Açores?","9",["7","10","12"],"São Miguel é a maior."],
  ["portugal","Quem foi o ditador que liderou o Estado Novo?","António de Oliveira Salazar",["Marcelo Caetano","Sidónio Pais","Gomes da Costa"],"Caetano sucedeu-lhe em 1968."],
  ["portugal","Em que ano Portugal aderiu à CEE (atual UE)?","1986",["1974","1992","2002"],"Juntamente com Espanha."],
  ["portugal","Que navegador português liderou a primeira volta ao mundo?","Fernão de Magalhães",["Vasco da Gama","Gil Eanes","Diogo Cão"],"Ao serviço de Espanha; morreu nas Filipinas e Elcano terminou a viagem (1522)."],
  ["portugal","Qual é a universidade mais antiga de Portugal?","Universidade de Coimbra",["Universidade de Lisboa","Universidade do Porto","Universidade de Évora"],"Fundada em 1290 por D. Dinis (em Lisboa, mudou-se para Coimbra)."],
  ["portugal","Quem foi o português eleito Secretário-Geral da ONU?","António Guterres",["Durão Barroso","Mário Soares","Jorge Sampaio"],"Desde 2017. Barroso foi presidente da Comissão Europeia."],
];

// ------- Construção da base de perguntas -------
function construirBanco() {
  const banco = [];
  const vistos = new Set();
  // textoId: texto original da pergunta, usado só para o id (para não mudar ids antigos)
  const add = (cat, q, a, erradas, e, fonte, inv = false, par = null, textoId = q) => {
    const id = hash(cat + "|" + textoId);
    if (vistos.has(id)) return; // evita perguntas repetidas
    vistos.add(id);
    banco.push({ id, cat, q, a, erradas, e: e || "", fonte, inv, par });
  };

  QUESTOES.forEach(linha => { const [cat, q, a, erradas, e] = linha; add(cat, q, a, erradas, e, "manual", false, null, linha.textoId || q); });

  TABELAS.forEach(t => {
    const valoresB = [...new Set(t.itens.map(i => i[1]))];
    const valoresA = [...new Set(t.itens.map(i => i[0]))];
    t.itens.forEach(([A, B, info]) => {
      const poolB = (t.opcoesFixas || valoresB).filter(v => v !== B);
      add(t.cat, t.q(A), B, { pool: poolB }, info || "", t.id, false, [A, B], (t.qId || t.q)(A));
      if (t.inv) {
        const poolA = valoresA.filter(v => v !== A);
        add(t.cat, t.inv(B), A, { pool: poolA }, info || "", t.id, true, [A, B], (t.invId || t.inv)(B));
      }
    });
  });
  return banco;
}

function hash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
