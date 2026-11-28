/* ============================================================
   HeraFit — base de dados local (exercícios, alimentos, esportes)
   Macros dos alimentos: valores por 100 g (aproximados).
   ============================================================ */

const IMG = {
  hero: "assets/img/hero-gym.jpg",
  compBanner: "assets/img/comp-banner.jpg",
  workouts: {
    a: "assets/img/workout-a.jpg",
    b: "assets/img/workout-b.jpg",
    c: "assets/img/workout-c.jpg",
  },
  groups: {
    Peito: "assets/img/g-peito.jpg",
    Costas: "assets/img/g-costas.jpg",
    Pernas: "assets/img/g-pernas.jpg",
    "Glúteos": "assets/img/g-gluteos.jpg",
    Ombros: "assets/img/g-ombros.jpg",
    "Bíceps": "assets/img/g-biceps.jpg",
    "Tríceps": "assets/img/g-triceps.jpg",
    "Abdômen": "assets/img/g-abdomen.jpg",
    Panturrilha: "assets/img/g-panturrilha.jpg",
    Cardio: "assets/img/g-cardio.jpg",
    Funcional: "assets/img/g-funcional.jpg",
  },
  meals: {
    cafe: "assets/img/m-cafe.jpg",
    almoco: "assets/img/m-almoco.jpg",
    lanche: "assets/img/m-lanche.jpg",
    janta: "assets/img/m-janta.jpg",
  },
  sports: {
    futebol: "assets/img/s-futebol.jpg",
    basquete: "assets/img/s-basquete.jpg",
    volei: "assets/img/s-volei.jpg",
    beachtennis: "assets/img/s-beachtennis.jpg",
    tenis: "assets/img/s-tenis.jpg",
    corrida: "assets/img/s-corrida.jpg",
    natacao: "assets/img/s-natacao.jpg",
    funcional: "assets/img/g-funcional.jpg",
  },
};

const GROUPS = [
  { id: "Peito" },
  { id: "Costas" },
  { id: "Pernas" },
  { id: "Glúteos" },
  { id: "Ombros" },
  { id: "Bíceps" },
  { id: "Tríceps" },
  { id: "Abdômen" },
  { id: "Panturrilha" },
  { id: "Cardio" },
  { id: "Funcional" },
];

function groupImage(group) {
  return IMG.groups[group] || IMG.groups.Funcional;
}

function mealImage(id) {
  return IMG.meals[id] || IMG.meals.almoco;
}

const SPORTS = [
  {
    id: "futebol", name: "Futebol", img: IMG.sports.futebol, kpm: 9, tag: "Coletivo", players: 10,
    desc: "Partida de society ou campo. Trabalha condicionamento e agilidade.",
  },
  {
    id: "basquete", name: "Basquete", img: IMG.sports.basquete, kpm: 8, tag: "Coletivo", players: 6,
    desc: "Arremessos, contra-ataques e muita explosão nas pernas.",
  },
  {
    id: "volei", name: "Vôlei", img: IMG.sports.volei, kpm: 6, tag: "Coletivo", players: 8,
    desc: "Salto, coordenação e trabalho de equipe em cada set.",
  },
  {
    id: "beachtennis", name: "Beach Tennis", img: IMG.sports.beachtennis, kpm: 8, tag: "Areia", players: 4,
    desc: "Rachas na areia que castigam as pernas e o core.",
  },
  {
    id: "tenis", name: "Tênis", img: IMG.sports.tenis, kpm: 7, tag: "Raquete", players: 4,
    desc: "Deslocamentos curtos, reflexo e resistência de braço.",
  },
  {
    id: "corrida", name: "Corrida", img: IMG.sports.corrida, kpm: 11, tag: "Individual", players: 1,
    desc: "Do trote ao pace forte: o cardio mais democrático.",
  },
  {
    id: "natacao", name: "Natação", img: IMG.sports.natacao, kpm: 9, tag: "Individual", players: 1,
    desc: "Baixo impacto e alto gasto calórico para o corpo inteiro.",
  },
  {
    id: "funcional", name: "Funcional / HIIT", img: IMG.sports.funcional, kpm: 10, tag: "Treino", players: 1,
    desc: "Circuitos intensos que misturam força, cardio e mobilidade.",
  },
];

const COURTS = [
  {
    id: "q-society", name: "Campo Society", sportId: "futebol", place: "Arena Hera · Zona Sul",
    price: 90, rating: 4.8, img: "assets/img/q-society.jpg",
    slots: ["18:00", "19:00", "20:00", "21:00", "22:00"],
    amenities: ["Iluminação", "Vestiário", "Estacionamento"],
  },
  {
    id: "q-basquete", name: "Quadra de Basquete", sportId: "basquete", place: "Arena Hera · Centro",
    price: 60, rating: 4.7, img: "assets/img/q-basquete.jpg",
    slots: ["17:00", "18:00", "19:00", "20:00"],
    amenities: ["Coberta", "Iluminação", "Bebedouro"],
  },
  {
    id: "q-tenis", name: "Quadra de Tênis", sportId: "tenis", place: "Clube Hera · Beira-mar",
    price: 80, rating: 4.9, img: "assets/img/q-tenis.jpg",
    slots: ["07:00", "08:00", "18:00", "19:00"],
    amenities: ["Iluminação", "Vestiário", "Professor"],
  },
  {
    id: "q-areia", name: "Arena de Areia", sportId: "beachtennis", place: "Arena Hera · Praia",
    price: 70, rating: 4.6, img: "assets/img/q-areia.jpg",
    slots: ["16:00", "17:00", "18:00", "19:00", "20:00"],
    amenities: ["Areia", "Iluminação", "Bar"],
  },
];

