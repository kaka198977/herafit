/* ============================================================
   HeraFit — testes automatizados do núcleo (Store)
   Executados em navegador, sem dependências externas.
   ============================================================ */

(function () {
  "use strict";

  const TEST_KEY = "herafit.tests.v1";
  const TODAY = Store.dateKey(new Date());

  /* ---------- micro framework ---------- */
  const SUITES = [];
  let currentSuite = null;
  let currentTest = null;

  function describe(name, fn) {
    currentSuite = { name, tests: [] };
    SUITES.push(currentSuite);
    fn();
    currentSuite = null;
  }

  function it(name, fn, opts) {
    currentSuite.tests.push({ name, fn, skipReset: !!(opts && opts.skipReset) });
  }

  function fail(message) {
    throw new Error(message);
  }

  function ok(value, message) {
    if (!value) fail(message || "esperado valor verdadeiro, recebido " + JSON.stringify(value));
  }

  function eq(actual, expected, message) {
    if (actual !== expected) {
      fail(
        (message ? message + " — " : "") +
          "esperado " +
          JSON.stringify(expected) +
          ", recebido " +
          JSON.stringify(actual)
      );
    }
  }

  function near(actual, expected, tolerance, message) {
    const tol = tolerance == null ? 0.06 : tolerance;
    if (!(Math.abs(Number(actual) - Number(expected)) <= tol)) {
      fail((message ? message + " — " : "") + "esperado ≈" + expected + ", recebido " + actual);
    }
  }

  function deepEq(actual, expected, message) {
    eq(JSON.stringify(actual), JSON.stringify(expected), message);
  }

  /* ---------- helpers ---------- */
  function fresh(props) {
    Store.reset();
    Object.assign(Store.state.profile, { onboarded: true, autoGoals: true }, props || {});
    Store.save();
  }

  function pushHistory(patch) {
    const entry = Object.assign(
      { id: Store.uid(), date: TODAY, workoutId: "ficha-a", name: "Ficha A", durationSec: 3600, setsDone: 0, volume: 0, items: [], at: Date.now() },
      patch || {}
    );
    Store.state.history.unshift(entry);
    return entry;
  }

  function allExercises() {
    return EXERCISES.map((e) => e.id);
  }

  function tokensOf(equipment) {
    return String(equipment || "")
      .split("/")
      .map((p) => p.trim());
  }

  /* ============================================================
     1. Utilidades de data
     ============================================================ */
  describe("Utilidades de data", () => {
    it("dateKey devolve AAAA-MM-DD", () => {
      eq(Store.dateKey(new Date(2024, 2, 9)), "2024-03-09");
      eq(Store.dateKey(new Date(2024, 0, 1)), "2024-01-01");
    });

    it("parseKey e dateKey são reversíveis", () => {
      eq(Store.dateKey(Store.parseKey("2024-02-29")), "2024-02-29");
      eq(Store.dateKey(Store.parseKey("2023-12-31")), "2023-12-31");
    });

    it("addDays atravessa meses, anos e anos bissextos", () => {
      eq(Store.addDays("2024-02-28", 1), "2024-02-29");
      eq(Store.addDays("2024-02-28", 2), "2024-03-01");
      eq(Store.addDays("2023-12-31", 1), "2024-01-01");
      eq(Store.addDays("2024-03-01", -1), "2024-02-29");
    });

    it("daysBetween conta dias corridos", () => {
      eq(Store.daysBetween("2024-01-01", "2024-01-31"), 30);
      eq(Store.daysBetween("2024-01-31", "2024-01-01"), -30);
      eq(Store.daysBetween("2024-02-28", "2024-03-01"), 2);
    });

    it("weekdayId usa a semana de segunda a domingo", () => {
      eq(Store.weekdayId("2024-03-04"), "seg");
      eq(Store.weekdayId("2024-03-09"), "sab");
      eq(Store.weekdayId("2024-03-10"), "dom");
    });

    it("uid não colide em sequência", () => {
      const ids = new Set();
      for (let i = 0; i < 500; i++) ids.add(Store.uid());
      eq(ids.size, 500);
    });
  });

  /* ============================================================
     2. Metabolismo e metas
     ============================================================ */
  describe("Metabolismo e metas", () => {
    it("BMR usa Mifflin-St Jeor para o perfil padrão", () => {
      fresh();
      eq(Store.bmr(), 1739);
    });

    it("BMR considera o sexo feminino", () => {
      fresh({ sex: "f" });
      eq(Store.bmr(), 1573);
    });

    it("TDEE aplica o fator de atividade", () => {
      fresh();
      eq(Store.tdee(), 2391);
    });

    it("metas no cutting reduzem 15% das calorias e usam 2 g/kg de proteína", () => {
      fresh({ goal: "cut" });
      const g = Store.goals();
      eq(g.kcal, 2032);
      eq(g.p, 156);
      eq(g.f, 56);
      near(g.water, 2750, 0);
    });

    it("metas no bulking aumentam 10% das calorias", () => {
      fresh({ goal: "bulk" });
      const g = Store.goals();
      eq(g.kcal, 2630);
      eq(g.p, 140);
    });

    it("metas manuais substituem o cálculo automático", () => {
      fresh({ autoGoals: false, override: { kcal: 1800, p: 120, c: 180, f: 50 } });
      const g = Store.goals();
      eq(g.kcal, 1800);
      eq(g.p, 120);
      eq(g.c, 180);
      eq(g.f, 50);
      ok(g.water > 0, "meta de água deve continuar sendo calculada");
    });

    it("IMC usa o peso atual", () => {
      fresh();
      near(Store.bmi(), 25.5, 0.05);
    });
  });

  /* ============================================================
     3. Dieta
     ============================================================ */
  describe("Dieta", () => {
    it("addFood escala macros pela quantidade", () => {
      fresh();
      const food = FOODS.find((f) => f.id === "frango-peito");
      const entry = Store.addFood(TODAY, "almoco", food, 150);
      eq(entry.grams, 150);
      eq(entry.kcal, Math.round(food.kcal * 1.5));
      eq(entry.p, +(food.p * 1.5).toFixed(1));
      eq(Store.dayTotals(TODAY).kcal, entry.kcal);
    });

    it("addFood usa 100 g como padrão e nunca aceita quantidade negativa", () => {
      fresh();
      const food = FOODS[0];
      eq(Store.addFood(TODAY, "cafe", food, 0).grams, 100);
      eq(Store.addFood(TODAY, "cafe", food, -50).grams, 1);
    });

    it("dayTotals soma todas as refeições", () => {
      fresh();
      const arroz = FOODS.find((f) => f.id === "arroz-branco") || FOODS[2];
      Store.addFood(TODAY, "cafe", FOODS[0], 100);
      Store.addFood(TODAY, "janta", arroz, 200);
      const totals = Store.dayTotals(TODAY);
      eq(totals.kcal, Math.round(FOODS[0].kcal) + Math.round(arroz.kcal * 2));
      ok(totals.p > 0 && totals.c > 0 && totals.f > 0, "todas as macros devem ser somadas");
    });

    it("removeFood exclui apenas o registro indicado", () => {
      fresh();
      const a = Store.addFood(TODAY, "almoco", FOODS[0], 100);
      Store.addFood(TODAY, "almoco", FOODS[1], 100);
      Store.removeFood(TODAY, "almoco", a.id);
      eq(Store.state.days[TODAY].meals.almoco.length, 1);
    });

    it("favoritos alternam ida e volta", () => {
      fresh();
      eq(Store.isFavorite("frango-peito"), false);
      eq(Store.toggleFavorite("frango-peito"), true);
      eq(Store.isFavorite("frango-peito"), true);
      eq(Store.toggleFavorite("frango-peito"), false);
      eq(Store.state.favoriteFoods.length, 0);
    });

    it("copyDay replica refeições com novos ids", () => {
      fresh();
      const src = Store.addFood(TODAY, "cafe", FOODS[0], 100);
      Store.addFood(TODAY, "almoco", FOODS[1], 100);
      const target = Store.addDays(TODAY, 1);
      eq(Store.copyDay(TODAY, target), 2);
      eq(Store.dayTotals(target).kcal, Store.dayTotals(TODAY).kcal);
      const copied = Store.state.days[target].meals.cafe[0];
      ok(copied.id !== src.id, "o id deve ser novo para não duplicar referência");
    });

    it("clearDay zera refeições e água do dia", () => {
      fresh();
      Store.addFood(TODAY, "cafe", FOODS[0], 100);
      Store.addWater(TODAY, 500);
      Store.clearDay(TODAY);
      eq(Store.dayTotals(TODAY).kcal, 0);
      eq(Store.state.days[TODAY].water, 0);
    });

    it("recentFoods ordena pelo uso nos últimos 30 dias", () => {
      fresh();
      Store.addFood(TODAY, "cafe", FOODS[0], 100);
      Store.addFood(TODAY, "almoco", FOODS[0], 100);
      Store.addFood(TODAY, "janta", FOODS[1], 100);
      eq(Store.recentFoods(5)[0].id, FOODS[0].id);
    });

    it("alimento personalizado entra na busca", () => {
      fresh();
      const food = Store.addCustomFood({ name: "Pão de queijo caseiro", cat: "Meus alimentos", kcal: 300, p: 6, c: 40, f: 14, serving: 100 });
      eq(Store.findFood(food.id).name, "Pão de queijo caseiro");
      eq(Store.findFood(food.id).custom, true);
    });

    it("addWater soma e setWater nunca fica negativo", () => {
      fresh();
      eq(Store.addWater(TODAY, 500), 500);
      eq(Store.addWater(TODAY, 250), 750);
      Store.setWater(TODAY, 1200);
      eq(Store.state.days[TODAY].water, 1200);
      Store.setWater(TODAY, -100);
      eq(Store.state.days[TODAY].water, 0);
    });
  });

  /* ============================================================
     4. Treino e sessão
     ============================================================ */
  describe("Treino e sessão", () => {
    it("startSession marca as séries e calcula o volume", () => {
      fresh();
      const w = Store.state.workouts[0];
      Store.startSession(w.id);
      [0, 1, 2, 3].forEach((s) => Store.toggleSet(0, s));
      [0, 1, 2].forEach((s) => Store.toggleSet(1, s));
      const stats = Store.sessionStats();
      eq(stats.total, Store.totalSets(w));
      eq(stats.done, 7);
      eq(stats.volume, 30 * 10 * 4 + 14 * 12 * 3);
    });

    it("toggleSet desmarca uma série já concluída", () => {
      fresh();
      Store.startSession(Store.state.workouts[0].id);
      Store.toggleSet(0, 0);
      eq(Store.sessionStats().done, 1);
      Store.toggleSet(0, 0);
      eq(Store.sessionStats().done, 0);
    });

    it("finishSession grava o histórico com itens detalhados", () => {
      fresh();
      const w = Store.state.workouts[0];
      Store.startSession(w.id);
      [0, 1, 2, 3].forEach((s) => Store.toggleSet(0, s));
      const entry = Store.finishSession();
      eq(Store.state.history.length, 1);
      eq(entry.setsDone, 4);
      eq(entry.volume, 1200);
      eq(entry.items[0].doneSets, 4);
      eq(entry.items[0].exId, w.exercises[0].exId);
      eq(entry.items[1].doneSets, 0);
      ok(entry.durationSec >= 0, "duração deve ser registrada");
      eq(Store.session(), null);
    });

    it("finishSession sem sessão ativa devolve null", () => {
      fresh();
      eq(Store.finishSession(), null);
    });

    it("e1RM usa a fórmula de Epley", () => {
      eq(Store.e1rm(100, 10), 133.3);
      eq(Store.e1rm(60, 5), 70);
      eq(Store.e1rm(0, 10), 0);
      eq(Store.e1rm(80, 0), 82.7);
    });

    it("lastExercise devolve a última execução com séries concluídas", () => {
      fresh();
      pushHistory({ date: Store.addDays(TODAY, -1), items: [{ exId: "supino-reto-barra", sets: 4, reps: 10, weight: 32, doneSets: 4 }] });
      pushHistory({ date: TODAY, items: [{ exId: "supino-reto-barra", sets: 4, reps: 10, weight: 34, doneSets: 0 }] });
      const last = Store.lastExercise("supino-reto-barra");
      eq(last.weight, 32);
      eq(last.date, Store.addDays(TODAY, -1));
      eq(Store.lastExercise("exercicio-inexistente"), null);
    });

    it("exercisePR escolhe o melhor e1RM", () => {
      fresh();
      pushHistory({ date: Store.addDays(TODAY, -3), items: [{ exId: "x", sets: 3, reps: 10, weight: 30, doneSets: 3 }] });
      pushHistory({ date: Store.addDays(TODAY, -1), items: [{ exId: "x", sets: 3, reps: 5, weight: 40, doneSets: 3 }] });
      eq(Store.exercisePR("x").weight, 40);
      eq(Store.exercisePR("x").e1rm, 46.7);
    });

    it("applyProgression soma 2,5 kg apenas nos exercícios completos", () => {
      fresh();
      const w = Store.state.workouts[0];
      Store.startSession(w.id);
      [0, 1, 2, 3].forEach((s) => Store.toggleSet(0, s));
      const entry = Store.finishSession();
      const before = w.exercises[1].weight;
      eq(Store.applyProgression(entry), 1);
      eq(Store.findWorkout(w.id).exercises[0].weight, 32.5);
      eq(Store.findWorkout(w.id).exercises[1].weight, before);
    });

    it("applyProgression ignora entradas inválidas", () => {
      fresh();
      eq(Store.applyProgression(null), 0);
      eq(Store.applyProgression({ workoutId: "nao-existe", items: [] }), 0);
    });

    it("planFor respeita os dias da semana da ficha", () => {
      fresh();
      const seg = Store.addDays(TODAY, -((Store.parseKey(TODAY).getDay() + 6) % 7));
      eq(Store.weekdayId(seg), "seg");
      const plan = Store.planFor(seg);
      ok(plan.length >= 1, "deve existir ao menos uma ficha para segunda");
      ok(plan.every((w) => w.days.includes("seg")));
    });
  });

  /* ============================================================
     5. Gerador de plano
     ============================================================ */
  describe("Gerador de plano", () => {
    it("gera uma ficha por dia de treino", () => {
      fresh();
      [1, 2, 3, 4, 5, 6].forEach((days) => {
        const plan = Store.generatePlan({ days, goal: "cut", level: "iniciante", equipment: "academia" });
        eq(plan.length, days, days + " dias");
        eq(new Set(plan.map((w) => w.days[0])).size, days, "dias devem ser únicos");
      });
    });

    it("cada ficha tem entre 4 e 6 exercícios válidos", () => {
      fresh();
      const valid = new Set(allExercises());
      const plan = Store.generatePlan({ days: 4, goal: "bulk", level: "intermediario", equipment: "academia" });
      plan.forEach((w) => {
        ok(w.exercises.length >= 4 && w.exercises.length <= 6, "ficha com " + w.exercises.length + " exercícios");
        w.exercises.forEach((ex) => {
          ok(valid.has(ex.exId), "exercício inexistente: " + ex.exId);
          ok(ex.sets > 0 && ex.reps > 0, "séries e repetições devem ser positivas");
        });
      });
    });

    it("aplica o esquema de séries conforme o objetivo", () => {
      fresh();
      const cut = Store.generatePlan({ days: 3, goal: "cut", level: "iniciante", equipment: "academia" });
      const bulk = Store.generatePlan({ days: 3, goal: "bulk", level: "iniciante", equipment: "academia" });
      ok(cut.every((w) => w.exercises.every((ex) => ex.sets === 3 && ex.reps === 15)));
      ok(bulk.every((w) => w.exercises.every((ex) => ex.sets === 4 && ex.reps === 10)));
    });

    it("respeita o nível iniciante", () => {
      fresh();
      const plan = Store.generatePlan({ days: 3, goal: "cut", level: "iniciante", equipment: "academia" });
      plan.forEach((w) =>
        w.exercises.forEach((ex) => {
          const def = Store.findExercise(ex.exId);
          eq(def.level, "Iniciante", def.name);
        })
      );
    });

    it("respeita o equipamento disponível em casa", () => {
      fresh();
      const allowed = ["Peso corporal", "Halteres", "Corda", "Kettlebell", "Elástico"];
      const plan = Store.generatePlan({ days: 3, goal: "cut", level: "iniciante", equipment: "casa" });
      plan.forEach((w) => {
        ok(w.exercises.length >= 4, "ficha de casa com " + w.exercises.length + " exercícios");
        w.exercises.forEach((ex) => {
          const def = Store.findExercise(ex.exId);
          ok(
            tokensOf(def.equipment).some((t) => allowed.includes(t)),
            def.name + " usa equipamento indisponível em casa (" + def.equipment + ")"
          );
        });
      });
    });

    it("respeita o treino livre (só peso corporal e corda)", () => {
      fresh();
      const plan = Store.generatePlan({ days: 3, goal: "cut", level: "iniciante", equipment: "livre" });
      plan.forEach((w) =>
        w.exercises.forEach((ex) => {
          const def = Store.findExercise(ex.exId);
          ok(tokensOf(def.equipment).some((t) => ["Peso corporal", "Corda"].includes(t)), def.name);
        })
      );
    });

    it("applyGeneratedPlan substitui ou adiciona fichas", () => {
      fresh();
      const plan = Store.generatePlan({ days: 2, goal: "cut", level: "iniciante", equipment: "academia" });
      eq(Store.applyGeneratedPlan(plan, true), 2);
      eq(Store.state.workouts.length, 2);
      eq(Store.applyGeneratedPlan(plan, false), 4);
      eq(Store.state.workouts.length, 4);
    });
  });

  /* ============================================================
     6. Progresso
     ============================================================ */
  describe("Progresso", () => {
    it("addWeight atualiza o peso do perfil e o histórico", () => {
      fresh();
      Store.addWeight(80.4);
      eq(Store.state.profile.weightKg, 80.4);
      eq(Store.currentWeight(), 80.4);
      eq(Store.state.weightLog.length, 1);
    });

    it("addWeight substitui o registro do mesmo dia", () => {
      fresh();
      Store.addWeight(80);
      Store.addWeight(79, TODAY);
      eq(Store.state.weightLog.length, 1);
      eq(Store.state.weightLog[0].kg, 79);
    });

    it("weightDelta compara com o registro de N dias atrás", () => {
      fresh();
      Store.addWeight(82, Store.addDays(TODAY, -40));
      Store.addWeight(80, TODAY);
      eq(Store.weightDelta(30), -2);
    });

    it("medidas são registradas por data, sem duplicar", () => {
      fresh();
      Store.addMeasurement({ chest: 100, waist: 84, hip: 96, arm: 35, thigh: 60 });
      Store.addMeasurement({ chest: 101, waist: 83, hip: 96, arm: 35.5, thigh: 60 });
      eq(Store.state.measurements.length, 1);
      eq(Store.lastMeasurement().waist, 83);
    });

    it("streak conta dias consecutivos de treino", () => {
      fresh();
      pushHistory({ date: TODAY });
      pushHistory({ date: Store.addDays(TODAY, -1) });
      pushHistory({ date: Store.addDays(TODAY, -2) });
      eq(Store.streak(), 3);
    });

    it("streak aceita treino de ontem quando hoje ainda não treinou", () => {
      fresh();
      pushHistory({ date: Store.addDays(TODAY, -1) });
      eq(Store.streak(), 1);
    });

    it("streak zera após dois dias sem treino", () => {
      fresh();
      pushHistory({ date: Store.addDays(TODAY, -3) });
      eq(Store.streak(), 0);
    });

    it("weekWorkouts conta os treinos da semana corrente", () => {
      fresh();
      pushHistory({ date: TODAY });
      ok(Store.weekWorkouts() >= 1);
    });

    it("points cresce ao concluir treino", () => {
      fresh();
      eq(Store.points(), 0);
      pushHistory({ date: TODAY });
      eq(Store.points(), 115);
    });

    it("conquistas desbloqueiam com o progresso", () => {
      fresh();
      const before = Store.achievements().find((a) => a.id === "first");
      eq(before.done, false);
      pushHistory({ date: TODAY });
      const after = Store.achievements().find((a) => a.id === "first");
      eq(after.done, true);
      eq(after.pct, 100);
      ok(Store.achievements().length >= 6);
    });

    it("dailyScore chega a 100 com treino, dieta, proteína, água e esporte", () => {
      fresh();
      const g = Store.goals();
      pushHistory({ date: TODAY });
      Store.day(TODAY).meals.cafe.push({ id: "t1", name: "Teste", grams: 100, kcal: g.kcal, p: g.p, c: 0, f: 0 });
      Store.setWater(TODAY, g.water);
      Store.addSportLog({ sportId: "futebol", minutes: 45, intensity: "medio" });
      eq(Store.dailyScore(TODAY), 100);
    });

    it("dailyScore é baixo em um dia vazio", () => {
      fresh();
      eq(Store.dailyScore(TODAY), 0);
    });
  });

  /* ============================================================
     7. Competições
     ============================================================ */
  describe("Competições", () => {
    it("compMeta descreve cada tipo de liga", () => {
      eq(Store.compMeta("workouts").unit, "treinos");
      eq(Store.compMeta("volume").unit, "kg");
      eq(Store.compMeta("sports").unit, "min");
      eq(Store.compMeta("water").unit, "L");
      eq(Store.compMeta("desconhecido").unit, "treinos");
    });

    it("compMyValue conta apenas o período da competição", () => {
      fresh();
      const c = {
        id: "c-teste",
        type: "workouts",
        goal: 10,
        start: Store.addDays(TODAY, -2),
        end: Store.addDays(TODAY, 2),
        rivals: [],
        joined: true,
      };
      Store.state.competitions.push(c);
      pushHistory({ date: TODAY });
      pushHistory({ date: Store.addDays(TODAY, -1) });
      pushHistory({ date: Store.addDays(TODAY, -10) });
      eq(Store.compMyValue(c), 2);
    });

    it("compMyValue soma volume, minutos e litros", () => {
      fresh();
      const base = { start: Store.addDays(TODAY, -1), end: Store.addDays(TODAY, 1), rivals: [], joined: true };
      pushHistory({ date: TODAY, volume: 1200 });
      pushHistory({ date: TODAY, volume: 800 });
      Store.addSportLog({ sportId: "futebol", minutes: 30 });
      Store.setWater(TODAY, 1500);
      eq(Store.compMyValue(Object.assign({ type: "volume" }, base)), 2000);
      eq(Store.compMyValue(Object.assign({ type: "sports" }, base)), 30);
      eq(Store.compMyValue(Object.assign({ type: "water" }, base)), 1.5);
    });

    it("compLeaderboard inclui você e ordena por valor", () => {
      fresh();
      const c = Store.createCompetition({ title: "Liga de teste", type: "workouts", goal: 20, days: 10 });
      const board = Store.compLeaderboard(c);
      eq(board.rows.length, c.rivals.length + 1);
      ok(board.me && board.me.me, "você deve aparecer no ranking");
      for (let i = 1; i < board.rows.length; i++) {
        ok(board.rows[i - 1].value >= board.rows[i].value, "ranking fora de ordem");
      }
      eq(board.rows[0].rank, 1);
    });

    it("createCompetition cria 6 rivais e entra automaticamente", () => {
      fresh();
      const c = Store.createCompetition({ title: "Minha liga", type: "sports", goal: 300, days: 15 });
      eq(c.rivals.length, 6);
      eq(c.joined, true);
      eq(c.createdByMe, true);
      eq(Store.state.competitions[0].id, c.id);
      eq(Store.compDaysLeft(c), 16);
    });

    it("join e leave controlam a participação", () => {
      fresh();
      const c = Store.createCompetition({ title: "Liga", type: "workouts", goal: 10, days: 5 });
      Store.leaveCompetition(c.id);
      eq(Store.findCompetition(c.id).joined, false);
      Store.joinCompetition(c.id);
      eq(Store.findCompetition(c.id).joined, true);
      eq(Store.compLeaderboard(Store.findCompetition(c.id)).me.value, 0);
    });

    it("deleteCompetition remove a liga", () => {
      fresh();
      const c = Store.createCompetition({ title: "Liga", type: "workouts", goal: 10, days: 5 });
      Store.deleteCompetition(c.id);
      eq(Store.findCompetition(c.id), null);
    });
  });

  /* ============================================================
     8. Esportes e quadras
     ============================================================ */
  describe("Esportes e quadras", () => {
    it("addSportLog calcula kcal por peso, tempo e intensidade", () => {
      fresh();
      const sport = Store.sportById("futebol");
      const entry = Store.addSportLog({ sportId: "futebol", minutes: 60, intensity: "intenso" });
      const expected = Math.round(sport.kpm * ((Store.currentWeight() || 75) / 75) * 60 * 1.25);
      eq(entry.kcal, expected);
      eq(Store.burnedOn(TODAY), expected);
    });

    it("intensidade leve queima menos que intensa", () => {
      fresh();
      const leve = Store.addSportLog({ sportId: "corrida", minutes: 30, intensity: "leve" });
      const intenso = Store.addSportLog({ sportId: "corrida", minutes: 30, intensity: "intenso" });
      ok(intenso.kcal > leve.kcal, "intenso deve queimar mais");
    });

    it("addSportLog limita RPE entre 0 e 5 e normaliza minutos", () => {
      fresh();
      const entry = Store.addSportLog({ sportId: "tenis", minutes: -10, rpe: 9, intensity: "medio" });
      eq(entry.minutes, 1);
      eq(entry.rpe, 5);
    });

    it("sportsWeek resume a última semana", () => {
      fresh();
      Store.addSportLog({ sportId: "basquete", minutes: 40, intensity: "medio" });
      Store.addSportLog({ sportId: "volei", minutes: 20, intensity: "medio", date: Store.addDays(TODAY, -30) });
      const week = Store.sportsWeek();
      eq(week.count, 1);
      eq(week.minutes, 40);
      ok(week.kcal > 0);
    });

    it("agendamento bloqueia horários ocupados", () => {
      fresh();
      const b = Store.addBooking({ courtId: "q-society", date: TODAY, time: "19:00", hours: 2, players: 10 });
      ok(b && b.id, "reserva deve ser criada");
      eq(b.hours, 2);
      eq(Store.isSlotTaken("q-society", TODAY, "19:00"), true);
      eq(Store.addBooking({ courtId: "q-society", date: TODAY, time: "19:00" }), null);
      eq(Store.isSlotTaken("q-society", TODAY, "20:00"), false);
    });

    it("cancelBooking libera o horário", () => {
      fresh();
      const b = Store.addBooking({ courtId: "q-tenis", date: TODAY, time: "08:00" });
      Store.cancelBooking(b.id);
      eq(Store.isSlotTaken("q-tenis", TODAY, "08:00"), false);
      ok(Store.addBooking({ courtId: "q-tenis", date: TODAY, time: "08:00" }));
    });

    it("bookingsOn ordena por horário", () => {
      fresh();
      Store.addBooking({ courtId: "q-basquete", date: TODAY, time: "20:00" });
      Store.addBooking({ courtId: "q-society", date: TODAY, time: "08:00" });
      const list = Store.bookingsOn(TODAY);
      eq(list.length, 2);
      eq(list[0].time, "08:00");
      eq(Store.upcomingBookings().length, 2);
    });
  });

  /* ============================================================
     9. Dados e exportação
     ============================================================ */
  describe("Dados e exportação", () => {
    it("exportCSV de treinos gera cabeçalho e linhas", () => {
      fresh();
      pushHistory({ name: "Ficha A", setsDone: 12, volume: 1500 });
      const csv = Store.exportCSV("treinos");
      ok(csv.indexOf("Data;Treino;Duracao (min);Series;Volume (kg)") === 0, "cabeçalho inesperado");
      eq(csv.split("\r\n").length, 2);
      ok(csv.indexOf("Ficha A") > -1);
    });

    it("exportCSV de refeições lista todos os alimentos", () => {
      fresh();
      Store.addFood(TODAY, "cafe", FOODS[0], 100);
      Store.addFood(TODAY, "almoco", FOODS[1], 150);
      const csv = Store.exportCSV("refeicoes");
      eq(csv.split("\r\n").length, 3);
      ok(csv.indexOf("Proteina (g)") > -1);
    });

    it("exportCSV escapa células com ponto e vírgula", () => {
      fresh();
      pushHistory({ name: "Treino; especial" });
      ok(Store.exportCSV("treinos").indexOf('"Treino; especial"') > -1);
    });

    it("exportCSV devolve vazio para tipo desconhecido", () => {
      fresh();
      eq(Store.exportCSV("inexistente"), "");
    });

    it("exportJSON e importJSON preservam os dados", () => {
      fresh();
      Store.state.profile.name = "Gabriel";
      Store.addWeight(81.2);
      const json = Store.exportJSON();
      Store.reset();
      ok(Store.state.profile.name !== "Gabriel");
      Store.importJSON(json);
      eq(Store.state.profile.name, "Gabriel");
      eq(Store.currentWeight(), 81.2);
    });

    it("importJSON rejeita arquivos inválidos", () => {
      fresh();
      let threw = false;
      try {
        Store.importJSON('{"foo":1}');
      } catch (e) {
        threw = true;
      }
      ok(threw, "deveria recusar objeto sem perfil");
    });

    it("reset restaura o estado padrão", () => {
      fresh();
      pushHistory();
      Store.addWeight(90);
      Store.reset();
      eq(Store.state.history.length, 0);
      eq(Store.state.weightLog.length, 0);
      eq(Store.state.profile.name, "Atleta");
      eq(Store.state.workouts.length, 3);
    });

    it("persiste e recarrega o estado do armazenamento", () => {
      fresh();
      Store.state.profile.name = "Persistente";
      Store.addFood(TODAY, "cafe", FOODS[0], 100);
      Store.load();
      eq(Store.state.profile.name, "Persistente");
      eq(Store.dayTotals(TODAY).kcal, Math.round(FOODS[0].kcal));
    });

    it("migra dados antigos da chave arenafit", () => {
      const previous = localStorage.getItem("arenafit.state.v1");
      localStorage.removeItem(TEST_KEY);
      localStorage.setItem("arenafit.state.v1", JSON.stringify({ profile: { name: "Legado", age: 42 } }));
      try {
        Store.load();
        eq(Store.state.profile.name, "Legado");
        eq(Store.state.profile.age, 42);
        ok(localStorage.getItem(TEST_KEY), "estado migrado deve ser salvo na chave nova");
      } finally {
        if (previous === null) localStorage.removeItem("arenafit.state.v1");
        else localStorage.setItem("arenafit.state.v1", previous);
      }
    }, { skipReset: true });

    it("renomeia competições antigas 'Rei do Volume'", () => {
      fresh();
      const raw = JSON.parse(Store.exportJSON());
      raw.competitions = [
        { id: "c-antiga", title: "Rei do Volume", type: "volume", goal: 1000, start: TODAY, end: Store.addDays(TODAY, 5), joined: true, rivals: [] },
      ];
      localStorage.setItem(TEST_KEY, JSON.stringify(raw));
      Store.load();
      eq(Store.findCompetition("c-antiga").title, "Desafio de Carga");
    });
  });

  /* ============================================================
     10. Coach IA
     ============================================================ */
  describe("Coach IA", () => {
    function setWorkoutToday() {
      const w = {
        id: "w-teste",
        name: "Ficha Teste",
        days: [Store.weekdayId(TODAY)],
        createdAt: Date.now(),
        exercises: [{ exId: "supino-reto-barra", sets: 3, reps: 10, weight: 30 }],
      };
      Store.state.workouts = [w];
      return w;
    }

    it("reconhece a intenção de cada pergunta", () => {
      eq(Coach.detect("oi, tudo bem?").id, "greeting");
      eq(Coach.detect("o que eu treino hoje?").id, "today");
      eq(Coach.detect("quanto falta de calorias?").id, "calories");
      eq(Coach.detect("quantos gramas de proteína faltam").id, "protein");
      eq(Coach.detect("quanto de água devo beber").id, "water");
      eq(Coach.detect("qual carga usar no supino?").id, "load");
      eq(Coach.detect("como executar o agachamento").id, "howto");
      eq(Coach.detect("quero trocar o leg press").id, "swap");
      eq(Coach.detect("monta um treino pra mim").id, "plan");
      eq(Coach.detect("resumo da semana").id, "week");
      eq(Coach.detect("como está a liga?").id, "liga");
      eq(Coach.detect("tem quadra livre?").id, "court");
      eq(Coach.detect("receita de bolo").id, "fallback");
    });

    it("responde o treino do dia com a ficha e ação de iniciar", () => {
      fresh();
      setWorkoutToday();
      const r = Coach.reply("o que treino hoje?");
      eq(r.intent, "today");
      ok(r.text.indexOf("Ficha Teste") > -1, "deve citar a ficha");
      eq(r.actions[0].start, "w-teste");
      ok(r.chips.length > 0);
    });

    it("calcula as calorias restantes com os dados do dia", () => {
      fresh();
      Store.day(TODAY).meals.cafe.push({ id: "t1", name: "Teste", grams: 100, kcal: 1000, p: 100, c: 0, f: 0 });
      const r = Coach.reply("quanto falta de calorias?");
      eq(r.intent, "calories");
      ok(r.text.indexOf("1.032") > -1, "restante calculado: " + r.text);
    });

    it("calcula a proteína que falta", () => {
      fresh();
      Store.day(TODAY).meals.cafe.push({ id: "t1", name: "Teste", grams: 100, kcal: 500, p: 100, c: 0, f: 0 });
      const r = Coach.reply("quanto falta de proteína?");
      eq(r.intent, "protein");
      ok(r.text.indexOf("56") > -1, "faltam 56 g, texto: " + r.text);
    });

    it("informa a água restante em ml e copos", () => {
      fresh();
      Store.setWater(TODAY, 1000);
      const r = Coach.reply("quanto de água devo beber?");
      eq(r.intent, "water");
      ok(r.text.indexOf("1.750") > -1, "faltam 1.750 ml: " + r.text);
      ok(/copo/i.test(r.text));
    });

    it("sugere progressão de 2,5 kg quando o exercício foi completo", () => {
      fresh();
      pushHistory({
        date: Store.addDays(TODAY, -2),
        items: [{ exId: "supino-reto-barra", sets: 3, reps: 10, weight: 30, doneSets: 3 }],
      });
      const r = Coach.reply("qual carga usar no supino reto?");
      eq(r.intent, "load");
      ok(r.text.indexOf("32,5") > -1, "deveria sugerir 32,5 kg: " + r.text);
    });

    it("mantém a carga quando as séries não foram completas", () => {
      fresh();
      pushHistory({
        date: Store.addDays(TODAY, -2),
        items: [{ exId: "supino-reto-barra", sets: 3, reps: 10, weight: 30, doneSets: 1 }],
      });
      const r = Coach.reply("qual carga usar no supino reto?");
      ok(r.text.indexOf("30 kg") > -1, "deveria manter 30 kg: " + r.text);
      ok(/mantenha a carga/i.test(r.text));
    });

    it("explica a execução do exercício encontrado", () => {
      fresh();
      const r = Coach.reply("como executar supino reto com barra?");
      eq(r.intent, "howto");
      ok(r.text.indexOf("Supino reto com barra") > -1);
      ok(r.text.indexOf("1.") > -1, "deve listar passos");
    });

    it("sugere substitutos do mesmo grupo muscular", () => {
      fresh();
      const r = Coach.reply("quero substituir o supino reto com barra");
      eq(r.intent, "swap");
      ok(/peito/i.test(r.text));
      ok(r.text.indexOf("Crucifixo") > -1 || r.text.indexOf("Flexão") > -1 || r.text.indexOf("Crossover") > -1);
    });

    it("monta uma prévia de plano conforme o perfil", () => {
      fresh({ daysPerWeek: 4 });
      const r = Coach.reply("monta um treino pra mim");
      eq(r.intent, "plan");
      ok(r.text.indexOf("Ficha A") > -1);
      ok(r.text.indexOf("4 treinos") > -1);
    });

    it("resume a semana com treinos e esporte", () => {
      fresh();
      pushHistory({ date: TODAY });
      Store.addSportLog({ sportId: "futebol", minutes: 40, intensity: "medio" });
      const r = Coach.reply("resumo da semana");
      eq(r.intent, "week");
      ok(r.text.indexOf("Treinos: 1") > -1, r.text);
      ok(r.text.indexOf("40 min") > -1, r.text);
    });

    it("mostra evolução com peso, IMC e recordes", () => {
      fresh();
      Store.addWeight(80);
      const r = Coach.reply("como está meu progresso?");
      eq(r.intent, "progress");
      ok(r.text.indexOf("IMC") > -1);
      ok(r.text.indexOf("80") > -1);
    });

    it("mostra a posição na liga", () => {
      fresh();
      const c = Store.createCompetition({ title: "Liga de teste", type: "workouts", goal: 10, days: 5 });
      const r = Coach.reply("como está a liga?");
      eq(r.intent, "liga");
      ok(r.text.indexOf(c.title) > -1);
      ok(/posição/i.test(r.text));
    });

    it("encontra horários livres na quadra", () => {
      fresh();
      const r = Coach.reply("tem quadra livre?");
      eq(r.intent, "court");
      ok(/horários livres/i.test(r.text), r.text);
      ok(r.actions.some((a) => a.route === "esportes"));
    });

    it("estima o gasto calórico do esporte", () => {
      fresh();
      const r = Coach.reply("quantas calorias queimo jogando futebol 60 minutos?");
      eq(r.intent, "sport");
      ok(r.text.indexOf("562") > -1, "esperado 562 kcal: " + r.text);
    });

    it("persiste a conversa e as sugestões da última resposta", () => {
      fresh();
      Store.addCoachMessage("user", "oi");
      Store.addCoachMessage("coach", "Olá!", { chips: ["O que treino hoje?"], actions: [{ label: "Ver", route: "treinos" }] });
      eq(Store.coachMessages().length, 2);
      eq(Store.coachMessages()[1].chips[0], "O que treino hoje?");
      eq(Store.coachMessages()[1].actions[0].route, "treinos");
      Store.clearCoach();
      eq(Store.coachMessages().length, 0);
    });
  });

  /* ============================================================
     11. Fotos de exercício
     ============================================================ */
  describe("Fotos de exercício", () => {
    it("todo exercício tem uma foto mapeada em assets/ex", () => {
      const missing = EXERCISES.filter((e) => !EX_PHOTOS[e.id]).map((e) => e.id);
      eq(missing.length, 0, "sem foto: " + missing.join(", "));
      EXERCISES.forEach((e) => {
        eq(EX_PHOTOS[e.id], "assets/ex/" + e.id + ".jpg");
      });
    });

    it("as fotos são únicas por exercício", () => {
      const values = EXERCISES.map((e) => EX_PHOTOS[e.id]);
      eq(new Set(values).size, EXERCISES.length);
    });

    it("exercisePhoto devolve a foto e cai no grupo quando não há", () => {
      eq(exercisePhoto("leg-press"), "assets/ex/leg-press.jpg");
      eq(exercisePhoto(EXERCISES[0]), EX_PHOTOS[EXERCISES[0].id]);
      eq(exercisePhoto({ id: "nao-existe", group: "Costas" }), IMG.groups.Costas);
      eq(exercisePhoto({ id: "nao-existe" }), IMG.groups.Funcional);
    });

    it("fotos de terceiros têm crédito registrado", () => {
      const c = exercisePhotoCredit("burpee");
      ok(c && c.license && c.by && c.source, "crédito do burpee ausente");
      eq(exercisePhotoCredit("leg-press"), null);
    });
  });

  /* ============================================================
     12. IA avançada (LLM opcional, com chave do usuário)
     ============================================================ */
  describe("IA avançada (LLM)", () => {
    const AIKEY = "herafit.ai.v1";

    // salva e restaura a configuração real do usuário em volta do teste
    function withConfig(fn) {
      const prevRaw = localStorage.getItem(AIKEY);
      const prevCfg = AI.config();
      try {
        localStorage.removeItem(AIKEY);
        AI.clear();
        return fn();
      } finally {
        localStorage.removeItem(AIKEY);
        AI.clear();
        if (prevRaw) localStorage.setItem(AIKEY, prevRaw);
        if (prevCfg) AI.save(prevCfg);
      }
    }

    it("oferece provedores compatíveis com OpenAI", () => {
      const list = AI.providers();
      eq(list.length, 5);
      ok(list.every((p) => p.id && p.label), "todo provedor precisa de id e rótulo");
      ok(AI.provider("gemini").base.indexOf("/v1beta/openai") > -1, "Gemini usa o endpoint compatível");
      eq(AI.provider("nao-existe").id, "custom");
    });

    it("sem chave, a IA fica desligada e sem endpoint", () => {
      withConfig(() => {
        eq(AI.isConfigured(), false);
        eq(AI.isActive(), false);
        eq(AI.endpoint(), "");
        eq(AI.config(), null);
      });
    });

    it("salvar normaliza a configuração e monta o endpoint", () => {
      withConfig(() => {
        const cfg = AI.save({ provider: "gemini", key: "  AIzaTESTE123  ", model: "gemini-2.0-flash" });
        eq(cfg.key, "AIzaTESTE123");
        eq(AI.isConfigured(), true);
        eq(AI.isActive(), true);
        eq(
          AI.endpoint(),
          "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
        );
        AI.save({ provider: "custom", key: "k", model: "m", base: "http://localhost:11434/v1/" });
        eq(AI.endpoint(), "http://localhost:11434/v1/chat/completions");
      });
    });

    it("rejeita configuração incompleta", () => {
      withConfig(() => {
        let erro = "";
        try { AI.save({ provider: "groq", key: "", model: "llama" }); } catch (e) { erro = e.message; }
        ok(/chave/i.test(erro), "deveria exigir a chave, recebeu: " + erro);
        erro = "";
        try { AI.save({ provider: "custom", key: "k", model: "m", base: "sem-url" }); } catch (e) { erro = e.message; }
        ok(/URL base/i.test(erro), "deveria exigir URL base, recebeu: " + erro);
        eq(AI.isConfigured(), false);
      });
    });

    it("desliga e religa o modo sem apagar a chave", () => {
      withConfig(() => {
        AI.save({ provider: "groq", key: "gsk_abcdefgh", model: "llama-3.3-70b-versatile" });
        AI.setMode("local");
        eq(AI.isConfigured(), true);
        eq(AI.isActive(), false);
        AI.setMode("ai");
        eq(AI.isActive(), true);
      });
    });

    it("mascara a chave na interface", () => {
      eq(AI.maskedKey("sk-1234567890abcd"), "••••••abcd");
      eq(AI.maskedKey("curta"), "••••");
      eq(AI.maskedKey(""), "••••");
    });

    it("o retrato dos dados traz perfil, metas, hoje e treino", () => {
      const s = AI.snapshot();
      eq(s.data, TODAY);
      eq(s.perfil.nome, "Atleta");
      eq(s.perfil.idade, 28);
      ok(s.metas.kcal > 0, "meta calórica deve ser positiva");
      ok(typeof s.hoje.faltaKcal === "number", "faltaKcal deve ser numérico");
      ok(s.treinoDeHoje === null || Array.isArray(s.treinoDeHoje.exercicios), "treino do dia inválido");
      ok(Array.isArray(s.liga), "liga deve ser lista");
      ok(s.quadras.length >= 4, "deve listar as quadras");
    });

    it("o prompt do sistema leva os dados e as regras de segurança", () => {
      const p = AI.systemPrompt();
      ok(p.indexOf("HeraFit Coach") > -1, "persona ausente");
      ok(p.indexOf("DADOS DO USUÁRIO") > -1, "dados ausentes");
      ok(p.indexOf('"perfil"') > -1, "JSON do perfil ausente");
      ok(/profissional de saúde/i.test(p), "aviso de segurança ausente");
      ok(/português do Brasil/i.test(p), "idioma ausente");
    });

    it("ferramentas consultam exercícios e calculam alimentos", () => {
      const ex = JSON.parse(AI.runTool("buscar_exercicio", { termo: "supino" }));
      ok(ex.length > 0 && ex[0].execucao.length > 0, "busca de exercício vazia");
      eq(ex[0].grupo, "Peito");

      const food = JSON.parse(AI.runTool("calcular_alimento", { alimento: "frango", gramas: 200 }));
      eq(food.alimento, "Frango grelhado (peito)");
      eq(food.gramas, 200);
      eq(food.kcal, 330);

      const dados = JSON.parse(AI.runTool("consultar_dados", { secao: "metas" }));
      ok(dados.kcal > 0, "seção metas deveria devolver a meta calórica");

      const plano = JSON.parse(AI.runTool("montar_treino", { dias: 3, local: "casa" }));
      eq(plano.length, 3);
      ok(plano.every((f) => f.exercicios.length <= 6), "ficha com mais de 6 exercícios");

      const erro = JSON.parse(AI.runTool("ferramenta_inexistente", {}));
      ok(/desconhecida/i.test(erro.erro), "ferramenta desconhecida deveria retornar erro");
    });

    it("tem as quatro ferramentas declaradas para o modelo", () => {
      const nomes = AI.tools.map((t) => t.function.name);
      eq(nomes.join(","), "consultar_dados,buscar_exercicio,calcular_alimento,montar_treino");
      ok(AI.tools.every((t) => t.type === "function" && t.function.parameters), "esquema inválido");
    });

    it("as sugestões de modelo incluem o padrão do provedor", () => {
      AI.providers().forEach((p) => {
        if (!p.models) return;
        ok(p.models.length > 0, p.id + " sem sugestões");
        ok(p.models.indexOf(p.model) > -1, p.id + ": padrão " + p.model + " fora das sugestões");
      });
      ok(AI.provider("gemini").models.length >= 2, "Gemini deveria sugerir mais de um modelo");
    });

    it("a versão da plateia usa a configuração da organização e trava a chave", () => {
      withConfig(() => {
        const cfg = AI.useProvided({ provider: "gemini", model: "gemini-3-flash-preview", key: "chave-da-organizacao" });
        ok(cfg && cfg.managed === true, "deveria marcar a configuração como gerenciada");
        eq(AI.isLocked(), true);
        eq(AI.isConfigured(), true);
        eq(AI.maskedKey(cfg.key), "••••••acao");
        eq(AI.endpoint(), "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");

        let erro = "";
        try { AI.save({ provider: "groq", key: "outra", model: "llama" }); } catch (e) { erro = e.message; }
        ok(/organização/i.test(erro), "salvar deveria ser bloqueado, recebeu: " + erro);

        AI.clear();
        eq(AI.isConfigured(), true, "desconectar não deveria derrubar a configuração gerenciada");

        AI.useProvided(null);
        eq(AI.isLocked(), false, "sem configuração fornecida, a IA volta ao normal");
        eq(AI.isConfigured(), false);
      });
    });

    it("sem chave fornecida, a versão da plateia fica no modo local", () => {
      withConfig(() => {
        eq(AI.useProvided(null), null);
        eq(AI.isLocked(), false);
        eq(AI.isConfigured(), false);
        eq(AI.useProvided({ provider: "gemini", model: "gemini-3-flash-preview", key: "" }), null);
        eq(AI.isConfigured(), false);
      });
    });
  });

  /* ============================================================
     13. Fotos de alimentos
     ============================================================ */
  describe("Fotos de alimentos", () => {
    it("todo alimento da base tem foto em assets/food", () => {
      const missing = FOODS.filter((f) => !FOOD_PHOTOS[f.id]).map((f) => f.id);
      eq(missing.length, 0, "sem foto: " + missing.join(", "));
      FOODS.forEach((f) => eq(FOOD_PHOTOS[f.id], "assets/food/" + f.id + ".jpg"));
    });

    it("as fotos são únicas por alimento", () => {
      const values = FOODS.map((f) => FOOD_PHOTOS[f.id]);
      eq(new Set(values).size, FOODS.length);
    });

    it("foodPhoto aceita objeto ou id e devolve null quando não há", () => {
      eq(foodPhoto("banana"), "assets/food/banana.jpg");
      eq(foodPhoto(FOODS[0]), FOOD_PHOTOS[FOODS[0].id]);
      eq(foodPhoto({ id: "alimento-custom", custom: true }), null);
      eq(foodPhoto("nao-existe"), null);
    });

    it("a base de alimentos usada pelo seletor é a mesma das fotos", () => {
      const base = FOODS.concat(Store.state.customFoods || []);
      const semFoto = base.filter((f) => !f.custom && !foodPhoto(f)).map((f) => f.id);
      eq(semFoto.length, 0, "sem foto: " + semFoto.join(", "));
    });
  });

  /* ============================================================
     Runner + render
     ============================================================ */
  function run() {
    const out = { total: 0, passed: 0, failed: 0, failures: [], suites: [], ms: 0, at: new Date().toISOString() };
    const started = (window.performance && performance.now()) || Date.now();

    SUITES.forEach((suite) => {
      const suiteResult = { name: suite.name, tests: [] };
      suite.tests.forEach((t) => {
        out.total++;
        try {
          if (!t.skipReset) fresh();
          t.fn();
          out.passed++;
          suiteResult.tests.push({ name: t.name, ok: true });
        } catch (e) {
          const message = e && e.message ? e.message : String(e);
          out.failed++;
          out.failures.push({ suite: suite.name, test: t.name, error: message });
          suiteResult.tests.push({ name: t.name, ok: false, error: message });
          if (window.console) console.error("[teste] " + suite.name + " › " + t.name, e);
        }
      });
      out.suites.push(suiteResult);
    });

    out.ms = Math.round(((window.performance && performance.now()) || Date.now()) - started);
    window.__TEST_RESULTS__ = out;

    try {
      localStorage.removeItem(TEST_KEY);
    } catch (e) {
      /* ignore */
    }

    render(out);
    return out;
  }

  const GLYPH = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    fail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render(out) {
    const results = document.getElementById("results");
    if (!results) return;

    document.getElementById("statTotal").textContent = out.total;
    document.getElementById("statPassed").textContent = out.passed;
    document.getElementById("statFailed").textContent = out.failed;
    document.getElementById("statMs").textContent = out.ms + " ms";
    const stamp = document.getElementById("stamp");
    if (stamp) stamp.textContent = "Executado em " + new Date(out.at).toLocaleString("pt-BR");

    let html = "";
    if (out.failures.length) {
      html +=
        '<div class="tests-suite" role="alert"><div class="tests-suite-head"><h2>Falhas</h2><span class="tests-suite-count">' +
        out.failures.length +
        "</span></div><ul class=\"tests-list\">";
      out.failures.forEach((f) => {
        html +=
          '<li class="tests-item fail"><span class="tests-badge">' +
          GLYPH.fail +
          '</span><div><span class="tests-name"><strong>' +
          esc(f.suite) +
          " › " +
          esc(f.test) +
          '</strong></span><code class="tests-error">' +
          esc(f.error) +
          "</code></div></li>";
      });
      html += "</ul></div>";
    }

    out.suites.forEach((suite) => {
      const passed = suite.tests.filter((t) => t.ok).length;
      html +=
        '<div class="tests-suite"><div class="tests-suite-head"><h2>' +
        esc(suite.name) +
        '</h2><span class="tests-suite-count">' +
        passed +
        "/" +
        suite.tests.length +
        '</span></div><ul class="tests-list">';
      suite.tests.forEach((t) => {
        html +=
          '<li class="tests-item ' +
          (t.ok ? "pass" : "fail") +
          '"><span class="tests-badge">' +
          (t.ok ? GLYPH.ok : GLYPH.fail) +
          '</span><div><span class="tests-name">' +
          esc(t.name) +
          "</span>" +
          (t.ok ? "" : '<code class="tests-error">' + esc(t.error) + "</code>") +
          "</div></li>";
      });      html += "</ul></div>";
    });

    results.innerHTML = html;
    const failedEl = document.getElementById("statFailed");
    if (failedEl && failedEl.parentElement) {
      failedEl.parentElement.classList.toggle("has-failures", out.failed > 0);
    }
  }

  window.runHeraFitTests = run;

  function boot() {
    run();
    const btn = document.getElementById("runTests");
    if (btn) btn.addEventListener("click", run);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
