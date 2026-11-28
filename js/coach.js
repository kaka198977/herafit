/* ============================================================
   HeraFit — Coach IA (assistente local, baseado nos seus dados)
   Sem chamadas externas: tudo é calculado no navegador.
   ============================================================ */

const Coach = (function () {
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9%\s,./-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const fmt = (n, digits) =>
    Number(n || 0).toLocaleString("pt-BR", { maximumFractionDigits: digits == null ? 1 : digits });

  const today = () => Store.dateKey(new Date());

  const LEVEL_RANK = { Iniciante: 1, "Intermediário": 2, "Avançado": 3 };
  const EQUIP = {
    academia: null,
    casa: ["Peso corporal", "Halteres", "Corda", "Kettlebell", "Elástico"],
    livre: ["Peso corporal", "Corda"],
  };

  const STOP = new Set([
    "quanto", "qual", "quais", "como", "para", "hoje", "meu", "minha", "meus", "minhas",
    "devo", "posso", "treino", "treinar", "exercicio", "carga", "peso", "fazer", "esta",
    "estou", "voce", "pode", "quero", "preciso", "mais", "menos", "sobre", "aqui",
  ]);

  /* ---------- utilidades de dados ---------- */
  function currentGoals() {
    return Store.goals();
  }

  function totalsToday() {
    return Store.dayTotals(today());
  }

  function burnedToday() {
    return Store.burnedOn(today());
  }

  function weekdayLabel(key) {
    const d = Store.parseKey(key);
    return d.toLocaleDateString("pt-BR", { weekday: "long" });
  }

  function shortDate(key) {
    return Store.parseKey(key).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  }

  function rank(level) {
    return LEVEL_RANK[level] || 1;
  }

  function equipAllowed(equipment) {
    const allowed = EQUIP[Store.state.profile.equipment];
    if (!allowed) return true;
    return String(equipment || "")
      .split("/")
      .some((part) => allowed.includes(part.trim()));
  }

  function findExercise(text) {
    const n = norm(text);
    let best = null;
    EXERCISES.forEach((e) => {
      const name = norm(e.name);
      if (n.includes(name) && (!best || name.length > norm(best.name).length)) best = e;
    });
    if (best) return best;

    const words = n.split(" ").filter((w) => w.length >= 4 && !STOP.has(w));
    if (!words.length) return null;
    const scored = EXERCISES.map((e) => {
      const name = norm(e.name);
      const score = words.reduce((s, w) => s + (name.includes(w) ? w.length : 0), 0);
      return { e, score };
    })
      .filter((x) => x.score >= 5)
      .sort((a, b) => b.score - a.score);
    return scored.length ? scored[0].e : null;
  }

  function findSport(text) {
    const n = norm(text);
    return (
      SPORTS.find((s) => n.includes(norm(s.name))) ||
      SPORTS.find((s) => n.includes(norm(s.id))) ||
      null
    );
  }

  function findCourt(text) {
    const n = norm(text);
    return COURTS.find((c) => n.includes(norm(c.name)) || n.includes(norm(c.id))) || null;
  }

  function numbersIn(text) {
    return (String(text).match(/\d+(?:[.,]\d+)?/g) || []).map((v) => Number(String(v).replace(",", ".")));
  }

  function firstMinutes(text, fallback) {
    const m = String(text).match(/(\d+)\s*(min|minuto|minutos|h|hora|horas)/i);
    if (!m) return fallback;
    const v = Number(m[1]);
    return /h/i.test(m[2]) ? v * 60 : v;
  }

  function volumeBetween(startKey, endKey) {
    return Store.state.history
      .filter((h) => h.date >= startKey && h.date <= endKey)
      .reduce((s, h) => s + (h.volume || 0), 0);
  }

  function prCount() {
    const ids = new Set();
    Store.state.history.forEach((h) => (h.items || []).forEach((it) => {
      if (it.doneSets > 0 && it.weight > 0) ids.add(it.exId);
    }));
    let count = 0;
    ids.forEach((id) => { if (Store.exercisePR(id)) count++; });
    return count;
  }

  function suggestFoodsForProtein(missingP) {
    return FOODS.filter((f) => f.p >= 8)
      .slice()
      .sort((a, b) => b.p / Math.max(1, b.kcal) - a.p / Math.max(1, a.kcal))
      .slice(0, 3)
      .map((f) => {
        const grams = Math.min(300, Math.max(50, Math.round((missingP / f.p) * 100 / 10) * 10));
        return { food: f, grams, p: Math.round((f.p * grams) / 100) };
      });
  }

  function freeSlots(court, dateKey, limit) {
    const now = new Date();
    const isToday = dateKey === today();
    const times = Array.isArray(court.slots) && court.slots.length
      ? court.slots
      : Array.from({ length: 15 }, (_, i) => String(8 + i).padStart(2, "0") + ":00");
    const out = [];
    for (const time of times) {
      if (out.length >= (limit || 3)) break;
      if (isToday && Number(time.slice(0, 2)) <= now.getHours()) continue;
      if (!Store.isSlotTaken(court.id, dateKey, time)) out.push(time);
    }
    return out;
  }

  /* ---------- intenções ---------- */
  const INTENTS = [
    { id: "greeting", words: ["oi", "ola", "bom dia", "boa tarde", "boa noite", "eai", "opa", "hey", "tudo bem"] },
    { id: "help", words: ["ajuda", "o que voce faz", "como funciona", "comandos", "o que posso perguntar", "me ajuda", "o que sabe"] },
    { id: "load", words: ["carga", "quanto levantar", "quanto peso", "quanto colocar", "progressao", "aumentar carga", "quanto usar"] },
    { id: "howto", words: ["como fazer", "como executar", "execucao", "tecnica", "postura", "como e o movimento"] },
    { id: "swap", words: ["substituir", "trocar exercicio", "alternativa", "nao tenho", "outro exercicio", "troca"] },
    { id: "plan", words: ["montar treino", "gerar plano", "plano de treino", "novo treino", "criar ficha", "monta um treino", "montar ficha"] },
    { id: "today", words: ["treino de hoje", "treinar hoje", "o que treino", "qual treino", "ficha de hoje", "treino hoje", "que treino"] },
    { id: "protein", words: ["proteina", "bater proteina", "macro"] },
    { id: "water", words: ["agua", "hidrat", "beber", "litros"] },
    { id: "meal", words: ["o que comer", "sugestao", "sugere", "refeicao", "lanche", "jantar", "almoco", "cafe da manha"] },
    { id: "calories", words: ["calorias", "kcal", "quanto comer", "posso comer", "quanto falta", "meta de hoje", "saldo"] },
    { id: "week", words: ["semana", "resumo", "como foi", "aderencia", "frequencia"] },
    { id: "progress", words: ["progresso", "evolucao", "como estou", "resultado", "peso atual", "imc", "record"] },
    { id: "liga", words: ["liga", "competicao", "ranking", "posicao", "desafio"] },
    { id: "court", words: ["quadra", "reservar", "horario livre", "jogar", "agendar"] },
    { id: "sport", words: ["esporte", "queima", "gasto", "calorias do", "futebol", "basquete", "volei", "corrida", "natacao", "tenis"] },
    { id: "score", words: ["score", "pontuacao", "pontos"] },
    { id: "motivation", words: ["motivacao", "desanimado", "desanimada", "preguica", "cansado", "cansada", "desisti", "forca", "animo"] },
  ];

  function detect(text) {
    const n = norm(text);
    const sport = findSport(n);
    if (sport && /(kcal|caloria|queima|gasto|queimar)/.test(n)) return { id: "sport", score: 100 };

    const scores = {};
    INTENTS.forEach((it) => {
      let score = 0;
      it.words.forEach((w) => {
        if (n.includes(w)) score += w.split(" ").length * 8 + w.length;
      });
      scores[it.id] = score;
    });

    // Desempate por assunto explícito: macro, água e "treino" genérico.
    if (/proteina/.test(n)) scores.protein += 40;
    if (/(agua|hidrat|litros?)/.test(n)) scores.water += 40;
    if (/(treino|treinar|ficha)/.test(n)) scores.today += 6;
    if (/(dieta|comer)/.test(n)) scores.calories += 4;

    let best = { id: "fallback", score: 0 };
    Object.keys(scores).forEach((id) => {
      if (scores[id] > best.score) best = { id, score: scores[id] };
    });
    return best;
  }

  /* ---------- respostas ---------- */
  function replyGreeting() {
    const name = Store.state.profile.name || "atleta";
    const plans = Store.planFor(today());
    const g = currentGoals();
    const t = totalsToday();
    const rest = Math.max(0, g.kcal - t.kcal);
    return {
      text:
        `Oi, ${name}! Hoje (${weekdayLabel(today())}, ${shortDate(today())}) você tem ` +
        (plans.length ? `**${plans.length} treino(s)** planejado(s)` : "**dia livre** de musculação") +
        (rest > 0
          ? ` e ainda pode comer **${fmt(rest, 0)} kcal**.`
          : ` e a meta de calorias já foi atingida (**${fmt(t.kcal, 0)} kcal**).`) +
        "\n\nQuer que eu detalhe o treino, as calorias ou sua semana?",
      chips: ["O que treino hoje?", "Quanto falta de calorias?", "Resumo da semana"],
    };
  }

  function replyHelp() {
    return {
      text:
        "Eu leio os seus dados e respondo direto, sem inventar números. Consigo ajudar com:\n" +
        "• **Treino**: o que treinar hoje, técnica e substituições\n" +
        "• **Carga**: quanto levantar em cada exercício e progressão\n" +
        "• **Dieta**: calorias e macros restantes, sugestões de refeição\n" +
        "• **Rotina**: resumo da semana, sequência e score\n" +
        "• **Liga e quadras**: posição no ranking e horários livres\n\n" +
        "Pergunte em linguagem natural — por exemplo: *\"quanto levantar no supino?\"*",
      chips: ["O que treino hoje?", "Qual carga usar no supino?", "O que comer agora?", "Como está a liga?"],
    };
  }

  function replyToday() {
    const plans = Store.planFor(today());
    if (!plans.length) {
      const sport = Store.sportsWeek();
      return {
        text:
          `Hoje (${weekdayLabel(today())}) não há ficha na sua agenda.\n\n` +
          `• Se quiser treinar mesmo assim, posso montar um plano novo\n` +
          `• Ou aproveitar para esporte — nesta semana você já fez **${sport.minutes} min**\n\n` +
          "Descanso também faz parte do treino.",
        chips: ["Montar um treino para mim", "Resumo da semana"],
        actions: [{ label: "Ver treinos", route: "treinos" }],
      };
    }

    const lines = plans.map((w) => {
      const sets = Store.totalSets(w);
      return `• **${w.name}** — ${w.exercises.length} exercícios · ${sets} séries · ~${Store.estimateMinutes(w)} min`;
    });
    const first = plans[0];
    const last = (first.exercises || [])
      .map((ex) => Store.lastExercise(ex.exId))
      .filter(Boolean)[0];

    return {
      text:
        `Hoje é ${weekdayLabel(today())}, ${shortDate(today())}. Sua agenda pede:\n\n` +
        lines.join("\n") +
        (last ? `\n\nNa última vez você registrou **${fmt(last.weight)} kg × ${last.reps}** em um dos exercícios dessa ficha.` : "") +
        "\n\nQuer começar agora?",
      chips: ["Qual carga usar?", "Quanto falta de calorias?"],
      actions: [
        { label: "Iniciar treino", start: first.id },
        { label: "Ver ficha", route: "treinos" },
      ],
    };
  }

  function replyCalories() {
    const g = currentGoals();
    const t = totalsToday();
    const burned = burnedToday();
    const rest = Math.round(g.kcal - t.kcal);
    const pct = Math.round((t.kcal / Math.max(1, g.kcal)) * 100);

    if (rest <= 0) {
      return {
        text:
          `Você já consumiu **${fmt(t.kcal, 0)} kcal** (${pct}% da meta de ${fmt(g.kcal, 0)}).\n\n` +
          `• Proteína: ${fmt(t.p)} / ${fmt(g.p, 0)} g\n` +
          `• Carboidrato: ${fmt(t.c)} / ${fmt(g.c, 0)} g\n` +
          `• Gordura: ${fmt(t.f)} / ${fmt(g.f, 0)} g\n` +
          `• Gasto em esporte: ${fmt(burned, 0)} kcal\n\n` +
          "Meta do dia batida. Se ainda estiver com fome, prefira proteína e vegetais.",
        chips: ["Quanto falta de proteína?", "Resumo da semana"],
      };
    }

    return {
      text:
        `Faltam **${fmt(rest, 0)} kcal** para a meta de ${fmt(g.kcal, 0)} (${pct}% consumido).\n\n` +
        `• Proteína: ${fmt(t.p)} de ${fmt(g.p, 0)} g\n` +
        `• Carboidrato: ${fmt(t.c)} de ${fmt(g.c, 0)} g\n` +
        `• Gordura: ${fmt(t.f)} de ${fmt(g.f, 0)} g\n` +
        `• Esporte hoje: ${fmt(burned, 0)} kcal queimadas`,
      chips: ["O que comer agora?", "Quanto falta de proteína?", "Quantos copos de água faltam?"],
      actions: [{ label: "Registrar refeição", route: "dietas" }],
    };
  }

  function replyProtein() {
    const g = currentGoals();
    const t = totalsToday();
    const missing = Math.max(0, g.p - t.p);
    if (missing <= 0) {
      return {
        text: `Proteína batida: **${fmt(t.p)} g** de ${fmt(g.p, 0)} g. Bom trabalho — agora foque em água e vegetais.`,
        chips: ["Quanto falta de calorias?", "O que comer agora?"],
      };
    }
    const options = suggestFoodsForProtein(missing);
    const lines = options.map((o) => `• ${o.food.name}: ${o.grams} g ≈ ${o.p} g de proteína`);
    return {
      text: `Faltam **${fmt(missing, 0)} g** de proteína hoje.\n\nAlgumas opções:\n${lines.join("\n")}`,
      chips: ["Quanto falta de calorias?", "O que comer agora?"],
      actions: [{ label: "Abrir dietas", route: "dietas" }],
    };
  }

  function replyWater() {
    const g = currentGoals();
    const ml = (Store.state.days[today()] || {}).water || 0;
    const missing = Math.max(0, g.water - ml);
    const glasses = Math.ceil(missing / 250);
    return {
      text:
        `Você bebeu **${fmt(ml, 0)} ml** de ${fmt(g.water, 0)} ml (${Math.round((ml / Math.max(1, g.water)) * 100)}%).\n\n` +
        (missing > 0 ? `Faltam **${fmt(missing, 0)} ml** ≈ ${glasses} copo(s) de 250 ml.` : "Meta de água concluída — excelente."),
      chips: ["Quanto falta de calorias?", "Resumo da semana"],
      actions: [{ label: "Registrar água", route: "dietas" }],
    };
  }

  function replyLoad(text) {
    const ex = findExercise(text);
    if (!ex) {
      const plan = Store.planFor(today());
      const names = plan.length
        ? plan[0].exercises.slice(0, 3).map((x) => Store.findExercise(x.exId)).filter(Boolean)
        : EXERCISES.slice(0, 3);
      return {
        text:
          "Me diga o exercício e eu calculo a carga — por exemplo: *\"quanto levantar no supino reto?\"*.\n\n" +
          "Alguns da sua ficha: " + names.map((n) => `**${n.name}**`).join(", ") + ".",
        chips: names.map((n) => "Qual carga usar no " + n.name.toLowerCase() + "?"),
      };
    }

    const last = Store.lastExercise(ex.id);
    const pr = Store.exercisePR(ex.id);
    if (!last) {
      return {
        text:
          `Ainda não tenho registro de **${ex.name}**.\n\n` +
          `Sugestão para começar: 2 a 3 séries de 10 a 12 repetições com uma carga em que você ainda consiga conversar na última repetição.\n\n` +
          `Equipamento: ${ex.equipment} · Nível: ${ex.level}`,
        chips: ["Como executar " + ex.name.toLowerCase() + "?", "O que treino hoje?"],
        actions: [{ label: "Ver exercício", route: "biblioteca" }],
      };
    }

    const complete = last.doneSets >= last.sets && last.sets > 0;
    const suggestion = complete ? +(Number(last.weight) + 2.5).toFixed(1) : Number(last.weight);
    const days = Store.daysBetween(last.date, today());

    return {
      text:
        `**${ex.name}**\n\n` +
        `• Última vez: ${fmt(last.weight)} kg × ${last.reps}${days ? ` (há ${days} dia${days > 1 ? "s" : ""})` : " (hoje)"}\n` +
        `• Séries concluídas: ${last.doneSets}/${last.sets}\n` +
        (pr ? `• Recorde estimado (1RM): ${fmt(pr.e1rm)} kg\n` : "") +
        `\n**Sugestão de hoje: ${fmt(suggestion)} kg** — ` +
        (complete
          ? "você completou todas as séries, então já pode subir 2,5 kg."
          : "mantenha a carga e busque completar todas as séries antes de subir."),
      chips: ["Como executar " + ex.name.toLowerCase() + "?", "Resumo da semana"],
      actions: [{ label: "Abrir treinos", route: "treinos" }],
    };
  }

  function replyHowTo(text) {
    const ex = findExercise(text);
    if (!ex) {
      return {
        text: "Qual exercício você quer entender? Posso explicar execução, postura e dicas.",
        chips: ["Como executar supino reto?", "Como executar agachamento?", "Como executar remada baixa?"],
      };
    }
    const steps = (ex.steps || []).map((s, i) => `${i + 1}. ${s}`).join("\n");
    return {
      text:
        `**${ex.name}** · ${ex.group} · ${ex.equipment} · ${ex.level}\n\n` +
        `${steps}\n\n` +
        `**Dica:** ${ex.tip}`,
      chips: ["Qual carga usar no " + ex.name.toLowerCase() + "?", "Sugere um substituto para " + ex.name.toLowerCase() + "?"],
      actions: [{ label: "Ver na biblioteca", route: "biblioteca" }],
    };
  }

  function replySwap(text) {
    const ex = findExercise(text);
    if (!ex) {
      return {
        text: "Diga qual exercício quer substituir que eu procuro alternativas com o equipamento que você tem.",
        chips: ["Substituir supino reto", "Substituir leg press", "Substituir rosca direta"],
      };
    }
    const maxRank = rank(Store.state.profile.level) + 1;
    const options = EXERCISES.filter(
      (e) => e.group === ex.group && e.id !== ex.id && rank(e.level) <= maxRank && equipAllowed(e.equipment)
    ).slice(0, 3);

    if (!options.length) {
      return {
        text: `Não encontrei alternativa de **${ex.name}** com o equipamento que você marcou no perfil. Tente mudar para "Academia completa" no Perfil ou usar a biblioteca.`,
        chips: ["O que treino hoje?"],
        actions: [{ label: "Abrir biblioteca", route: "biblioteca" }],
      };
    }

    return {
      text:
        `Alternativas para **${ex.name}** (${ex.group}):\n\n` +
        options.map((o) => `• **${o.name}** — ${o.equipment} · ${o.level}`).join("\n") +
        "\n\nElas trabalham o mesmo grupo muscular com estímulo parecido.",
      chips: ["Como executar " + options[0].name.toLowerCase() + "?", "Qual carga usar?"],
      actions: [{ label: "Abrir biblioteca", route: "biblioteca" }],
    };
  }

  function replyPlan() {
    const p = Store.state.profile;
    const plan = Store.generatePlan({
      days: p.daysPerWeek || 3,
      goal: p.goal,
      level: p.level,
      equipment: p.equipment,
    });
    const goalLabel = { cut: "emagrecer", maintain: "manter", bulk: "ganhar massa" }[p.goal] || p.goal;
    return {
      text:
        `Com **${p.daysPerWeek || 3} treinos por semana**, objetivo **${goalLabel}**, nível **${p.level}** e equipamento **${p.equipment}**, eu montaria:\n\n` +
        plan.map((w) => `• **${w.name}** — ${w.exercises.length} exercícios`).join("\n") +
        "\n\nPosso aplicar esse plano no lugar das fichas atuais ou adicionar às existentes.",
      chips: ["O que treino hoje?", "Qual carga usar?"],
      actions: [{ label: "Abrir gerador", route: "treinos" }],
    };
  }

  function replyWeek() {
    const start = Store.addDays(today(), -6);
    const workouts = Store.state.history.filter((h) => h.date >= start);
    const minutes = Store.state.sportsLog.filter((e) => e.date >= start).reduce((s, e) => s + (e.minutes || 0), 0);
    const kcal = Store.state.sportsLog.filter((e) => e.date >= start).reduce((s, e) => s + (e.kcal || 0), 0);
    const volume = workouts.reduce((s, h) => s + (h.volume || 0), 0);
    const target = Store.state.profile.daysPerWeek || 3;
    const score = Store.dailyScore(today());

    return {
      text:
        "**Sua semana (últimos 7 dias)**\n\n" +
        `• Treinos: ${workouts.length} (meta ${target})\n` +
        `• Volume levantado: ${fmt(volume, 0)} kg\n` +
        `• Esporte: ${minutes} min · ${fmt(kcal, 0)} kcal\n` +
        `• Sequência atual: ${Store.streak()} dia(s)\n` +
        `• Score de hoje: ${score}/100\n\n` +
        (workouts.length >= target
          ? "Meta semanal batida — mantenha o ritmo."
          : `Faltam ${target - workouts.length} treino(s) para bater a meta da semana.`),
      chips: ["O que treino hoje?", "Como está meu progresso?", "Como está a liga?"],
    };
  }

  function replyProgress() {
    const now = volumeBetween(Store.addDays(today(), -27), today());
    const before = volumeBetween(Store.addDays(today(), -55), Store.addDays(today(), -28));
    const diff = before > 0 ? Math.round(((now - before) / before) * 100) : 0;
    const weight = Store.currentWeight();
    const delta = Store.weightDelta(30);
    const done = Store.achievements().filter((a) => a.done).length;

    return {
      text:
        "**Sua evolução**\n\n" +
        `• Peso: ${fmt(weight)} kg (${delta === 0 ? "estável" : (delta > 0 ? "+" : "") + fmt(delta) + " kg em 30 dias"})\n` +
        `• IMC: ${fmt(Store.bmi())}\n` +
        `• Volume nas últimas 4 semanas: ${fmt(now, 0)} kg` +
        (before > 0 ? ` (${diff >= 0 ? "+" : ""}${diff}% vs. 4 semanas anteriores)` : "") +
        `\n• Recordes registrados: ${prCount()} exercício(s)\n` +
        `• Conquistas: ${done} de ${Store.achievements().length}\n` +
        `• Pontos Hera: ${fmt(Store.points(), 0)}`,
      chips: ["Resumo da semana", "Como está a liga?", "Quanto falta de calorias?"],
      actions: [{ label: "Abrir progresso", route: "progresso" }],
    };
  }

  function replyLiga() {
    const comps = Store.state.competitions.filter((c) => c.joined);
    if (!comps.length) {
      return {
        text: "Você não está em nenhuma liga agora. Entrar em um desafio é uma boa forma de manter a constância.",
        chips: ["Como funciona a liga?", "O que treino hoje?"],
        actions: [{ label: "Ver ligas", route: "competicoes" }],
      };
    }

    const details = comps.slice(0, 2).map((c) => {
      const board = Store.compLeaderboard(c);
      const meta = Store.compMeta(c.type);
      const my = board.me;
      const above = board.rows.filter((r) => r.value > my.value).pop();
      const gap = above ? Math.max(0, above.value - my.value) : 0;
      return {
        text:
          `**${c.title}**\n` +
          `• Sua posição: ${my.rank}º de ${board.rows.length}\n` +
          `• Seu valor: ${fmt(my.value)} ${meta.unit} (meta ${fmt(c.goal, 0)})\n` +
          `• Faltam ${Store.compDaysLeft(c)} dia(s)\n` +
          (above ? `• Para passar ${above.name}: ${fmt(gap)} ${meta.unit}` : "• Você está na liderança!"),
      };
    });

    return {
      text: details.map((d) => d.text).join("\n\n"),
      chips: ["Resumo da semana", "Quanto falta de calorias?"],
      actions: [{ label: "Abrir liga", route: "competicoes" }],
    };
  }

  function replyCourt(text) {
    const court = findCourt(text) || COURTS[0];
    const slots = freeSlots(court, today(), 3);
    const day = slots.length ? today() : Store.addDays(today(), 1);
    const list = slots.length ? slots : freeSlots(court, day, 3);
    const note = !slots.length && list.length ? "Hoje não há mais horários livres. " : "";

    if (!list.length) {
      return {
        text: `Não encontrei horário livre em **${court.name}** para hoje nem amanhã. Tente outro dia na aba Esportes.`,
        chips: ["Como está a liga?"],
        actions: [{ label: "Abrir esportes", route: "esportes" }],
      };
    }

    return {
      text:
        `**${court.name}** — ${court.place || "quadra"} · R$ ${fmt(court.price || 0, 0)}/h\n\n` +
        note +
        `Horários livres ${day === today() ? "hoje" : "amanhã"} (${shortDate(day)}):\n` +
        list.map((t) => `• ${t}`).join("\n") +
        "\n\nA reserva é feita em Esportes → Quadras.",
      chips: ["Quais quadras existem?", "O que treino hoje?"],
      actions: [{ label: "Reservar quadra", route: "esportes" }],
    };
  }

  function replySport(text) {
    const sport = findSport(text) || SPORTS[0];
    const minutes = firstMinutes(text, 60);
    const weight = Store.currentWeight() || 75;
    const kcal = Math.round(sport.kpm * (weight / 75) * minutes);
    const kcal30 = Math.round(sport.kpm * (weight / 75) * 30);
    const kcal90 = Math.round(sport.kpm * (weight / 75) * 90);

    return {
      text:
        `**${sport.name}** — ${minutes} min ≈ **${fmt(kcal, 0)} kcal** (peso atual: ${fmt(weight)} kg)\n\n` +
        `• 30 min ≈ ${fmt(kcal30, 0)} kcal\n` +
        `• 60 min ≈ ${fmt(Math.round(sport.kpm * (weight / 75) * 60), 0)} kcal\n` +
        `• 90 min ≈ ${fmt(kcal90, 0)} kcal\n\n` +
        "Esse gasto entra no saldo do dia quando você registra a atividade.",
      chips: ["O que comer agora?", "Quanto falta de calorias?"],
      actions: [{ label: "Registrar atividade", route: "esportes" }],
    };
  }

  function replyMotivation() {
    const streak = Store.streak();
    const total = Store.state.history.length;
    const target = Store.state.profile.daysPerWeek || 3;
    return {
      text:
        (streak >= 3
          ? `**${streak} dias em sequência.** Isso não é sorte, é rotina construída.`
          : total > 0
          ? `Você já treinou **${total} vez(es)** — cada registro é prova de que você começa.`
          : "Todo mundo começa no primeiro treino. Hoje pode ser o seu.") +
        `\n\nSua meta é ${target} treino(s) por semana. ` +
        "Um treino curto vale mais que um treino perfeito que não acontece.\n\n" +
        "Quer que eu monte o treino de hoje?",
      chips: ["O que treino hoje?", "Montar um treino para mim"],
      actions: [{ label: "Ver treinos", route: "treinos" }],
    };
  }

  function replyMeal() {
    const g = currentGoals();
    const t = totalsToday();
    const restKcal = Math.max(0, g.kcal - t.kcal);
    const restP = Math.max(0, g.p - t.p);

    if (restKcal < 150) {
      return {
        text:
          `Restam apenas **${fmt(restKcal, 0)} kcal** hoje` +
          (restP > 0 ? ` e **${fmt(restP, 0)} g de proteína**.` : " e a proteína já está batida.") +
          "\n\nSe ainda estiver com fome, prefira algo leve e proteico: iogurte natural, ovos ou vegetais com frango. " +
          "Se a meta já foi batida, água e descanso também contam.",
        chips: ["Quanto falta de calorias?", "Quanto falta de água?", "Resumo da semana"],
      };
    }

    const options = suggestFoodsForProtein(Math.max(15, restP)).slice(0, 3);
    const totalKcal = options.reduce((s, o) => s + Math.round((o.food.kcal * o.grams) / 100), 0);

    return {
      text:
        `Restam **${fmt(restKcal, 0)} kcal**` +
        (restP > 0 ? ` e **${fmt(restP, 0)} g de proteína** hoje.` : " hoje — a proteína já está batida.") +
        "\n\nUma combinação simples:\n" +
        options.map((o) => `• ${o.food.name} — ${o.grams} g (${Math.round((o.food.kcal * o.grams) / 100)} kcal · ${o.p} g proteína)`).join("\n") +
        `\n\nTotal aproximado: **${fmt(totalKcal, 0)} kcal**.`,
      chips: ["Quanto falta de calorias?", "Quanto falta de proteína?"],
      actions: [{ label: "Registrar refeição", route: "dietas" }],
    };
  }

  function replyScore() {
    const score = Store.dailyScore(today());
    const t = totalsToday();
    const g = currentGoals();
    const trained = Store.state.history.some((h) => h.date === today());
    const water = (Store.state.days[today()] || {}).water || 0;
    const sport = Store.sportsOn(today()).reduce((s, e) => s + (e.minutes || 0), 0);
    const checks = [
      { ok: trained, label: "Treino do dia (30 pts)" },
      { ok: t.kcal >= g.kcal * 0.85 && t.kcal <= g.kcal * 1.1, label: "Calorias na meta (25 pts)" },
      { ok: t.p >= g.p * 0.9, label: "Proteína ≥ 90% (20 pts)" },
      { ok: water >= g.water * 0.8, label: "Água ≥ 80% (15 pts)" },
      { ok: sport >= 30, label: "30 min de esporte (10 pts)" },
    ];
    return {
      text:
        `Seu score hoje é **${score}/100**.\n\n` +
        checks.map((c) => `${c.ok ? "•" : "◦"} ${c.label}${c.ok ? " — feito" : ""}`).join("\n") +
        "\n\nCompletar os itens vazios é o caminho mais rápido para subir.",
      chips: ["Quanto falta de calorias?", "Quanto falta de água?", "O que treino hoje?"],
    };
  }

  function replyFallback() {
    return {
      text:
        "Ainda não entendi essa. Eu funciono melhor com perguntas sobre **treino, carga, dieta, água, progresso, liga e quadras**.\n\n" +
        "Tente uma das opções abaixo.",
      chips: ["O que treino hoje?", "Quanto falta de calorias?", "Qual carga usar?", "Como está a liga?"],
    };
  }

  const HANDLERS = {
    greeting: replyGreeting,
    help: replyHelp,
    today: replyToday,
    calories: replyCalories,
    protein: replyProtein,
    water: replyWater,
    load: replyLoad,
    howto: replyHowTo,
    swap: replySwap,
    plan: replyPlan,
    week: replyWeek,
    progress: replyProgress,
    liga: replyLiga,
    court: replyCourt,
    sport: replySport,
    meal: replyMeal,
    score: replyScore,
    motivation: replyMotivation,
  };

  function reply(text) {
    const intent = detect(text);
    const handler = HANDLERS[intent.id] || replyFallback;
    const out = handler(text) || {};
    return {
      intent: intent.id,
      text: out.text || "",
      chips: out.chips || [],
      actions: out.actions || [],
    };
  }

  function suggestions() {
    return ["O que treino hoje?", "Quanto falta de calorias?", "Qual carga usar no supino?", "Como está a liga?"];
  }

  return { reply, detect, suggestions, norm };
})();