const SPORT_PLACES = ["Rua / parque", "Quadra", "Academia", "Clube", "Praia", "Outro"];

const EXERCISES = [
  /* ---------- Peito ---------- */
  {
    id: "supino-reto-barra", name: "Supino reto com barra", group: "Peito",
    equipment: "Barra", level: "Intermediário",
    steps: ["Deite no banco com os pés firmes no chão.", "Segure a barra na largura dos ombros e desça até o peito.", "Empurre até estender os braços sem travar os cotovelos."],
    tip: "Mantenha as escápulas retraídas e o abdômen firme durante todo o movimento.",
  },
  {
    id: "supino-inclinado-halteres", name: "Supino inclinado com halteres", group: "Peito",
    equipment: "Halteres", level: "Intermediário",
    steps: ["Regule o banco em 30–45°.", "Desça os halteres na linha do peito superior.", "Empurre para cima até quase encostar os halteres."],
    tip: "Não deixe os cotovelos passarem muito da linha do tronco.",
  },
  {
    id: "crucifixo-maquina", name: "Crucifixo na máquina", group: "Peito",
    equipment: "Máquina", level: "Iniciante",
    steps: ["Ajuste o assento na altura dos ombros.", "Abra os braços controlando o alongamento do peitoral.", "Feche o movimento sem bater os apoios."],
    tip: "Foque na contração do peito, não na carga.",
  },
  {
    id: "supino-reto-halteres", name: "Supino reto com halteres", group: "Peito",
    equipment: "Halteres", level: "Intermediário",
    steps: ["Deite segurando os halteres na linha do peito.", "Empurre até estender os braços.", "Desça controlado até a linha do peito."],
    tip: "Amplitude maior que a barra — aproveite com controle.",
  },
  {
    id: "flexao", name: "Flexão de braço", group: "Peito",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Mãos na largura do peito, corpo alinhado.", "Desça até o peito quase tocar o chão.", "Empurre sem deixar o quadril cair."],
    tip: "Se for difícil, apoie os joelhos ou as mãos em um banco.",
  },
  {
    id: "flexao-inclinada", name: "Flexão inclinada (mãos no apoio)", group: "Peito",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Apoie as mãos em um banco ou caixa, na largura do peito.", "Com o corpo alinhado, desça o peito em direção ao apoio.", "Empurre até estender os braços, sem travar os cotovelos."],
    tip: "Quanto mais alto o apoio, mais fácil fica: é a melhor porta de entrada para a flexão completa.",
  },
  {
    id: "crossover", name: "Crossover no cabo", group: "Peito",
    equipment: "Polia", level: "Intermediário",
    steps: ["Fique entre as polias altas, um pé à frente.", "Traga as mãos à frente do corpo cruzando levemente.", "Volte controlando a abertura."],
    tip: "Inclinação leve do tronco ajuda a isolar o peitoral.",
  },

  /* ---------- Costas ---------- */
  {
    id: "puxada-frontal", name: "Puxada frontal", group: "Costas",
    equipment: "Polia", level: "Iniciante",
    steps: ["Segure a barra com pegada aberta.", "Puxe em direção ao peito levando os cotovelos para baixo.", "Retorne controlando o movimento."],
    tip: "Evite puxar com os braços: pense em levar os cotovelos ao bolso.",
  },
  {
    id: "remada-baixa", name: "Remada baixa", group: "Costas",
    equipment: "Polia", level: "Iniciante",
    steps: ["Sentado, pés apoiados, coluna neutra.", "Puxe o triângulo até o abdômen.", "Retorne sem arredondar as costas."],
    tip: "Junte levemente as escápulas no final da puxada.",
  },
  {
    id: "remada-curvada", name: "Remada curvada com barra", group: "Costas",
    equipment: "Barra", level: "Avançado",
    steps: ["Incline o tronco ~45° com a barra nas mãos.", "Puxe a barra na direção do umbigo.", "Desça controlado mantendo a coluna neutra."],
    tip: "Não use impulso de lombar; o movimento vem das costas.",
  },
  {
    id: "pulldown", name: "Pulldown com braços estendidos", group: "Costas",
    equipment: "Polia", level: "Intermediário",
    steps: ["Em pé, segure a barra alta com braços estendidos.", "Leve a barra até as coxas mantendo cotovelos retos.", "Volte controlando."],
    tip: "Ótimo para finalizar o treino de costas com isolamento.",
  },
  {
    id: "remada-unilateral", name: "Remada unilateral com halter", group: "Costas",
    equipment: "Halteres", level: "Iniciante",
    steps: ["Apoie uma mão e um joelho no banco.", "Puxe o halter na direção do quadril.", "Desça alongando a escapula."],
    tip: "Tronco firme, sem girar o corpo.",
  },
  {
    id: "barra-fixa", name: "Barra fixa", group: "Costas",
    equipment: "Peso corporal", level: "Avançado",
    steps: ["Pegada aberta na barra.", "Puxe o corpo até o queixo passar a barra.", "Desça controlado até estender os braços."],
    tip: "Use elástico se ainda não fizer repetições completas.",
  },
  {
    id: "remada-invertida", name: "Remada invertida na mesa", group: "Costas",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Deite sob uma mesa firme e segure a borda.", "Puxe o peito em direção à mesa mantendo o corpo reto.", "Desça controlando sem perder a linha do tronco."],
    tip: "Quanto mais horizontal o corpo, mais difícil fica.",
  },

  /* ---------- Pernas ---------- */
  {
    id: "agachamento-peso-corporal", name: "Agachamento livre (peso corporal)", group: "Pernas",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Pés na largura dos ombros, braços à frente.", "Desça o quadril como se fosse sentar.", "Suba empurrando o chão com os pés."],
    tip: "Mantenha os calcanhares apoiados e o peito aberto.",
  },
  {
    id: "passada-sem-carga", name: "Passada (afundo) sem carga", group: "Pernas",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Dê um passo à frente com um dos pés.", "Desça o joelho de trás em direção ao chão.", "Empurre com a perna da frente para voltar."],
    tip: "Tronco ereto e joelho da frente alinhado com o pé.",
  },
  {
    id: "agachamento-livre", name: "Agachamento livre", group: "Pernas",
    equipment: "Barra", level: "Avançado",
    steps: ["Barra apoiada no trapézio, pés na largura dos ombros.", "Desça até as coxas ficarem paralelas ao chão.", "Suba empurrando o chão com os pés."],
    tip: "Joelhos acompanham a direção dos pés.",
  },
  {
    id: "leg-press", name: "Leg press", group: "Pernas",
    equipment: "Máquina", level: "Iniciante",
    steps: ["Pés na plataforma na largura dos ombros.", "Desça até ~90° nos joelhos.", "Empurre sem travar os joelhos."],
    tip: "Não deixe o quadril descolar do apoio.",
  },
  {
    id: "cadeira-extensora", name: "Cadeira extensora", group: "Pernas",
    equipment: "Máquina", level: "Iniciante",
    steps: ["Ajuste o encosto e o rolo no tornozelo.", "Estenda os joelhos até quase a extensão total.", "Desça devagar."],
    tip: "Pausa de 1 s no topo aumenta a contração.",
  },
  {
    id: "cadeira-flexora", name: "Cadeira flexora", group: "Pernas",
    equipment: "Máquina", level: "Iniciante",
    steps: ["Rolo acima do calcanhar, quadril apoiado.", "Flexione os joelhos trazendo o rolo para baixo.", "Retorne controlando."],
    tip: "Evite levantar o quadril durante a flexão.",
  },
  {
    id: "afundo", name: "Afundo com halteres", group: "Pernas",
    equipment: "Halteres", level: "Intermediário",
    steps: ["Dê um passo à frente e desça até o joelho de trás quase tocar o chão.", "Empurre pela perna da frente para voltar.", "Alterne os lados."],
    tip: "Passo nem curto nem longo: o joelho da frente fica sobre o pé.",
  },
  {
    id: "stiff", name: "Stiff com barra", group: "Pernas",
    equipment: "Barra", level: "Intermediário",
    steps: ["Pé na largura do quadril, barra na frente das coxas.", "Desça a barra deslizando nas pernas, empurrando o quadril para trás.", "Volte estendendo o quadril."],
    tip: "Sinta o alongamento dos posteriores; não curve a lombar.",
  },

  /* ---------- Glúteos ---------- */
  {
    id: "hip-thrust", name: "Hip thrust", group: "Glúteos",
    equipment: "Barra / Máquina", level: "Intermediário",
    steps: ["Costas apoiadas no banco, barra no quadril.", "Empurre o quadril para cima até o corpo ficar reto.", "Desça controlando."],
    tip: "Segure 1 s no topo apertando o glúteo.",
  },
  {
    id: "gluteo-4-apoios", name: "Glúteo em 4 apoios", group: "Glúteos",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Fique de quatro com as mãos sob os ombros.", "Eleve uma perna dobrada mantendo o quadril estável.", "Desça e repita o lado."],
    tip: "Não gire o quadril; o movimento é só da perna.",
  },
  {
    id: "gluteo-cabo", name: "Coice no cabo", group: "Glúteos",
    equipment: "Polia", level: "Iniciante",
    steps: ["Caneleira no tornozelo, tronco levemente inclinado.", "Empurre a perna para trás estendendo o quadril.", "Volte controlado."],
    tip: "Amplitude pequena e contração forte valem mais que carga.",
  },
  {
    id: "elevacao-pelvica", name: "Elevação pélvica no chão", group: "Glúteos",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Deite com os pés no chão, joelhos dobrados.", "Eleve o quadril até alinhar joelhos, quadril e ombros.", "Desça sem encostar totalmente."],
    tip: "Aperte o glúteo no topo, não a lombar.",
  },

  /* ---------- Panturrilha ---------- */
  {
    id: "panturrilha-em-pe", name: "Panturrilha em pé", group: "Panturrilha",
    equipment: "Máquina", level: "Iniciante",
    steps: ["Pontas dos pés apoiadas, calcanhar livre.", "Suba na ponta dos pés o máximo possível.", "Desça alongando o calcanhar."],
    tip: "Pausa de 1 s em cima e embaixo.",
  },
  {
    id: "panturrilha-sentado", name: "Panturrilha sentado", group: "Panturrilha",
    equipment: "Máquina", level: "Iniciante",
    steps: ["Joelhos a 90° sob o apoio.", "Eleve os calcanhares.", "Desça controlando o alongamento."],
    tip: "Trabalha mais o sóleo — faça mais repetições.",
  },
  {
    id: "panturrilha-degrau", name: "Panturrilha no degrau", group: "Panturrilha",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Apoie a ponta dos pés na borda de um degrau.", "Suba o máximo que conseguir.", "Desça o calcanhar abaixo do nível do degrau."],
    tip: "Segure em um apoio para manter o equilíbrio.",
  },

  /* ---------- Ombros ---------- */
  {
    id: "desenvolvimento-halteres", name: "Desenvolvimento com halteres", group: "Ombros",
    equipment: "Halteres", level: "Intermediário",
    steps: ["Sentado, halteres na altura dos ombros.", "Empurre para cima até estender os braços.", "Desça controlando."],
    tip: "Não arqueie a lombar; mantenha o abdômen firme.",
  },
  {
    id: "eleicao-lateral", name: "Elevação lateral", group: "Ombros",
    equipment: "Halteres", level: "Iniciante",
    steps: ["Halteres ao lado do corpo.", "Eleve os braços lateralmente até a altura dos ombros.", "Desça devagar."],
    tip: "Cotovelos levemente flexionados; não balance o tronco.",
  },
  {
    id: "elevacao-frontal", name: "Elevação frontal", group: "Ombros",
    equipment: "Halteres", level: "Iniciante",
    steps: ["Halteres na frente das coxas.", "Eleve um braço à frente até a altura dos ombros.", "Desça e alterne."],
    tip: "Evite usar impulso de quadril.",
  },
  {
    id: "face-pull", name: "Face pull", group: "Ombros",
    equipment: "Polia", level: "Intermediário",
    steps: ["Corda na polia alta, segure com as duas mãos.", "Puxe a corda na direção do rosto abrindo os cotovelos.", "Retorne controlando."],
    tip: "Excelente para saúde dos ombros e postura.",
  },
  {
    id: "desenvolvimento-militar", name: "Desenvolvimento militar", group: "Ombros",
    equipment: "Barra", level: "Avançado",
    steps: ["Barra na altura do peito, pegada aberta.", "Empurre acima da cabeça até estender os braços.", "Desça controlando."],
    tip: "Passe a cabeça levemente para frente no topo.",
  },
  {
    id: "flexao-pike", name: "Flexão pike (ombros)", group: "Ombros",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Em posição de flexão, eleve o quadril formando um V invertido.", "Desça a cabeça em direção ao chão dobrando os cotovelos.", "Empurre o chão para voltar."],
    tip: "Quanto mais alto o quadril, mais o ombro trabalha.",
  },

  /* ---------- Bíceps ---------- */
  {
    id: "rosca-direta", name: "Rosca direta com barra", group: "Bíceps",
    equipment: "Barra", level: "Iniciante",
    steps: ["Em pé, barra com pegada supinada.", "Flexione os cotovelos levando a barra ao peito.", "Desça controlando."],
    tip: "Cotovelos fixos ao lado do tronco.",
  },
  {
    id: "rosca-alternada", name: "Rosca alternada", group: "Bíceps",
    equipment: "Halteres", level: "Iniciante",
    steps: ["Halteres ao lado do corpo.", "Flexione um braço girando a palma para cima.", "Desça e alterne."],
    tip: "Sem balançar o tronco para subir a carga.",
  },
  {
    id: "rosca-martelo", name: "Rosca martelo", group: "Bíceps",
    equipment: "Halteres", level: "Iniciante",
    steps: ["Pegada neutra (polegares para cima).", "Flexione os cotovelos mantendo a pegada.", "Desça devagar."],
    tip: "Trabalha também o braquial, dá volume ao braço.",
  },
  {
    id: "rosca-scott", name: "Rosca Scott", group: "Bíceps",
    equipment: "Máquina / Barra", level: "Intermediário",
    steps: ["Braços apoiados no banco inclinado.", "Flexione os cotovelos até a contração máxima.", "Desça sem estender totalmente."],
    tip: "Não solte a carga na descida — proteja o cotovelo.",
  },

  /* ---------- Tríceps ---------- */
  {
    id: "triceps-pulley", name: "Tríceps no pulley", group: "Tríceps",
    equipment: "Polia", level: "Iniciante",
    steps: ["Segure a barra na polia alta.", "Estenda os cotovelos empurrando para baixo.", "Volte controlando."],
    tip: "Cotovelos colados ao corpo durante todo o movimento.",
  },
  {
    id: "triceps-corda", name: "Tríceps corda", group: "Tríceps",
    equipment: "Polia", level: "Iniciante",
    steps: ["Segure a corda, cotovelos junto ao corpo.", "Estenda os braços abrindo a corda no final.", "Retorne devagar."],
    tip: "Abertura final aumenta a contração da cabeça lateral.",
  },
  {
    id: "triceps-testa", name: "Tríceps testa", group: "Tríceps",
    equipment: "Barra / Halteres", level: "Intermediário",
    steps: ["Deitado, braços estendidos acima do peito.", "Flexione os cotovelos levando a carga à testa.", "Estenda de volta."],
    tip: "Mantenha os cotovelos apontados para cima.",
  },
  {
    id: "mergulho-banco", name: "Mergulho no banco", group: "Tríceps",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Mãos no banco atrás do corpo, pés à frente.", "Desça o quadril flexionando os cotovelos.", "Empurre para voltar."],
    tip: "Não deixe os ombros subirem até as orelhas.",
  },
  {
    id: "flexao-fechada", name: "Flexão fechada (tríceps)", group: "Tríceps",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Mãos próximas, abaixo dos ombros.", "Desça mantendo os cotovelos junto ao tronco.", "Empurre até estender os braços."],
    tip: "Quanto mais fechadas as mãos, mais o tríceps trabalha.",
  },

  /* ---------- Abdômen ---------- */
  {
    id: "prancha", name: "Prancha isométrica", group: "Abdômen",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Apoie antebraços e pontas dos pés.", "Alinhe cabeça, quadril e calcanhares.", "Segure o tempo determinado."],
    tip: "Contraia glúteo e abdômen; não deixe o quadril cair.",
  },
  {
    id: "abdominal-supra", name: "Abdominal supra", group: "Abdômen",
    equipment: "Peso corporal", level: "Iniciante",
    steps: ["Deitado, joelhos dobrados.", "Eleve o tronco tirando as escápulas do chão.", "Desça controlando."],
    tip: "Não puxe o pescoço com as mãos.",
  },
  {
    id: "elevacao-pernas", name: "Elevação de pernas", group: "Abdômen",
    equipment: "Peso corporal", level: "Intermediário",
    steps: ["Deitado, mãos ao lado do corpo.", "Eleve as pernas estendidas até 90°.", "Desça sem tocar o chão."],
    tip: "Se a lombar doer, dobre levemente os joelhos.",
  },
  {
    id: "russian-twist", name: "Russian twist", group: "Abdômen",
    equipment: "Anilha", level: "Intermediário",
    steps: ["Sentado, tronco inclinado e pés elevados.", "Gire o tronco de um lado para o outro.", "Mantenha o abdômen contraído."],
    tip: "Gire o tronco, não só os braços.",
  },
  {
    id: "abdominal-cabo", name: "Abdominal no cabo", group: "Abdômen",
    equipment: "Polia", level: "Intermediário",
    steps: ["Ajoelhado de frente para a polia alta.", "Flexione o tronco levando os cotovelos aos joelhos.", "Volte controlando."],
    tip: "Movimento vem da coluna, quadril parado.",
  },

  /* ---------- Cardio ---------- */
  {
    id: "esteira", name: "Corrida na esteira", group: "Cardio",
    equipment: "Esteira", level: "Iniciante",
    steps: ["Comece com 5 min de aquecimento caminhando.", "Aumente a velocidade para trote/corrida.", "Finalize com desaceleração gradual."],
    tip: "Mantenha a passada leve; não se segure no apoio.",
  },
  {
    id: "bike", name: "Bicicleta ergométrica", group: "Cardio",
    equipment: "Bike", level: "Iniciante",
    steps: ["Ajuste o selim na altura do quadril.", "Pedale em ritmo constante.", "Controle a intensidade pelo nível da bike."],
    tip: "Joelho levemente flexionado no ponto mais baixo.",
  },
  {
    id: "eliptico", name: "Elíptico", group: "Cardio",
    equipment: "Elíptico", level: "Iniciante",
    steps: ["Segure as alças e comece devagar.", "Mantenha o tronco ereto.", "Aumente a resistência conforme a forma."],
    tip: "Baixo impacto, ótimo para dias de recuperação.",
  },
  {
    id: "escada", name: "Escada / simulador de subida", group: "Cardio",
    equipment: "Máquina", level: "Intermediário",
    steps: ["Postura ereta, sem se apoiar no painel.", "Subida em ritmo constante.", "Reduza a velocidade aos poucos no final."],
    tip: "Um dos melhores para gasto calórico.",
  },
  {
    id: "corda", name: "Pular corda", group: "Cardio",
    equipment: "Corda", level: "Intermediário",
    steps: ["Pule baixo, com os pés juntos.", "Gire a corda com os punhos.", "Faça intervalos se estiver começando."],
    tip: "Aterrisse na ponta dos pés, joelhos levemente dobrados.",
  },

  /* ---------- Funcional ---------- */
  {
    id: "burpee", name: "Burpee", group: "Funcional",
    equipment: "Peso corporal", level: "Avançado",
    steps: ["Agache e apoie as mãos no chão.", "Jogue os pés para trás e faça uma flexão.", "Volte e salte com os braços para cima."],
    tip: "Reduza a intensidade caminhando em vez de saltar.",
  },
  {
    id: "kettlebell-swing", name: "Kettlebell swing", group: "Funcional",
    equipment: "Kettlebell", level: "Intermediário",
    steps: ["Kettlebell entre as pernas, quadril para trás.", "Estenda o quadril projetando o peso à frente.", "Deixe o peso voltar entre as pernas."],
    tip: "O movimento é de quadril, não de agachamento.",
  },
  {
    id: "mountain-climber", name: "Mountain climber", group: "Funcional",
    equipment: "Peso corporal", level: "Intermediário",
    steps: ["Posição de prancha alta.", "Traga um joelho ao peito e alterne rápido.", "Mantenha o quadril baixo."],
    tip: "Ritmo constante vale mais que velocidade descontrolada.",
  },
  {
    id: "prancha-lateral", name: "Prancha lateral", group: "Funcional",
    equipment: "Peso corporal", level: "Intermediário",
    steps: ["Apoie um antebraço, corpo de lado.", "Eleve o quadril formando uma linha reta.", "Segure e troque de lado."],
    tip: "Trabalha o core lateral e estabilidade.",
  },
];

