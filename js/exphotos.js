/* ============================================================
   Fotos de demonstração por exercício
   Acervo: free-exercise-db (Unlicense / domínio público) + 1 foto
   do Wikimedia Commons (CC BY-SA 4.0, ver CREDITS abaixo).
   Arquivos em assets/ex/, 720x480, recortados para o movimento.
   ============================================================ */

const EX_PHOTOS = {
  "supino-reto-barra": "assets/ex/supino-reto-barra.jpg",
  "supino-inclinado-halteres": "assets/ex/supino-inclinado-halteres.jpg",
  "crucifixo-maquina": "assets/ex/crucifixo-maquina.jpg",
  "supino-reto-halteres": "assets/ex/supino-reto-halteres.jpg",
  "flexao": "assets/ex/flexao.jpg",
  "flexao-inclinada": "assets/ex/flexao-inclinada.jpg",
  "crossover": "assets/ex/crossover.jpg",
  "puxada-frontal": "assets/ex/puxada-frontal.jpg",
  "remada-baixa": "assets/ex/remada-baixa.jpg",
  "remada-curvada": "assets/ex/remada-curvada.jpg",
  "pulldown": "assets/ex/pulldown.jpg",
  "remada-unilateral": "assets/ex/remada-unilateral.jpg",
  "barra-fixa": "assets/ex/barra-fixa.jpg",
  "remada-invertida": "assets/ex/remada-invertida.jpg",
  "agachamento-peso-corporal": "assets/ex/agachamento-peso-corporal.jpg",
  "passada-sem-carga": "assets/ex/passada-sem-carga.jpg",
  "agachamento-livre": "assets/ex/agachamento-livre.jpg",
  "leg-press": "assets/ex/leg-press.jpg",
  "cadeira-extensora": "assets/ex/cadeira-extensora.jpg",
  "cadeira-flexora": "assets/ex/cadeira-flexora.jpg",
  "afundo": "assets/ex/afundo.jpg",
  "stiff": "assets/ex/stiff.jpg",
  "hip-thrust": "assets/ex/hip-thrust.jpg",
  "gluteo-4-apoios": "assets/ex/gluteo-4-apoios.jpg",
  "gluteo-cabo": "assets/ex/gluteo-cabo.jpg",
  "elevacao-pelvica": "assets/ex/elevacao-pelvica.jpg",
  "panturrilha-em-pe": "assets/ex/panturrilha-em-pe.jpg",
  "panturrilha-sentado": "assets/ex/panturrilha-sentado.jpg",
  "panturrilha-degrau": "assets/ex/panturrilha-degrau.jpg",
  "desenvolvimento-halteres": "assets/ex/desenvolvimento-halteres.jpg",
  "eleicao-lateral": "assets/ex/eleicao-lateral.jpg",
  "elevacao-frontal": "assets/ex/elevacao-frontal.jpg",
  "face-pull": "assets/ex/face-pull.jpg",
  "desenvolvimento-militar": "assets/ex/desenvolvimento-militar.jpg",
  "flexao-pike": "assets/ex/flexao-pike.jpg",
  "rosca-direta": "assets/ex/rosca-direta.jpg",
  "rosca-alternada": "assets/ex/rosca-alternada.jpg",
  "rosca-martelo": "assets/ex/rosca-martelo.jpg",
  "rosca-scott": "assets/ex/rosca-scott.jpg",
  "triceps-pulley": "assets/ex/triceps-pulley.jpg",
  "triceps-corda": "assets/ex/triceps-corda.jpg",
  "triceps-testa": "assets/ex/triceps-testa.jpg",
  "mergulho-banco": "assets/ex/mergulho-banco.jpg",
  "flexao-fechada": "assets/ex/flexao-fechada.jpg",
  "prancha": "assets/ex/prancha.jpg",
  "abdominal-supra": "assets/ex/abdominal-supra.jpg",
  "elevacao-pernas": "assets/ex/elevacao-pernas.jpg",
  "russian-twist": "assets/ex/russian-twist.jpg",
  "abdominal-cabo": "assets/ex/abdominal-cabo.jpg",
  "esteira": "assets/ex/esteira.jpg",
  "bike": "assets/ex/bike.jpg",
  "eliptico": "assets/ex/eliptico.jpg",
  "escada": "assets/ex/escada.jpg",
  "corda": "assets/ex/corda.jpg",
  "burpee": "assets/ex/burpee.jpg",
  "kettlebell-swing": "assets/ex/kettlebell-swing.jpg",
  "mountain-climber": "assets/ex/mountain-climber.jpg",
  "prancha-lateral": "assets/ex/prancha-lateral.jpg"
};

/* Atribuições obrigatórias (CC BY / CC BY-SA) */
const EX_PHOTO_CREDITS = {
  burpee: { by: "Taco Fleur", license: "CC BY-SA 4.0", source: "Wikimedia Commons" },
};

function exercisePhoto(ex) {
  const id = typeof ex === "string" ? ex : ex && ex.id;
  const photo = EX_PHOTOS[id];
  if (photo) return photo;
  const group = ex && typeof ex === "object" ? ex.group : null;
  return group ? groupImage(group) : IMG.groups.Funcional;
}

function exercisePhotoCredit(ex) {
  const id = typeof ex === "string" ? ex : ex && ex.id;
  return EX_PHOTO_CREDITS[id] || null;
}