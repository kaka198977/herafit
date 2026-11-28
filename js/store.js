/* ============================================================
   HeraFit — Store: estado, cálculos e persistência (localStorage)
   ============================================================ */

const Store = (function () {
  const KEY = (typeof HERAFIT_STORAGE_KEY !== "undefined" && HERAFIT_STORAGE_KEY) || "herafit.state.v1";
  const LEGACY_KEY = "arenafit.state.v1";
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function seedWorkouts() {
    return [
      {
        id: "ficha-a",
        name: "Ficha A · Peito, Ombro e Tríceps",
        days: ["seg", "qui"],
        createdAt: Date.now(),
        exercises: [
          { exId: "supino-reto-barra", sets: 4, reps: 10, weight: 30 },
          { exId: "supino-inclinado-halteres", sets: 3, reps: 12, weight: 14 },
          { exId: "crucifixo-maquina", sets: 3, reps: 12, weight: 25 },
          { exId: "desenvolvimento-halteres", sets: 3, reps: 12, weight: 12 },
          { exId: "eleicao-lateral", sets: 3, reps: 15, weight: 6 },
          { exId: "triceps-pulley", sets: 3, reps: 15, weight: 20 },
        ],
      },
      {
        id: "ficha-b",
        name: "Ficha B · Costas e Bíceps",
        days: ["ter", "sex"],
        createdAt: Date.now(),
        exercises: [
          { exId: "puxada-frontal", sets: 4, reps: 10, weight: 35 },
          { exId: "remada-baixa", sets: 3, reps: 12, weight: 30 },
          { exId: "remada-curvada", sets: 3, reps: 10, weight: 25 },
          { exId: "pulldown", sets: 3, reps: 12, weight: 15 },
          { exId: "rosca-direta", sets: 3, reps: 12, weight: 15 },
          { exId: "rosca-martelo", sets: 3, reps: 12, weight: 8 },
        ],
      },
      {
        id: "ficha-c",
        name: "Ficha C · Pernas e Glúteos",
        days: ["qua", "sab"],
        createdAt: Date.now(),
        exercises: [
          { exId: "agachamento-livre", sets: 4, reps: 10, weight: 30 },
          { exId: "leg-press", sets: 3, reps: 12, weight: 60 },
          { exId: "cadeira-extensora", sets: 3, reps: 15, weight: 25 },
          { exId: "cadeira-flexora", sets: 3, reps: 15, weight: 20 },
          { exId: "hip-thrust", sets: 3, reps: 12, weight: 30 },
          { exId: "panturrilha-em-pe", sets: 4, reps: 15, weight: 40 },
        ],
      },
    ];
  }

  const RIVAL_NAMES = [
    "Ana Lima", "Bruno Costa", "Carla Souza", "Diego Alves", "Eduarda Reis",
    "Felipe Rocha", "Gabriela Nunes", "Henrique Dias", "Isabela Melo", "João Prado",
    "Larissa Farias", "Marcos Vinícius", "Nina Castro", "Otávio Braga", "Paula Freitas",
    "Rafael Teixeira", "Sofia Martins", "Thiago Barros", "Vitor Hugo", "Yasmin Duarte",
  ];
  const RIVAL_COLORS = ["#c9f538", "#38bdf8", "#f472b6", "#f5b544", "#34d399", "#a78bfa", "#fb923c", "#22d3ee"];

  function compMeta(type) {
    const map = {
      workouts: { label: "Treinos concluídos", unit: "treinos", goal: 20, step: 1 },
      volume: { label: "Volume levantado", unit: "kg", goal: 60000, step: 1000 },
      sports: { label: "Minutos de esporte", unit: "min", goal: 600, step: 30 },
      water: { label: "Litros de água", unit: "L", goal: 70, step: 1 },
    };
    return map[type] || map.workouts;
  }

  function seedRivals(type, count) {
    const ranges = {
      workouts: [0.5, 1.15],
      volume: [1500, 3600],
      sports: [18, 55],
      water: [1.7, 3.4],
    };
    const range = ranges[type] || ranges.workouts;
    const lo = range[0];
    const hi = range[1];
    const names = RIVAL_NAMES.slice().sort(() => Math.random() - 0.5).slice(0, count);
    return names.map((name, i) => {
      const rate = +(lo + Math.random() * (hi - lo)).toFixed(2);
      return {
        id: "r-" + uid(),
        name,
        rate,
        offset: Math.round(Math.random() * rate * 2),
        color: RIVAL_COLORS[i % RIVAL_COLORS.length],
      };
    });
  }

  function seedCompetitions() {
    const t = dateKey(new Date());
    return [
      {
        id: "c-desafio",
        title: "Desafio 30 Dias",
        desc: "Quem somar mais treinos até o fim do período sobe no pódio da Liga.",
        type: "workouts",
        goal: 20,
        start: addDays(t, -8),
        end: addDays(t, 22),
        joined: true,
        createdAt: Date.now(),
        rivals: seedRivals("workouts", 6),
      },
      {
        id: "c-volume",
        title: "Desafio de Carga",
        desc: "Quem levantar mais carga (kg) nos treinos até o fim do período.",
        type: "volume",
        goal: 60000,
        start: addDays(t, -5),
        end: addDays(t, 25),
        joined: false,
        createdAt: Date.now(),
        rivals: seedRivals("volume", 6),
      },
      {
        id: "c-agua",
        title: "Hidratação em Alta",
        desc: "Beba seus litros diários e suba no ranking.",
        type: "water",
        goal: 70,
        start: addDays(t, -3),
        end: addDays(t, 11),
        joined: false,
        createdAt: Date.now(),
        rivals: seedRivals("water", 6),
      },
    ];
  }

  function defaultState() {
    return {
      version: 2,
      profile: {
        name: "Atleta",
        sex: "m",
        age: 28,
        heightCm: 175,
        weightKg: 78,
        goal: "cut",
        activity: 1.375,
        waterGoalMl: 3000,
        autoGoals: true,
        level: "iniciante",
        equipment: "academia",
        daysPerWeek: 3,
        onboarded: false,
        override: { kcal: 2000, p: 150, c: 200, f: 60 },
      },
      workouts: seedWorkouts(),
      activeSession: null,
      days: {},
      weightLog: [],
      measurements: [],
      photos: [],
      history: [],
      customFoods: [],
      favoriteFoods: [],
      sportsLog: [],
      bookings: [],
      competitions: seedCompetitions(),
      coach: { messages: [] },
    };
  }

  /* ---------- load / save ---------- */
  let state = defaultState();

  function load() {
    try {
      let raw = localStorage.getItem(KEY);
      if (!raw) {
        const legacy = localStorage.getItem(LEGACY_KEY);
        if (!legacy) {
          save();
          return;
        }
        raw = legacy;
        try { localStorage.setItem(KEY, legacy); } catch (e) { /* ignore */ }
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      const base = defaultState();
      state = Object.assign(base, parsed);
      state.profile = Object.assign(base.profile, parsed.profile || {});
      state.customFoods = Array.isArray(parsed.customFoods) ? parsed.customFoods : [];
      state.favoriteFoods = Array.isArray(parsed.favoriteFoods) ? parsed.favoriteFoods : [];
      state.days = parsed.days || {};
      state.history = Array.isArray(parsed.history) ? parsed.history : [];
      state.weightLog = Array.isArray(parsed.weightLog) ? parsed.weightLog : [];
      state.measurements = Array.isArray(parsed.measurements) ? parsed.measurements : [];
      state.photos = Array.isArray(parsed.photos) ? parsed.photos : [];
      state.sportsLog = Array.isArray(parsed.sportsLog) ? parsed.sportsLog : [];
      state.bookings = Array.isArray(parsed.bookings) ? parsed.bookings : [];
      state.coach = parsed.coach && Array.isArray(parsed.coach.messages) ? parsed.coach : { messages: [] };
      state.competitions = Array.isArray(parsed.competitions) && parsed.competitions.length
        ? parsed.competitions
        : seedCompetitions();
      state.workouts = Array.isArray(parsed.workouts) && parsed.workouts.length ? parsed.workouts : defaultState().workouts;

      let migrated = false;
      state.competitions.forEach((c) => {
        if (c.title === "Rei do Volume") {
          c.title = "Desafio de Carga";
          migrated = true;
        }
        if (!Array.isArray(c.rivals)) c.rivals = [];
      });
      if (migrated) save();
    } catch (e) {
      console.warn("Falha ao carregar dados:", e);
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn("Falha ao salvar (armazenamento cheio?):", e);
      return false;
    }
  }

  function reset() {
    state = defaultState();
    save();
  }

  /* ---------- helpers ---------- */
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function dateKey(d) {
    const x = d instanceof Date ? d : new Date();
    return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  }

  function parseKey(key) {
    const [y, m, d] = String(key).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function addDays(key, n) {
    const d = parseKey(key);
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }

  function daysBetween(a, b) {
    return Math.round((parseKey(b) - parseKey(a)) / 86400000);
  }

  function weekdayId(key) {
    return WEEKDAY_BY_JS_DAY[parseKey(key).getDay()];
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- body / goals ---------- */
  function bmr(profile) {
    const p = profile || state.profile;
    const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
    return Math.round(p.sex === "f" ? base - 161 : base + 5);
  }

  function tdee(profile) {
    const p = profile || state.profile;
    return Math.round(bmr(p) * (p.activity || 1.375));
  }

  function autoGoals() {
    const p = state.profile;
    const t = tdee(p);
    const kcal = Math.round(t * (p.goal === "cut" ? 0.85 : p.goal === "bulk" ? 1.1 : 1));
    const pPerKg = p.goal === "cut" ? 2.0 : p.goal === "bulk" ? 1.8 : 1.6;
    const protein = Math.round(p.weightKg * pPerKg);
    const fat = Math.round((kcal * 0.25) / 9);
    const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    const water = Math.max(2000, Math.round((p.weightKg * 35) / 250) * 250);
    return { kcal, p: protein, c: carbs, f: fat, water, tdee: t, bmr: bmr(p) };
  }

  function goals() {
    if (state.profile.autoGoals === false) {
      const o = state.profile.override || {};
      const g = autoGoals();
      return {
        kcal: Number(o.kcal) || g.kcal,
        p: Number(o.p) || g.p,
        c: Number(o.c) || g.c,
        f: Number(o.f) || g.f,
        water: g.water,
        tdee: g.tdee,
        bmr: g.bmr,
      };
    }
    return autoGoals();
  }

  /* ---------- day logs ---------- */
  function day(key) {
    const k = key || dateKey(new Date());
    if (!state.days[k]) {
      state.days[k] = {
        meals: { cafe: [], almoco: [], lanche: [], janta: [] },
        water: 0,
      };
    }
    const d = state.days[k];
    d.meals = d.meals || {};
    MEALS.forEach((m) => { if (!Array.isArray(d.meals[m.id])) d.meals[m.id] = []; });
    d.water = Number(d.water) || 0;
    return d;
  }

  function mealTotals(entries) {
    return (entries || []).reduce(
      (acc, e) => {
        acc.kcal += e.kcal || 0;
        acc.p += e.p || 0;
        acc.c += e.c || 0;
        acc.f += e.f || 0;
        return acc;
      },
      { kcal: 0, p: 0, c: 0, f: 0 }
    );
  }

  function dayTotals(key) {
    const d = day(key);
    const totals = { kcal: 0, p: 0, c: 0, f: 0 };
    MEALS.forEach((m) => {
      const t = mealTotals(d.meals[m.id]);
      totals.kcal += t.kcal; totals.p += t.p; totals.c += t.c; totals.f += t.f;
    });
    return totals;
  }

  function findFood(id) {
    return FOODS.find((f) => f.id === id) || state.customFoods.find((f) => f.id === id) || null;
  }

  function addFood(key, mealId, food, grams) {
    const g = Math.max(1, Number(grams) || 100);
    const factor = g / 100;
    const entry = {
      id: uid(),
      foodId: food.id,
      name: food.name,
      grams: Math.round(g),
      kcal: Math.round(food.kcal * factor),
      p: +(food.p * factor).toFixed(1),
      c: +(food.c * factor).toFixed(1),
      f: +(food.f * factor).toFixed(1),
    };
    day(key).meals[mealId].push(entry);
    save();
    return entry;
  }

  function removeFood(key, mealId, entryId) {
    const d = day(key);
    d.meals[mealId] = d.meals[mealId].filter((e) => e.id !== entryId);
    save();
  }

  function addWater(key, ml) {
    const d = day(key);
    d.water = Math.max(0, d.water + ml);
    save();
    return d.water;
  }

  function setWater(key, ml) {
    const d = day(key);
    d.water = Math.max(0, Number(ml) || 0);
    save();
  }

  function addCustomFood(data) {
    const food = {
      id: "custom-" + uid(),
      name: String(data.name || "Alimento").trim(),
      cat: String(data.cat || "Meus alimentos"),
      kcal: Math.max(0, Number(data.kcal) || 0),
      p: Math.max(0, Number(data.p) || 0),
      c: Math.max(0, Number(data.c) || 0),
      f: Math.max(0, Number(data.f) || 0),
      serving: Math.max(1, Number(data.serving) || 100),
      custom: true,
    };
    state.customFoods.push(food);
    save();
    return food;
  }

  /* ---------- favoritos / recentes / copiar dia ---------- */
  function isFavorite(foodId) {
    return state.favoriteFoods.includes(foodId);
  }

  function toggleFavorite(foodId) {
    if (isFavorite(foodId)) state.favoriteFoods = state.favoriteFoods.filter((id) => id !== foodId);
    else state.favoriteFoods.push(foodId);
    save();
    return isFavorite(foodId);
  }

  function foodUsage() {
    const map = {};
    const cutoff = addDays(dateKey(new Date()), -30);
    Object.keys(state.days).forEach((k) => {
      if (k < cutoff) return;
      const d = state.days[k];
      MEALS.forEach((m) => {
        (d.meals[m.id] || []).forEach((e) => {
          if (e.foodId) map[e.foodId] = (map[e.foodId] || 0) + 1;
        });
      });
    });
    return map;
  }

  function recentFoods(limit) {
    const usage = foodUsage();
    return Object.keys(usage)
      .sort((a, b) => usage[b] - usage[a])
      .map((id) => findFood(id))
      .filter(Boolean)
      .slice(0, limit || 12);
  }

  function copyDay(fromKey, toKey) {
    const src = state.days[fromKey];
    if (!src) return 0;
    const dst = day(toKey);
    let count = 0;
    MEALS.forEach((m) => {
      (src.meals[m.id] || []).forEach((e) => {
        dst.meals[m.id].push(Object.assign({}, e, { id: uid() }));
        count++;
      });
    });
    save();
    return count;
  }

  function clearDay(key) {
    state.days[key] = {
      meals: { cafe: [], almoco: [], lanche: [], janta: [] },
      water: 0,
    };
    save();
  }

  /* ---------- workouts ---------- */
  function findWorkout(id) {
    return state.workouts.find((w) => w.id === id) || null;
  }

  function findExercise(id) {
    return EXERCISES.find((e) => e.id === id) || null;
  }

  function planFor(key) {
    const wd = weekdayId(key);
    return state.workouts.filter((w) => (w.days || []).includes(wd));
  }

  function totalSets(workout) {
    return (workout.exercises || []).reduce((n, e) => n + (Number(e.sets) || 0), 0);
  }

  function estimateMinutes(workout) {
    const sets = totalSets(workout);
    return Math.max(15, Math.round(sets * 2.4 + 8));
  }

  function saveWorkout(workout) {
    const idx = state.workouts.findIndex((w) => w.id === workout.id);
    if (idx >= 0) state.workouts[idx] = workout;
    else state.workouts.push(workout);
    save();
  }

  function deleteWorkout(id) {
    state.workouts = state.workouts.filter((w) => w.id !== id);
    if (state.activeSession && state.activeSession.workoutId === id) state.activeSession = null;
    save();
  }

  /* ---------- session ---------- */
  function startSession(workoutId) {
    state.activeSession = { workoutId, startedAt: Date.now(), checks: {} };
    save();
  }

  function session() {
    return state.activeSession;
  }

  function toggleSet(exIdx, setIdx) {
    const s = state.activeSession;
    if (!s) return;
    const k = exIdx + "-" + setIdx;
    if (s.checks[k]) delete s.checks[k];
    else s.checks[k] = true;
    save();
  }

  function sessionStats() {
    const s = state.activeSession;
    const w = s ? findWorkout(s.workoutId) : null;
    if (!s || !w) return { total: 0, done: 0, volume: 0 };
    let done = 0;
    let volume = 0;
    (w.exercises || []).forEach((ex, i) => {
      for (let j = 0; j < (Number(ex.sets) || 0); j++) {
        if (s.checks[i + "-" + j]) {
          done++;
          volume += (Number(ex.weight) || 0) * (Number(ex.reps) || 0);
        }
      }
    });
    return { total: totalSets(w), done, volume: Math.round(volume) };
  }

  function finishSession() {
    const s = state.activeSession;
    if (!s) return null;
    const w = findWorkout(s.workoutId);
    const stats = sessionStats();
    const items = w
      ? (w.exercises || []).map((ex, i) => {
          let doneSets = 0;
          for (let j = 0; j < (Number(ex.sets) || 0); j++) if (s.checks[i + "-" + j]) doneSets++;
          return {
            exId: ex.exId,
            sets: Number(ex.sets) || 0,
            reps: Number(ex.reps) || 0,
            weight: Number(ex.weight) || 0,
            doneSets,
          };
        })
      : [];
    const entry = {
      id: uid(),
      date: dateKey(new Date()),
      workoutId: s.workoutId,
      name: w ? w.name : "Treino",
      durationSec: Math.max(1, Math.round((Date.now() - s.startedAt) / 1000)),
      setsDone: stats.done,
      volume: stats.volume,
      items,
      at: Date.now(),
    };
    state.history.unshift(entry);
    state.activeSession = null;
    save();
    return entry;
  }

  function cancelSession() {
    state.activeSession = null;
    save();
  }

  /* ---------- sobrecarga progressiva ---------- */
  function e1rm(weight, reps) {
    const w = Number(weight) || 0;
    const r = Math.max(1, Number(reps) || 1);
    return +(w * (1 + r / 30)).toFixed(1);
  }

  function lastExercise(exId) {
    for (let i = 0; i < state.history.length; i++) {
      const h = state.history[i];
      const it = (h.items || []).find((x) => x.exId === exId && x.doneSets > 0);
      if (it) return Object.assign({}, it, { date: h.date });
    }
    return null;
  }

  function exercisePR(exId) {
    let best = null;
    state.history.forEach((h) => {
      (h.items || []).forEach((it) => {
        if (it.exId !== exId || !it.doneSets || !(it.weight > 0)) return;
        const e = e1rm(it.weight, it.reps);
        if (!best || e > best.e1rm) {
          best = { exId, weight: it.weight, reps: it.reps, date: h.date, e1rm: e };
        }
      });
    });
    return best;
  }

  function applyProgression(entry) {
    if (!entry || !Array.isArray(entry.items)) return 0;
    const w = findWorkout(entry.workoutId);
    if (!w) return 0;
    let changed = 0;
    entry.items.forEach((it) => {
      if (it.doneSets >= it.sets && it.sets > 0 && it.weight > 0) {
        const ex = w.exercises.find((e) => e.exId === it.exId);
        if (ex) {
          ex.weight = +(Number(ex.weight) + 2.5).toFixed(1);
          changed++;
        }
      }
    });
    if (changed) save();
    return changed;
  }

  /* ---------- score do dia ---------- */
  function dailyScore(key) {
    const date = key || dateKey(new Date());
    const g = goals();
    const totals = dayTotals(date);
    const d = state.days[date] || { water: 0 };
    let score = 0;
    if (state.history.some((h) => h.date === date)) score += 30;
    const ratio = totals.kcal / (g.kcal || 1);
    if (ratio >= 0.85 && ratio <= 1.1) score += 25;
    else if (ratio >= 0.6) score += 12;
    if (totals.p >= g.p * 0.9) score += 20;
    else if (totals.p >= g.p * 0.6) score += 10;
    const wr = (d.water || 0) / (g.water || 1);
    if (wr >= 0.8) score += 15;
    else if (wr >= 0.4) score += 7;
    const sm = sportsOn(date).reduce((s, e) => s + (e.minutes || 0), 0);
    if (sm >= 30) score += 10;
    else if (sm > 0) score += 5;
    return Math.min(100, score);
  }

  /* ---------- gerador de plano ---------- */
  const LEVEL_RANK = { Iniciante: 1, "Intermediário": 2, "Avançado": 3 };
  const EQUIP_ALLOWED = {
    academia: null,
    casa: ["Peso corporal", "Halteres", "Corda", "Kettlebell", "Elástico"],
    livre: ["Peso corporal", "Corda"],
  };

  function equipAllowed(equipment, allowed) {
    if (!allowed) return true;
    return String(equipment || "")
      .split("/")
      .some((part) => allowed.includes(part.trim()));
  }
  const SPLITS = {
    1: [["Peito", "Costas", "Pernas", "Ombros", "Abdômen"]],
    2: [
      ["Peito", "Ombros", "Tríceps", "Abdômen"],
      ["Costas", "Bíceps", "Pernas", "Glúteos"],
    ],
    3: [
      ["Peito", "Ombros", "Tríceps"],
      ["Costas", "Bíceps", "Abdômen"],
      ["Pernas", "Glúteos", "Panturrilha"],
    ],
    4: [
      ["Peito", "Tríceps"],
      ["Costas", "Bíceps"],
      ["Pernas", "Glúteos"],
      ["Ombros", "Abdômen"],
    ],
    5: [["Peito", "Tríceps"], ["Costas", "Bíceps"], ["Pernas"], ["Ombros", "Abdômen"], ["Glúteos", "Panturrilha"]],
    6: [["Peito", "Tríceps"], ["Costas", "Bíceps"], ["Pernas"], ["Ombros"], ["Glúteos", "Panturrilha"], ["Abdômen", "Funcional"]],
  };
  const SPLIT_DAYS = {
    1: ["seg"],
    2: ["ter", "sex"],
    3: ["seg", "qua", "sex"],
    4: ["seg", "ter", "qui", "sex"],
    5: ["seg", "ter", "qua", "qui", "sex"],
    6: ["seg", "ter", "qua", "qui", "sex", "sab"],
  };

  function generatePlan(opts) {
    const o = opts || {};
    const days = Math.max(1, Math.min(6, Number(o.days) || 3));
    const goal = o.goal || state.profile.goal || "cut";
    const level = o.level || state.profile.level || "iniciante";
    const equipment = o.equipment || state.profile.equipment || "academia";
    const allowed = EQUIP_ALLOWED[equipment];
    const maxRank = LEVEL_RANK[level] || LEVEL_RANK[level && level[0].toUpperCase() + level.slice(1)] || 1;
    const scheme =
      goal === "cut"
        ? { sets: 3, reps: 15, weight: 0 }
        : goal === "bulk"
        ? { sets: 4, reps: 10, weight: 0 }
        : { sets: 3, reps: 12, weight: 0 };

    const split = SPLITS[days];
    const dayIds = SPLIT_DAYS[days];
    const letters = "ABCDEF";

    return split
      .map((groups, idx) => {
        const chosen = [];
        const addFrom = (group, limit, ignoreFilters) => {
          const pool = EXERCISES.filter((e) => {
            if (e.group !== group) return false;
            if (chosen.some((c) => c.id === e.id)) return false;
            if (!equipAllowed(e.equipment, allowed)) return false;
            if (ignoreFilters) return true;
            if (LEVEL_RANK[e.level] > maxRank) return false;
            return true;
          });
          const shuffled = pool.slice().sort(() => Math.random() - 0.5);
          shuffled.slice(0, limit).forEach((e) => {
            if (chosen.length < 6) chosen.push(e);
          });
        };

        const per = Math.max(2, Math.ceil(6 / groups.length));
        groups.forEach((g) => {
          if (chosen.length < 6) addFrom(g, Math.min(per, 6 - chosen.length), false);
        });
        if (chosen.length < 4) groups.forEach((g) => addFrom(g, 6, true));

        return {
          id: "w-" + uid(),
          name: `Ficha ${letters[idx]} · ${groups.slice(0, 3).join(", ")}`,
          days: [dayIds[idx]],
          createdAt: Date.now(),
          exercises: chosen.map((e) => ({ exId: e.id, sets: scheme.sets, reps: scheme.reps, weight: scheme.weight })),
        };
      })
      .filter((w) => w.exercises.length);
  }

  function applyGeneratedPlan(workouts, replace) {
    if (!Array.isArray(workouts) || !workouts.length) return state.workouts.length;
    if (replace) {
      state.workouts = workouts;
      state.activeSession = null;
    } else {
      state.workouts = state.workouts.concat(workouts);
    }
    save();
    return state.workouts.length;
  }

  /* ---------- dados de demonstração ---------- */
  function generateDemoData() {
    const today = dateKey(new Date());
    const count = { workouts: 0, meals: 0, sports: 0, weights: 0, measures: 0 };
    const foods = [
      "frango-peito", "arroz-branco", "feijao-carioca", "ovo", "banana", "aveia",
      "whey", "salmao", "batata-doce", "brocolis", "iogurte-grego", "pao-integral",
      "azeite", "mamao", "carne-patinho", "macarrao",
    ];

    for (let i = 55; i >= 0; i--) {
      const key = addDays(today, -i);

      if (i % 7 === 0) {
        const kg = +(state.profile.weightKg + (i / 55) * 2.2 + (Math.random() * 0.6 - 0.3)).toFixed(1);
        if (!state.weightLog.some((w) => w.date === key)) {
          state.weightLog.push({ date: key, kg });
          count.weights++;
        }
      }

      if (i % 2 === 0 && state.workouts.length && !state.history.some((h) => h.date === key)) {
        const w = state.workouts[Math.floor(Math.random() * state.workouts.length)];
        const items = w.exercises.map((ex) => {
          const base = ex.weight || 10 + Math.floor(Math.random() * 35);
          return {
            exId: ex.exId,
            sets: ex.sets,
            reps: ex.reps,
            weight: +(base * (0.92 + Math.random() * 0.22)).toFixed(1),
            doneSets: Math.max(0, ex.sets - Math.floor(Math.random() * 2)),
          };
        });
        const volume = Math.round(items.reduce((s, it) => s + it.weight * it.reps * it.doneSets, 0));
        const setsDone = items.reduce((s, it) => s + it.doneSets, 0);
        state.history.push({
          id: uid(),
          date: key,
          workoutId: w.id,
          name: w.name,
          durationSec: 2400 + Math.floor(Math.random() * 1500),
          setsDone,
          volume,
          items,
          at: Date.parse(key + "T18:00:00"),
        });
        count.workouts++;
      }

      if (i % 3 === 0 && !state.sportsLog.some((e) => e.date === key)) {
        const s = SPORTS[Math.floor(Math.random() * SPORTS.length)];
        const minutes = 30 + Math.floor(Math.random() * 60);
        state.sportsLog.push({
          id: uid(),
          date: key,
          sportId: s.id,
          minutes,
          intensity: "medio",
          kcal: Math.round(s.kpm * minutes),
          place: SPORT_PLACES[Math.floor(Math.random() * SPORT_PLACES.length)],
          distanceKm: 0,
          partners: 0,
          rpe: 3,
          notes: "",
        });
        count.sports++;
      }

      if (!state.days[key]) state.days[key] = { meals: { cafe: [], almoco: [], lanche: [], janta: [] }, water: 0 };
      const d = state.days[key];
      if (i % 4 !== 0 || i === 0) {
        [
          ["cafe", 2],
          ["almoco", 3],
          ["lanche", 1],
          ["janta", 2],
        ].forEach(([mealId, n]) => {
          if ((d.meals[mealId] || []).length) return;
          for (let k = 0; k < n; k++) {
            const food = FOODS.find((f) => f.id === foods[Math.floor(Math.random() * foods.length)]);
            if (!food) continue;
            const grams = [50, 80, 100, 120, 150, 200][Math.floor(Math.random() * 6)];
            const factor = grams / 100;
            d.meals[mealId].push({
              id: uid(),
              foodId: food.id,
              name: food.name,
              grams,
              kcal: Math.round(food.kcal * factor),
              p: +(food.p * factor).toFixed(1),
              c: +(food.c * factor).toFixed(1),
              f: +(food.f * factor).toFixed(1),
            });
            count.meals++;
          }
        });
      }
      if (!d.water) d.water = 1200 + Math.floor(Math.random() * 2000);

      if (i % 14 === 0 && !state.measurements.some((m) => m.date === key)) {
        state.measurements.push({
          date: key,
          chest: +(100 - Math.random() * 3).toFixed(1),
          waist: +(88 - (55 - i) * 0.04).toFixed(1),
          hip: +(98 - Math.random() * 2).toFixed(1),
          arm: +(34 + Math.random()).toFixed(1),
          thigh: +(58 + Math.random()).toFixed(1),
        });
        count.measures++;
      }
    }

    state.history.sort((a, b) => (a.date < b.date ? 1 : -1));
    state.sportsLog.sort((a, b) => (a.date < b.date ? 1 : -1));
    state.weightLog.sort((a, b) => (a.date < b.date ? -1 : 1));
    state.measurements.sort((a, b) => (a.date < b.date ? -1 : 1));
    save();
    return count;
  }

  /* ---------- CSV ---------- */
  function exportCSV(type) {
    const sep = ";";
    const cell = (v) => {
      const s = String(v == null ? "" : v);
      return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const build = (head, rows) => [head].concat(rows).map((r) => r.map(cell).join(sep)).join("\r\n");

    if (type === "treinos") {
      return build(
        ["Data", "Treino", "Duracao (min)", "Series", "Volume (kg)"],
        state.history.map((h) => [h.date, h.name, Math.round(h.durationSec / 60), h.setsDone, h.volume])
      );
    }
    if (type === "refeicoes") {
      const rows = [];
      Object.keys(state.days)
        .sort()
        .forEach((k) => {
          MEALS.forEach((m) => {
            (state.days[k].meals[m.id] || []).forEach((e) => {
              rows.push([k, m.name, e.name, e.grams, e.kcal, e.p, e.c, e.f]);
            });
          });
        });
      return build(["Data", "Refeicao", "Alimento", "Gramas", "Kcal", "Proteina (g)", "Carbo (g)", "Gordura (g)"], rows);
    }
    if (type === "peso") {
      return build(["Data", "Peso (kg)"], state.weightLog.map((w) => [w.date, w.kg]));
    }
    if (type === "agua") {
      return build(
        ["Data", "Agua (ml)"],
        Object.keys(state.days)
          .sort()
          .map((k) => [k, state.days[k].water || 0])
      );
    }
    if (type === "esportes") {
      return build(
        ["Data", "Esporte", "Minutos", "Kcal", "Local", "RPE"],
        state.sportsLog.map((e) => [e.date, (sportById(e.sportId) || {}).name || e.sportId, e.minutes, e.kcal, e.place || "", e.rpe || ""])
      );
    }
    return "";
  }

  /* ---------- progress ---------- */
  function currentWeight() {
    if (state.weightLog.length) {
      const sorted = [...state.weightLog].sort((a, b) => (a.date < b.date ? -1 : 1));
      return Number(sorted[sorted.length - 1].kg);
    }
    return Number(state.profile.weightKg) || 0;
  }

  function addWeight(kg, key) {
    const k = key || dateKey(new Date());
    const value = Math.round(Number(kg) * 10) / 10;
    if (!value) return;
    const existing = state.weightLog.find((w) => w.date === k);
    if (existing) existing.kg = value;
    else state.weightLog.push({ date: k, kg: value });
    state.weightLog.sort((a, b) => (a.date < b.date ? -1 : 1));
    state.profile.weightKg = value;
    save();
  }

  function weightDelta(days) {
    const sorted = [...state.weightLog].sort((a, b) => (a.date < b.date ? -1 : 1));
    if (sorted.length < 2) return 0;
    const last = sorted[sorted.length - 1];
    const limit = addDays(last.date, -(days || 30));
    const before = sorted.filter((w) => w.date <= limit);
    const ref = before.length ? before[before.length - 1] : sorted[0];
    return +(last.kg - ref.kg).toFixed(1);
  }

  function bmi() {
    const h = state.profile.heightCm / 100;
    if (!h) return 0;
    return +(currentWeight() / (h * h)).toFixed(1);
  }

  function addMeasurement(data, key) {
    const k = key || dateKey(new Date());
    const rec = { date: k };
    ["chest", "waist", "hip", "arm", "thigh"].forEach((f) => {
      rec[f] = Number(data[f]) || 0;
    });
    const idx = state.measurements.findIndex((m) => m.date === k);
    if (idx >= 0) state.measurements[idx] = rec;
    else state.measurements.push(rec);
    state.measurements.sort((a, b) => (a.date < b.date ? -1 : 1));
    save();
  }

  function lastMeasurement() {
    if (!state.measurements.length) return null;
    return state.measurements[state.measurements.length - 1];
  }

  function addPhoto(dataUrl, key) {
    const photo = { id: uid(), date: key || dateKey(new Date()), dataUrl };
    state.photos.unshift(photo);
    if (!save()) {
      state.photos.shift();
      return false;
    }
    return true;
  }

  function removePhoto(id) {
    state.photos = state.photos.filter((p) => p.id !== id);
    save();
  }

  /* ---------- stats ---------- */
  function streak() {
    const dates = new Set(state.history.map((h) => h.date));
    let key = dateKey(new Date());
    if (!dates.has(key)) {
      key = addDays(key, -1);
      if (!dates.has(key)) return 0;
    }
    let count = 0;
    while (dates.has(key)) {
      count++;
      key = addDays(key, -1);
    }
    return count;
  }

  function weekActivity() {
    const dates = new Set(state.history.map((h) => h.date));
    const out = [];
    const today = dateKey(new Date());
    for (let i = 6; i >= 0; i--) {
      const k = addDays(today, -i);
      const d = parseKey(k);
      out.push({
        key: k,
        label: WEEKDAYS[(d.getDay() + 6) % 7].short,
        done: dates.has(k),
        today: k === today,
      });
    }
    return out;
  }

  function weekWorkouts() {
    const today = dateKey(new Date());
    const start = addDays(today, -((parseKey(today).getDay() + 6) % 7));
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const k = addDays(start, i);
      if (state.history.some((h) => h.date === k)) count++;
    }
    return count;
  }

  /* ---------- competições ---------- */
  function findCompetition(id) {
    return state.competitions.find((c) => c.id === id) || null;
  }

  function compDaysElapsed(c) {
    const today = dateKey(new Date());
    const end = c.end < today ? c.end : today;
    return Math.max(0, daysBetween(c.start, end) + 1);
  }

  function compDaysLeft(c) {
    const today = dateKey(new Date());
    if (today > c.end) return 0;
    return daysBetween(today, c.end) + 1;
  }

  function compMyValue(c) {
    const inRange = (k) => k >= c.start && k <= c.end;
    if (c.type === "workouts") return state.history.filter((h) => inRange(h.date)).length;
    if (c.type === "volume") {
      return Math.round(
        state.history.filter((h) => inRange(h.date)).reduce((s, h) => s + (h.volume || 0), 0)
      );
    }
    if (c.type === "sports") {
      return Math.round(
        state.sportsLog.filter((e) => inRange(e.date)).reduce((s, e) => s + (e.minutes || 0), 0)
      );
    }
    if (c.type === "water") {
      const total = Object.keys(state.days)
        .filter(inRange)
        .reduce((s, k) => s + (state.days[k].water || 0), 0);
      return +(total / 1000).toFixed(1);
    }
    return 0;
  }

  function compRivalValue(c, r) {
    const raw = r.rate * compDaysElapsed(c) + (r.offset || 0);
    return c.type === "water" ? +raw.toFixed(1) : Math.round(raw);
  }

  function compLeaderboard(c) {
    const rows = (c.rivals || []).map((r) => ({
      id: r.id,
      name: r.name,
      color: r.color,
      value: compRivalValue(c, r),
      me: false,
    }));
    rows.push({
      id: "me",
      name: "Você",
      color: "var(--accent)",
      value: c.joined ? compMyValue(c) : 0,
      me: true,
      joined: !!c.joined,
    });
    rows.sort((a, b) => b.value - a.value || (a.me ? 1 : -1));
    rows.forEach((r, i) => (r.rank = i + 1));
    return { rows, me: rows.find((r) => r.me) };
  }

  function createCompetition(data) {
    const type = data.type || "workouts";
    const meta = compMeta(type);
    const t = dateKey(new Date());
    const c = {
      id: "c-" + uid(),
      title: String(data.title || "Minha liga").trim(),
      desc: data.desc || "Competição criada por você.",
      type,
      goal: Math.max(1, Number(data.goal) || meta.goal),
      start: t,
      end: addDays(t, Math.max(1, Number(data.days) || 30)),
      joined: true,
      createdByMe: true,
      createdAt: Date.now(),
      rivals: seedRivals(type, 6),
    };
    state.competitions.unshift(c);
    save();
    return c;
  }

  function joinCompetition(id) {
    const c = findCompetition(id);
    if (c) {
      c.joined = true;
      save();
    }
    return c;
  }

  function leaveCompetition(id) {
    const c = findCompetition(id);
    if (c) {
      c.joined = false;
      save();
    }
    return c;
  }

  function deleteCompetition(id) {
    state.competitions = state.competitions.filter((c) => c.id !== id);
    save();
  }

  /* ---------- esportes ---------- */
  function sportById(id) {
    return SPORTS.find((s) => s.id === id) || null;
  }

  function addSportLog(data) {
    const s = sportById(data.sportId) || SPORTS[0];
    const minutes = Math.max(1, Math.round(Number(data.minutes) || 30));
    const intensity = data.intensity || "medio";
    const factor = intensity === "leve" ? 0.8 : intensity === "intenso" ? 1.25 : 1;
    const weight = currentWeight() || 75;
    const kcal = Math.round(s.kpm * (weight / 75) * minutes * factor);
    const entry = {
      id: uid(),
      date: data.date || dateKey(new Date()),
      sportId: s.id,
      minutes,
      intensity,
      kcal,
      place: String(data.place || "").slice(0, 40),
      distanceKm: Math.max(0, Number(data.distanceKm) || 0),
      partners: Math.max(0, Math.round(Number(data.partners) || 0)),
      rpe: Math.min(5, Math.max(0, Math.round(Number(data.rpe) || 0))),
      notes: String(data.notes || "").slice(0, 240),
    };
    state.sportsLog.unshift(entry);
    save();
    return entry;
  }

  function removeSportLog(id) {
    state.sportsLog = state.sportsLog.filter((e) => e.id !== id);
    save();
  }

  function sportsOn(date) {
    return state.sportsLog.filter((e) => e.date === date);
  }

  function burnedOn(date) {
    return sportsOn(date).reduce((s, e) => s + (e.kcal || 0), 0);
  }

  function sportsWeek() {
    const start = addDays(dateKey(new Date()), -6);
    const list = state.sportsLog.filter((e) => e.date >= start);
    return {
      count: list.length,
      minutes: list.reduce((s, e) => s + (e.minutes || 0), 0),
      kcal: list.reduce((s, e) => s + (e.kcal || 0), 0),
    };
  }

  /* ---------- quadras ---------- */
  function courtById(id) {
    return COURTS.find((c) => c.id === id) || null;
  }

  function isSlotTaken(courtId, date, time) {
    return state.bookings.some((b) => b.courtId === courtId && b.date === date && b.time === time);
  }

  function addBooking(data) {
    if (isSlotTaken(data.courtId, data.date, data.time)) return null;
    const b = {
      id: uid(),
      courtId: data.courtId,
      date: data.date,
      time: data.time,
      hours: Math.max(1, Math.min(3, Number(data.hours) || 1)),
      players: Math.max(1, Number(data.players) || 2),
      createdAt: Date.now(),
    };
    state.bookings.push(b);
    save();
    return b;
  }

  function cancelBooking(id) {
    state.bookings = state.bookings.filter((b) => b.id !== id);
    save();
  }

  function bookingsOn(date) {
    return state.bookings.filter((b) => b.date === date).sort((a, b) => (a.time < b.time ? -1 : 1));
  }

  function upcomingBookings() {
    const today = dateKey(new Date());
    return state.bookings
      .filter((b) => b.date >= today)
      .sort((a, b) => (a.date === b.date ? (a.time < b.time ? -1 : 1) : a.date < b.date ? -1 : 1));
  }

  /* ---------- pontuação ---------- */
  function points() {
    const workoutPts = state.history.length * 100;
    const sportPts = state.sportsLog.reduce((s, e) => s + (e.minutes || 0), 0) * 3;
    const g = goals();
    const waterDays = Object.keys(state.days).filter((k) => (state.days[k].water || 0) >= g.water * 0.8).length;
    return Math.round(workoutPts + sportPts + waterDays * 20 + streak() * 15);
  }

  /* ---------- conquistas ---------- */
  function achievements() {
    const g = goals();
    const workouts = state.history.length;
    const volume = state.history.reduce((s, h) => s + (h.volume || 0), 0);
    const sportsMin = state.sportsLog.reduce((s, e) => s + (e.minutes || 0), 0);
    const waterDays = Object.keys(state.days).filter((k) => (state.days[k].water || 0) >= g.water * 0.8).length;
    const items = [
      { id: "first", icon: "dumbbell", title: "Primeiro treino", desc: "Conclua 1 treino", value: workouts, target: 1 },
      { id: "ten", icon: "check", title: "Constância", desc: "Conclua 10 treinos", value: workouts, target: 10 },
      { id: "streak", icon: "flame", title: "Na ativa", desc: "7 dias seguidos treinando", value: streak(), target: 7 },
      { id: "sports", icon: "ball", title: "Poliesportivo", desc: "300 minutos de esporte", value: sportsMin, target: 300 },
      { id: "water", icon: "water", title: "Hidratado", desc: "7 dias batendo a meta de água", value: waterDays, target: 7 },
      { id: "volume", icon: "scale", title: "Carga pesada", desc: "10.000 kg de volume", value: volume, target: 10000 },
    ];
    return items.map((a) => ({
      id: a.id,
      icon: a.icon,
      title: a.title,
      desc: a.desc,
      value: a.value,
      target: a.target,
      done: a.value >= a.target,
      pct: Math.min(100, Math.round((a.value / a.target) * 100)),
    }));
  }

  /* ---------- coach ---------- */
  const COACH_LIMIT = 60;

  function coachMessages() {
    return state.coach.messages;
  }

  function addCoachMessage(role, text, meta) {
    const msg = {
      id: uid(),
      role: role === "user" ? "user" : "coach",
      text: String(text || "").slice(0, 4000),
      at: Date.now(),
    };
    if (meta && Array.isArray(meta.chips) && meta.chips.length) {
      msg.chips = meta.chips.slice(0, 6).map((c) => String(c).slice(0, 90));
    }
    if (meta && Array.isArray(meta.actions) && meta.actions.length) {
      msg.actions = meta.actions.slice(0, 3).map((a) => ({
        label: String(a.label || "").slice(0, 48),
        route: a.route || null,
        start: a.start || null,
      }));
    }
    if (meta && (meta.source === "ai" || meta.source === "local")) msg.source = meta.source;
    if (meta && meta.model) msg.model = String(meta.model).slice(0, 60);
    state.coach.messages.push(msg);
    if (state.coach.messages.length > COACH_LIMIT) {
      state.coach.messages = state.coach.messages.slice(-COACH_LIMIT);
    }
    save();
    return msg;
  }

  function clearCoach() {
    state.coach = { messages: [] };
    save();
  }

  /* ---------- export / import ---------- */
  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || !parsed.profile) {
      throw new Error("Arquivo inválido");
    }
    localStorage.setItem(KEY, JSON.stringify(parsed));
    load();
  }

  return {
    get state() { return state; },
    load, save, reset,
    dateKey, parseKey, addDays, daysBetween, weekdayId, uid,
    bmr, tdee, goals, autoGoals,
    day, mealTotals, dayTotals, findFood, addFood, removeFood, addWater, setWater, addCustomFood,
    isFavorite, toggleFavorite, foodUsage, recentFoods, copyDay, clearDay,
    findWorkout, findExercise, planFor, totalSets, estimateMinutes, saveWorkout, deleteWorkout,
    startSession, session, toggleSet, sessionStats, finishSession, cancelSession,
    currentWeight, addWeight, weightDelta, bmi, addMeasurement, lastMeasurement,
    addPhoto, removePhoto,
    streak, weekActivity, weekWorkouts, points, achievements, dailyScore,
    e1rm, lastExercise, exercisePR, applyProgression,
    generatePlan, applyGeneratedPlan,
    generateDemoData, exportCSV,
    findCompetition, compMeta, compMyValue, compDaysLeft, compDaysElapsed, compLeaderboard,
    createCompetition, joinCompetition, leaveCompetition, deleteCompetition, seedRivals,
    sportById, addSportLog, removeSportLog, sportsOn, burnedOn, sportsWeek,
    courtById, isSlotTaken, addBooking, cancelBooking, bookingsOn, upcomingBookings,
    exportJSON, importJSON,
    coachMessages, addCoachMessage, clearCoach,
    seedWorkouts,
  };
})();
