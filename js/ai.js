/* ============================================================
   IA avançada (LLM) — opcional, sem backend
   A chave é do próprio usuário e fica só neste navegador.
   Compatível com qualquer API "OpenAI compatible" (chat/completions).
   ============================================================ */

const AI = (function () {
  const CONFIG_KEY = "herafit.ai.v1";
  const MAX_MESSAGES = 12;
  const MAX_TOOL_ROUNDS = 3;
  const TIMEOUT_MS = 60000;

  const PROVIDERS = {
    gemini: {
      id: "gemini",
      label: "Google Gemini",
      base: "https://generativelanguage.googleapis.com/v1beta/openai",
      model: "gemini-3-flash-preview",
      models: ["gemini-3-flash-preview", "gemini-flash-latest", "gemini-2.5-pro"],
      keyHint: "AIza… ou AQ.…",
      keyUrl: "https://aistudio.google.com/app/apikey",
      note: "Tem plano gratuito generoso e responde rápido. Os modelos mudam com o tempo: se der erro 404, escolha outra opção da lista.",
    },
    groq: {
      id: "groq",
      label: "Groq",
      base: "https://api.groq.com/openai/v1",
      model: "llama-3.3-70b-versatile",
      keyHint: "gsk_…",
      keyUrl: "https://console.groq.com/keys",
      note: "Muito rápido; plano gratuito com limite por minuto.",
    },
    openrouter: {
      id: "openrouter",
      label: "OpenRouter",
      base: "https://openrouter.ai/api/v1",
      model: "meta-llama/llama-3.3-70b-instruct:free",
      keyHint: "sk-or-…",
      keyUrl: "https://openrouter.ai/keys",
      note: "Acesso a vários modelos, inclusive gratuitos.",
    },
    openai: {
      id: "openai",
      label: "OpenAI",
      base: "https://api.openai.com/v1",
      model: "gpt-4o-mini",
      keyHint: "sk-…",
      keyUrl: "https://platform.openai.com/api-keys",
      note: "Pago por uso; costuma custar centavos por conversa.",
    },
    custom: {
      id: "custom",
      label: "Outro (OpenAI compatível)",
      base: "",
      model: "",
      keyHint: "sua chave",
      keyUrl: "",
      note: "Ollama, LM Studio, vLLM ou qualquer gateway com /chat/completions.",
    },
  };

  let config = read();
  let locked = false;   // chave fornecida pela organização (versão da plateia)

  /* ---------- configuração ---------- */
  function read() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.key || !parsed.model) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  /**
   * Usa a configuração fornecida pela organização (arquivo js/ai-publica.js).
   * Fica travada: a pessoa usa a IA, mas não vê nem troca a chave.
   * Chamar sem argumento destrava e volta a ler a configuração do navegador.
   */
  function useProvided(raw) {
    if (!raw || !raw.key || !raw.model) {
      locked = false;
      config = read();
      return null;
    }
    config = {
      provider: PROVIDERS[raw.provider] ? raw.provider : "custom",
      key: String(raw.key).trim(),
      model: String(raw.model).trim(),
      base: String(raw.base || "").trim().replace(/\/+$/, ""),
      mode: "ai",
      connectedAt: Date.now(),
      managed: true,
    };
    locked = true;
    return config;
  }

  /* a versão da plateia já nasce com a configuração da organização, se existir */
  if (window.HERAFIT_PLATEIA && window.HERAFIT_AI) useProvided(window.HERAFIT_AI);

  function isLocked() { return locked; }

  function save(next) {
    if (locked) throw new Error("Nesta versão a IA é configurada pela organização.");
    const clean = {
      provider: PROVIDERS[next.provider] ? next.provider : "custom",
      key: String(next.key || "").trim(),
      model: String(next.model || "").trim(),
      base: String(next.base || "").trim().replace(/\/+$/, ""),
      mode: next.mode === "local" ? "local" : "ai",
      connectedAt: next.connectedAt || Date.now(),
    };
    if (!clean.key || !clean.model) throw new Error("Informe a chave e o modelo.");
    if (clean.provider === "custom" && !/^https?:\/\//.test(clean.base)) {
      throw new Error("Para provedores personalizados, informe a URL base (https://…).");
    }
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
    } catch (e) {
      throw new Error("Não foi possível salvar a configuração neste navegador.");
    }
    config = clean;
    return clean;
  }

  function clear() {
    if (locked) return;
    try { localStorage.removeItem(CONFIG_KEY); } catch (e) { /* ignora */ }
    config = null;
  }

  function current() { return config; }

  function isConfigured() { return !!(config && config.key && config.model && endpoint()); }

  function isActive() { return isConfigured() && config.mode !== "local"; }

  function setMode(mode) {
    if (!config) return null;
    config.mode = mode === "local" ? "local" : "ai";
    if (!locked) {
      try { localStorage.setItem(CONFIG_KEY, JSON.stringify(config)); } catch (e) { /* ignora */ }
    }
    return config;
  }

  function endpoint(cfg) {
    const c = cfg || config;
    if (!c) return "";
    const preset = PROVIDERS[c.provider];
    const base = (preset && preset.base ? preset.base : c.base || "").replace(/\/+$/, "");
    return base ? base + "/chat/completions" : "";
  }

  function provider(id) { return PROVIDERS[id] || PROVIDERS.custom; }
  function providers() { return Object.keys(PROVIDERS).map((k) => PROVIDERS[k]); }

  function maskedKey(key) {
    const k = String(key || "");
    if (k.length <= 8) return "••••";
    return "••••••" + k.slice(-4);
  }

  /* ---------- retrato dos dados do usuário ---------- */
  function num(v, digits) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    const f = Math.pow(10, digits == null ? 0 : digits);
    return Math.round(n * f) / f;
  }

  function snapshot() {
    const s = Store.state;
    const p = s.profile || {};
    const g = Store.goals();
    const today = Store.dateKey(new Date());
    const d = Store.day(today);
    const totals = Store.dayTotals(today);
    const plan = Store.planFor(today);
    const workout = plan ? Store.findWorkout(plan) : null;

    const meals = {};
    MEALS.forEach((m) => {
      const list = (d.meals && d.meals[m.id]) || [];
      if (list.length) {
        meals[m.id] = list.map((x) => x.name + " " + x.grams + "g (" + num(x.kcal) + " kcal)");
      }
    });

    const history = (s.history || []).slice(-8).reverse().map((h) => ({
      data: h.date,
      ficha: h.name || "",
      minutos: num(h.minutes),
      series: num(h.totalSets),
      volumeKg: num(h.volume),
    }));

    const records = (s.workouts || [])
      .flatMap((w) => w.exercises.map((ex) => ({ exId: ex.exId, weight: ex.weight || 0 })))
      .filter((x) => x.weight > 0)
      .map((x) => {
        const info = Store.findExercise(x.exId);
        return { exercicio: info ? info.name : x.exId, kg: num(x.weight, 1) };
      })
      .sort((a, b) => b.kg - a.kg)
      .slice(0, 8);

    const liga = (s.competitions || []).slice(0, 4).map((c) => {
      const board = Store.compLeaderboard(c);
      const rows = (board && board.rows) || [];
      const mine = rows.findIndex((r) => r.me);
      return {
        titulo: c.title,
        tipo: c.type,
        minhaPosicao: mine >= 0 ? mine + 1 : null,
        participantes: rows.length,
        diasRestantes: Store.compDaysLeft(c.id),
      };
    });

    return {
      data: today,
      perfil: {
        nome: p.name || "Atleta",
        sexo: p.sex === "f" ? "feminino" : "masculino",
        idade: num(p.age),
        alturaCm: num(p.heightCm),
        pesoKg: num(Store.currentWeight() || p.weightKg, 1),
        imc: num(Store.bmi(), 1),
        objetivo: p.goal,
        nivel: p.level,
        equipamento: p.equipment,
        diasPorSemana: num(p.daysPerWeek),
        fatorAtividade: num(p.activity, 2),
      },
      metas: { kcal: num(g.kcal), proteinaG: num(g.p), carboG: num(g.c), gorduraG: num(g.f), aguaMl: num(g.water) },
      hoje: {
        kcal: num(totals.kcal),
        proteinaG: num(totals.p, 1),
        carboG: num(totals.c, 1),
        gorduraG: num(totals.f, 1),
        faltaKcal: num(g.kcal - totals.kcal),
        aguaMl: num(d.water),
        kcalEsporte: num(Store.burnedOn(today)),
        refeicoes: meals,
        score: num(Store.dailyScore()),
      },
      treinoDeHoje: workout
        ? {
            ficha: workout.name,
            exercicios: workout.exercises.map((ex) => {
              const info = Store.findExercise(ex.exId);
              return {
                nome: info ? info.name : ex.exId,
                grupo: info ? info.group : "",
                series: ex.sets,
                reps: ex.reps,
                kg: num(ex.weight, 1),
              };
            }),
          }
        : null,
      ultimosTreinos: history,
      cargasAtuais: records,
      progresso: {
        sequenciaDias: Store.streak(),
        pontos: Store.points(),
        kg30d: num(Store.weightDelta(30), 1),
        treinosNaSemana: Store.weekWorkouts(),
      },
      liga: liga,
      quadras: COURTS.map((c) => ({ nome: c.name, esporte: c.sport })),
      esportesNaSemana: (() => {
        const w = Store.sportsWeek();
        return { sessoes: num(w.count), minutos: num(w.minutes), kcal: num(w.kcal) };
      })(),
    };
  }

  function systemPrompt() {
    const data = JSON.stringify(snapshot());
    return [
      "Você é o HeraFit Coach, personal trainer e nutricionista esportivo virtual do aplicativo HeraFit.",
      "Responda sempre em português do Brasil, direto e prático, com no máximo 200 palavras.",
      "Use SEMPRE os dados reais do usuário que estão no JSON abaixo antes de sugerir qualquer coisa (cargas, calorias, séries).",
      "Quando faltar um dado, diga o que falta em vez de inventar.",
      "Nunca prescreva medicamentos, hormônios ou dietas extremas; em caso de dor, lesão, gestação ou doença, recomende procurar um profissional de saúde.",
      "Formate com poucos destaques: no máximo 3 títulos curtos em negrito e listas de até 5 itens. Nada de tabelas.",
      "Não mostre seu raciocínio, rascunho nem plano da resposta: entregue só a resposta final, pronta para o usuário.",
      "Se a pergunta não for sobre treino, nutrição, esporte, recuperação ou uso do app, responda em 2 frases e traga a conversa de volta ao objetivo do usuário.",
      "DADOS DO USUÁRIO (JSON):",
      data,
    ].join("\n");
  }

  /* ---------- ferramentas ---------- */
  const TOOLS = [
    {
      type: "function",
      function: {
        name: "consultar_dados",
        description:
          "Consulta uma seção específica dos dados do usuário quando você precisa de mais detalhe do que o resumo. Seções: perfil, hoje, treinos, progresso, liga, esportes.",
        parameters: {
          type: "object",
          properties: {
            secao: { type: "string", enum: ["perfil", "hoje", "treinos", "progresso", "liga", "esportes"] },
          },
          required: ["secao"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "buscar_exercicio",
        description: "Busca exercícios do catálogo pelo nome ou grupo muscular. Devolve execução, dica, nível e equipamento.",
        parameters: {
          type: "object",
          properties: { termo: { type: "string", description: "Nome ou grupo, ex.: supino, glúteo, costas" } },
          required: ["termo"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "calcular_alimento",
        description: "Procura um alimento na base (77 itens) e devolve calorias e macros para a quantidade informada.",
        parameters: {
          type: "object",
          properties: {
            alimento: { type: "string", description: "Nome do alimento, ex.: frango, arroz, banana" },
            gramas: { type: "number", description: "Quantidade em gramas (padrão 100)" },
          },
          required: ["alimento"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "montar_treino",
        description: "Gera uma prévia de ficha de treino respeitando dias, objetivo, local e nível. Não salva nada — serve para você sugerir.",
        parameters: {
          type: "object",
          properties: {
            dias: { type: "number", description: "Dias por semana (1 a 6)" },
            objetivo: { type: "string", enum: ["cut", "bulk", "maintain"] },
            local: { type: "string", enum: ["academia", "casa"] },
            nivel: { type: "string", enum: ["iniciante", "intermediario", "avancado"] },
          },
          required: ["dias"],
        },
      },
    },
  ];

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function runTool(name, args) {
    const a = args && typeof args === "object" ? args : {};
    try {
      if (name === "consultar_dados") {
        const data = snapshot();
        const secao = String(a.secao || "hoje");
        const map = {
          perfil: { perfil: data.perfil, metas: data.metas },
          metas: data.metas,
          hoje: data.hoje,
          treinos: { treinoDeHoje: data.treinoDeHoje, ultimosTreinos: data.ultimosTreinos, cargasAtuais: data.cargasAtuais },
          progresso: data.progresso,
          liga: data.liga,
          esportes: { esportesNaSemana: data.esportesNaSemana, quadras: data.quadras },
        };
        return JSON.stringify(map[secao] || map.hoje);
      }

      if (name === "buscar_exercicio") {
        const q = normalize(a.termo);
        const list = EXERCISES.filter((e) => !q || normalize(e.name).includes(q) || normalize(e.group).includes(q)).slice(0, 4);
        return JSON.stringify(
          list.map((e) => ({
            nome: e.name,
            grupo: e.group,
            equipamento: e.equipment,
            nivel: e.level,
            execucao: e.steps,
            dica: e.tip,
          }))
        );
      }

      if (name === "calcular_alimento") {
        const q = normalize(a.alimento);
        const food =
          FOODS.find((f) => normalize(f.name) === q) ||
          FOODS.find((f) => normalize(f.name).includes(q)) ||
          FOODS.find((f) => q && normalize(f.name).split(/[\s(]/)[0] === q);
        if (!food) return JSON.stringify({ erro: "Alimento não encontrado na base.", disponiveis: FOODS.slice(0, 6).map((f) => f.name) });
        const grams = Math.max(1, Math.min(2000, Number(a.gramas) || 100));
        const f = grams / 100;
        return JSON.stringify({
          alimento: food.name,
          gramas: grams,
          kcal: Math.round(food.kcal * f),
          proteinaG: num(food.p * f, 1),
          carboG: num(food.c * f, 1),
          gorduraG: num(food.f * f, 1),
        });
      }

      if (name === "montar_treino") {
        const plan = Store.generatePlan({
          days: Math.max(1, Math.min(6, Number(a.dias) || 3)),
          goal: a.objetivo,
          equipment: a.local,
          level: a.nivel,
        });
        return JSON.stringify(
          plan.map((w) => ({
            ficha: w.name,
            exercicios: w.exercises.map((ex) => {
              const info = Store.findExercise(ex.exId);
              return (info ? info.name : ex.exId) + " " + ex.sets + "x" + ex.reps;
            }),
          }))
        );
      }

      return JSON.stringify({ erro: "Ferramenta desconhecida: " + name });
    } catch (e) {
      return JSON.stringify({ erro: "Falha ao executar " + name });
    }
  }

  /* ---------- erros ---------- */
  function AIError(code, message, status) {
    const err = new Error(message);
    err.code = code;
    err.status = status || 0;
    return err;
  }

  async function errorFrom(res) {
    let detail = "";
    try {
      const body = await res.text();
      const parsed = JSON.parse(body);
      detail = (parsed.error && (parsed.error.message || parsed.error)) || parsed.message || "";
      if (typeof detail !== "string") detail = JSON.stringify(detail);
    } catch (e) { /* ignora */ }

    const map = {
      400: ["bad_request", "A requisição foi recusada pelo provedor."],
      401: ["unauthorized", "Chave inválida ou sem permissão. Confira a chave e o provedor."],
      403: ["forbidden", "A chave não tem acesso a este modelo."],
      404: ["not_found", "Modelo ou endpoint não encontrado. Revise o nome do modelo."],
      429: ["rate_limit", "Limite de uso atingido. Espere um pouco ou troque de modelo."],
    };
    const [code, msg] = map[res.status] || ["http_" + res.status, "O provedor respondeu com erro " + res.status + "."];
    const hint = res.status === 404 ? modelHint() : "";
    return AIError(code, msg + hint + (detail ? " (" + String(detail).slice(0, 160) + ")" : ""), res.status);
  }

  function modelHint() {
    const preset = provider(config && config.provider);
    const list = preset && preset.models;
    return list && list.length ? " Tente: " + list.join(", ") + "." : "";
  }

  /* ---------- streaming ---------- */
  async function readStream(res, onDelta, signal) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let text = "";
    let finish = "";
    const calls = [];

    const handle = (payload) => {
      const choice = payload.choices && payload.choices[0];
      if (!choice) return;
      const delta = choice.delta || {};
      if (typeof delta.content === "string" && delta.content) {
        text += delta.content;
        if (onDelta) onDelta(delta.content, text);
      }
      if (Array.isArray(delta.tool_calls)) {
        delta.tool_calls.forEach((tc) => {
          const idx = Number.isFinite(tc.index) ? tc.index : calls.length;
          if (!calls[idx]) calls[idx] = { id: "", name: "", args: "", extra: null };
          if (tc.id) calls[idx].id = tc.id;
          if (tc.function && tc.function.name) calls[idx].name = tc.function.name;
          if (tc.function && tc.function.arguments) calls[idx].args += tc.function.arguments;
          if (tc.extra_content) calls[idx].extra = tc.extra_content;
        });
      }
      if (choice.finish_reason) finish = choice.finish_reason;
    };

    while (true) {
      if (signal && signal.aborted) {
        try { reader.cancel(); } catch (e) { /* ignora */ }
        throw AIError("aborted", "Geração interrompida.");
      }
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n");
      buffer = parts.pop() || "";
      for (const raw of parts) {
        const line = raw.trim();
        if (!line || line.startsWith(":") || line.startsWith("event:")) continue;
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") continue;
        try { handle(JSON.parse(data)); } catch (e) { /* linha parcial */ }
      }
    }

    return { text: text.trim(), finish, toolCalls: calls.filter((c) => c && c.name) };
  }

  /**
   * Envia a conversa para o provedor configurado.
   * @param {{messages: Array, onDelta?: Function, signal?: AbortSignal}} opts
   */
  async function chat(opts) {
    const o = opts || {};
    if (!isConfigured()) throw AIError("not_configured", "Configure a chave para usar a IA avançada.");
    const cfg = config;
    const url = endpoint(cfg);

    const history = (o.messages || [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant"))
      .slice(-MAX_MESSAGES)
      .map((m) => ({ role: m.role, content: String(m.content || "").slice(0, 2000) }));

    let messages = [{ role: "system", content: systemPrompt() }].concat(history);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const onAbort = () => controller.abort();
    if (o.signal) o.signal.addEventListener("abort", onAbort);

    try {
      for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
        const res = await fetch(url, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + cfg.key,
          },
          body: JSON.stringify({
            model: cfg.model,
            messages,
            stream: true,
            temperature: 0.4,
            max_tokens: 1600,
            tools: TOOLS,
            tool_choice: "auto",
          }),
        });

        if (!res.ok) throw await errorFrom(res);
        const { text, toolCalls } = await readStream(res, o.onDelta, controller.signal);

        if (toolCalls.length) {
          messages = messages.concat([
            {
              role: "assistant",
              content: text || null,
              tool_calls: toolCalls.map((c, i) => {
                const call = {
                  id: c.id || "call_" + i,
                  type: "function",
                  function: { name: c.name, arguments: c.args || "{}" },
                };
                // Gemini 3 recusa a segunda rodada se não devolvermos o thought_signature
                if (c.extra) call.extra_content = c.extra;
                return call;
              }),
            },
          ]);
          toolCalls.forEach((c, i) => {
            let args = {};
            try { args = JSON.parse(c.args || "{}"); } catch (e) { args = {}; }
            messages.push({ role: "tool", tool_call_id: c.id || "call_" + i, content: runTool(c.name, args).slice(0, 4000) });
          });
          if (o.onReset) o.onReset();
          continue;
        }

        return { text: text || "", model: cfg.model, provider: cfg.provider };
      }
      return { text: "Não consegui concluir a análise agora. Tente reformular a pergunta.", model: cfg.model, provider: cfg.provider };
    } catch (e) {
      if (e && e.name === "AbortError") {
        if (o.signal && o.signal.aborted) throw AIError("aborted", "Geração interrompida.");
        throw AIError("timeout", "O provedor demorou demais para responder. Tente de novo.");
      }
      if (e && e.code) throw e;
      if (e instanceof TypeError) {
        throw AIError("network", "Não foi possível falar com o provedor. Verifique a conexão e se a API aceita chamadas do navegador (CORS).");
      }
      throw AIError("unknown", "Erro inesperado ao falar com a IA.");
    } finally {
      clearTimeout(timer);
      if (o.signal) o.signal.removeEventListener("abort", onAbort);
    }
  }

  /** Testa a configuração sem streaming (resposta mínima). */
  async function test(cfg) {
    const target = cfg || config;
    if (!target || !target.key) throw AIError("not_configured", "Informe a chave.");
    const url = endpoint(target);
    if (!url) throw AIError("no_base", "Informe a URL base do provedor.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(url, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + target.key },
        body: JSON.stringify({
          model: target.model,
          messages: [{ role: "user", content: "Responda apenas: ok" }],
          max_tokens: 8,
          stream: false,
        }),
      });
      if (!res.ok) throw await errorFrom(res);
      const data = await res.json();
      const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      return { ok: true, reply: String(reply || "").slice(0, 80) };
    } catch (e) {
      if (e && e.name === "AbortError") throw AIError("timeout", "Sem resposta em 20 segundos. Verifique a rede.");
      if (e && e.code) throw e;
      throw AIError("network", "Falha de rede. O provedor precisa permitir chamadas do navegador (CORS).");
    } finally {
      clearTimeout(timer);
    }
  }

  function messagesForAI() {
    return Store.coachMessages()
      .filter((m) => m.text)
      .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
  }

  return {
    PROVIDERS,
    providers,
    provider,
    isConfigured,
    isActive,
    isLocked,
    useProvided,
    config: current,
    save,
    clear,
    setMode,
    endpoint,
    maskedKey,
    snapshot,
    systemPrompt,
    tools: TOOLS,
    runTool,
    chat,
    test,
    messagesForAI,
  };
})();