/* ---------- Macros por 100 g ---------- */
const FOODS = [
  /* Proteínas */
  { id: "frango-peito", name: "Frango grelhado (peito)", cat: "Proteínas", kcal: 165, p: 31, c: 0, f: 3.6, serving: 120 },
  { id: "frango-coxa", name: "Frango (coxa sem pele)", cat: "Proteínas", kcal: 209, p: 26, c: 0, f: 11, serving: 120 },
  { id: "carne-patinho", name: "Carne bovina (patinho)", cat: "Proteínas", kcal: 219, p: 35, c: 0, f: 8, serving: 120 },
  { id: "carne-moida", name: "Carne moída", cat: "Proteínas", kcal: 250, p: 26, c: 0, f: 17, serving: 120 },
  { id: "ovo", name: "Ovo inteiro", cat: "Proteínas", kcal: 143, p: 13, c: 1.1, f: 9.5, serving: 100 },
  { id: "clara", name: "Clara de ovo", cat: "Proteínas", kcal: 52, p: 11, c: 0.7, f: 0.2, serving: 100 },
  { id: "tilapia", name: "Tilápia grelhada", cat: "Proteínas", kcal: 129, p: 26, c: 0, f: 2.7, serving: 130 },
  { id: "salmao", name: "Salmão grelhado", cat: "Proteínas", kcal: 208, p: 20, c: 0, f: 13, serving: 130 },
  { id: "atum", name: "Atum em água", cat: "Proteínas", kcal: 116, p: 26, c: 0, f: 0.8, serving: 100 },
  { id: "sardinha", name: "Sardinha", cat: "Proteínas", kcal: 208, p: 25, c: 0, f: 11, serving: 100 },
  { id: "camarao", name: "Camarão cozido", cat: "Proteínas", kcal: 99, p: 24, c: 0, f: 0.3, serving: 100 },
  { id: "tofu", name: "Tofu", cat: "Proteínas", kcal: 76, p: 8, c: 1.9, f: 4.8, serving: 100 },
  { id: "lentilha", name: "Lentilha cozida", cat: "Proteínas", kcal: 116, p: 9, c: 20, f: 0.4, serving: 100 },
  { id: "grao-bico", name: "Grão-de-bico cozido", cat: "Proteínas", kcal: 164, p: 8.9, c: 27, f: 2.6, serving: 100 },
  /* Carboidratos */
  { id: "arroz-branco", name: "Arroz branco cozido", cat: "Carboidratos", kcal: 128, p: 2.7, c: 28, f: 0.3, serving: 150 },
  { id: "arroz-integral", name: "Arroz integral cozido", cat: "Carboidratos", kcal: 124, p: 2.6, c: 26, f: 1, serving: 150 },
  { id: "feijao-carioca", name: "Feijão carioca cozido", cat: "Carboidratos", kcal: 76, p: 4.8, c: 13.6, f: 0.5, serving: 130 },
  { id: "feijao-preto", name: "Feijão preto cozido", cat: "Carboidratos", kcal: 77, p: 4.5, c: 14, f: 0.5, serving: 130 },
  { id: "macarrao", name: "Macarrão cozido", cat: "Carboidratos", kcal: 158, p: 5.8, c: 30, f: 0.9, serving: 150 },
  { id: "batata-doce", name: "Batata-doce cozida", cat: "Carboidratos", kcal: 86, p: 1.6, c: 20, f: 0.1, serving: 150 },
  { id: "batata", name: "Batata inglesa cozida", cat: "Carboidratos", kcal: 86, p: 1.7, c: 20, f: 0.1, serving: 150 },
  { id: "mandioca", name: "Mandioca cozida", cat: "Carboidratos", kcal: 125, p: 0.6, c: 30, f: 0.3, serving: 120 },
  { id: "aveia", name: "Aveia em flocos", cat: "Carboidratos", kcal: 389, p: 16.9, c: 66, f: 6.9, serving: 40 },
  { id: "pao-frances", name: "Pão francês", cat: "Carboidratos", kcal: 300, p: 8, c: 58, f: 3, serving: 50 },
  { id: "pao-integral", name: "Pão integral", cat: "Carboidratos", kcal: 247, p: 13, c: 41, f: 3.4, serving: 50 },
  { id: "tapioca", name: "Tapioca (goma)", cat: "Carboidratos", kcal: 240, p: 0, c: 57, f: 0, serving: 80 },
  { id: "cuscuz", name: "Cuscuz de milho", cat: "Carboidratos", kcal: 113, p: 2.4, c: 25, f: 0.5, serving: 120 },
  { id: "quinoa", name: "Quinoa cozida", cat: "Carboidratos", kcal: 120, p: 4.4, c: 21, f: 1.9, serving: 120 },
  /* Frutas */
  { id: "banana", name: "Banana", cat: "Frutas", kcal: 89, p: 1.1, c: 23, f: 0.3, serving: 100 },
  { id: "maca", name: "Maçã", cat: "Frutas", kcal: 52, p: 0.3, c: 14, f: 0.2, serving: 150 },
  { id: "laranja", name: "Laranja", cat: "Frutas", kcal: 47, p: 0.9, c: 12, f: 0.1, serving: 130 },
  { id: "mamao", name: "Mamão", cat: "Frutas", kcal: 43, p: 0.5, c: 11, f: 0.3, serving: 150 },
  { id: "morango", name: "Morango", cat: "Frutas", kcal: 32, p: 0.7, c: 8, f: 0.3, serving: 120 },
  { id: "uva", name: "Uva", cat: "Frutas", kcal: 69, p: 0.7, c: 18, f: 0.2, serving: 100 },
  { id: "manga", name: "Manga", cat: "Frutas", kcal: 60, p: 0.8, c: 15, f: 0.4, serving: 130 },
  { id: "abacaxi", name: "Abacaxi", cat: "Frutas", kcal: 50, p: 0.5, c: 13, f: 0.1, serving: 120 },
  { id: "melancia", name: "Melancia", cat: "Frutas", kcal: 30, p: 0.6, c: 8, f: 0.2, serving: 200 },
  { id: "acai", name: "Açaí (polpa)", cat: "Frutas", kcal: 70, p: 1, c: 6, f: 5, serving: 100 },
  { id: "abacate", name: "Abacate", cat: "Frutas", kcal: 160, p: 2, c: 9, f: 15, serving: 100 },
  /* Vegetais */
  { id: "brocolis", name: "Brócolis cozido", cat: "Vegetais", kcal: 34, p: 2.8, c: 7, f: 0.4, serving: 100 },
  { id: "alface", name: "Alface", cat: "Vegetais", kcal: 15, p: 1.4, c: 2.9, f: 0.2, serving: 50 },
  { id: "tomate", name: "Tomate", cat: "Vegetais", kcal: 18, p: 0.9, c: 3.9, f: 0.2, serving: 100 },
  { id: "cenoura", name: "Cenoura", cat: "Vegetais", kcal: 41, p: 0.9, c: 10, f: 0.2, serving: 100 },
  { id: "abobrinha", name: "Abobrinha", cat: "Vegetais", kcal: 17, p: 1.2, c: 3.1, f: 0.3, serving: 100 },
  { id: "beterraba", name: "Beterraba cozida", cat: "Vegetais", kcal: 43, p: 1.6, c: 10, f: 0.2, serving: 100 },
  { id: "pepino", name: "Pepino", cat: "Vegetais", kcal: 15, p: 0.7, c: 3.6, f: 0.1, serving: 100 },
  { id: "couve", name: "Couve refogada", cat: "Vegetais", kcal: 49, p: 4.3, c: 9, f: 0.9, serving: 80 },
  /* Laticínios */
  { id: "leite-integral", name: "Leite integral", cat: "Laticínios", kcal: 61, p: 3.2, c: 4.8, f: 3.3, serving: 200 },
  { id: "leite-desnatado", name: "Leite desnatado", cat: "Laticínios", kcal: 35, p: 3.4, c: 5, f: 0.1, serving: 200 },
  { id: "iogurte-natural", name: "Iogurte natural", cat: "Laticínios", kcal: 61, p: 3.5, c: 4.7, f: 3.3, serving: 170 },
  { id: "iogurte-grego", name: "Iogurte grego", cat: "Laticínios", kcal: 97, p: 9, c: 3.6, f: 5, serving: 170 },
  { id: "queijo-minas", name: "Queijo minas frescal", cat: "Laticínios", kcal: 264, p: 17, c: 3.2, f: 20, serving: 30 },
  { id: "mussarela", name: "Queijo mussarela", cat: "Laticínios", kcal: 330, p: 22, c: 2.2, f: 26, serving: 30 },
  { id: "requeijao", name: "Requeijão", cat: "Laticínios", kcal: 257, p: 9, c: 3, f: 24, serving: 30 },
  /* Gorduras */
  { id: "azeite", name: "Azeite de oliva", cat: "Gorduras", kcal: 884, p: 0, c: 0, f: 100, serving: 10 },
  { id: "manteiga", name: "Manteiga", cat: "Gorduras", kcal: 717, p: 0.9, c: 0.1, f: 81, serving: 10 },
  { id: "pasta-amendoim", name: "Pasta de amendoim", cat: "Gorduras", kcal: 588, p: 25, c: 20, f: 50, serving: 20 },
  { id: "amendoim", name: "Amendoim", cat: "Gorduras", kcal: 567, p: 26, c: 16, f: 49, serving: 30 },
  { id: "castanha-para", name: "Castanha-do-pará", cat: "Gorduras", kcal: 656, p: 14, c: 12, f: 66, serving: 20 },
  { id: "amendoas", name: "Amêndoas", cat: "Gorduras", kcal: 579, p: 21, c: 22, f: 50, serving: 25 },
  /* Suplementos */
  { id: "whey", name: "Whey protein", cat: "Suplementos", kcal: 400, p: 80, c: 8, f: 5, serving: 30 },
  { id: "albumina", name: "Albumina", cat: "Suplementos", kcal: 375, p: 80, c: 5, f: 1, serving: 30 },
  { id: "barra-cereal", name: "Barra de cereal", cat: "Suplementos", kcal: 400, p: 6, c: 70, f: 10, serving: 25 },
  /* Bebidas */
  { id: "suco-laranja", name: "Suco de laranja", cat: "Bebidas", kcal: 45, p: 0.7, c: 10, f: 0.2, serving: 200 },
  { id: "cafe", name: "Café sem açúcar", cat: "Bebidas", kcal: 2, p: 0.1, c: 0, f: 0, serving: 50 },
  { id: "agua-coco", name: "Água de coco", cat: "Bebidas", kcal: 19, p: 0.7, c: 3.7, f: 0.2, serving: 200 },
  { id: "refrigerante", name: "Refrigerante", cat: "Bebidas", kcal: 42, p: 0, c: 11, f: 0, serving: 350 },
  { id: "cerveja", name: "Cerveja", cat: "Bebidas", kcal: 43, p: 0.5, c: 3.6, f: 0, serving: 350 },
  /* Prontos / extras */
  { id: "pizza", name: "Pizza (fatia)", cat: "Prontos", kcal: 266, p: 11, c: 33, f: 10, serving: 120 },
  { id: "hamburguer", name: "Hambúrguer artesanal", cat: "Prontos", kcal: 295, p: 17, c: 24, f: 14, serving: 150 },
  { id: "pao-queijo", name: "Pão de queijo", cat: "Prontos", kcal: 330, p: 7, c: 38, f: 17, serving: 40 },
  { id: "coxinha", name: "Coxinha", cat: "Prontos", kcal: 300, p: 10, c: 30, f: 16, serving: 100 },
  { id: "sushi", name: "Sushi (niguiri)", cat: "Prontos", kcal: 150, p: 6, c: 30, f: 1, serving: 100 },
  { id: "chocolate", name: "Chocolate ao leite", cat: "Prontos", kcal: 535, p: 7.6, c: 59, f: 30, serving: 25 },
  { id: "biscoito", name: "Biscoito recheado", cat: "Prontos", kcal: 480, p: 6, c: 65, f: 22, serving: 30 },
  { id: "mel", name: "Mel", cat: "Prontos", kcal: 304, p: 0.3, c: 82, f: 0, serving: 20 },
  { id: "acucar", name: "Açúcar", cat: "Prontos", kcal: 387, p: 0, c: 100, f: 0, serving: 10 },
];

const MEALS = [
  { id: "cafe", name: "Café da manhã", img: IMG.meals.cafe },
  { id: "almoco", name: "Almoço", img: IMG.meals.almoco },
  { id: "lanche", name: "Lanche", img: IMG.meals.lanche },
  { id: "janta", name: "Janta", img: IMG.meals.janta },
];

const WEEKDAYS = [
  { id: "seg", short: "Seg", name: "Segunda" },
  { id: "ter", short: "Ter", name: "Terça" },
  { id: "qua", short: "Qua", name: "Quarta" },
  { id: "qui", short: "Qui", name: "Quinta" },
  { id: "sex", short: "Sex", name: "Sexta" },
  { id: "sab", short: "Sáb", name: "Sábado" },
  { id: "dom", short: "Dom", name: "Domingo" },
];

/* JS getDay(): 0 = domingo ... 6 = sábado */
const WEEKDAY_BY_JS_DAY = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
