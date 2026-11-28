/* ============================================================
   Tela: Coach IA — modo local (regras) ou IA avançada (LLM)
   ============================================================ */

Views.coach = (function () {
  let typing = false;
  let timer = null;
  let lastChips = null;
  let lastActions = [];

  // estado da conversa com LLM
  let mode = "local";
  let modeTouched = false;  // usuário já escolheu o modo manualmente
  let editing = false;      // mostrando o formulário de configuração
  let streaming = null;     // { text }
  let streamError = null;   // { message, code }
  let controller = null;    // AbortController da requisição atual
  let boundRoot = null;     // o listener de clique é único por container

  const QUICK = [
    { id: "treino", label: "Treino de hoje", hint: "Ficha e carga sugerida", ask: "O que treino hoje?", icon: "dumbbell" },
    { id: "dieta", label: "Calorias restantes", hint: "Quanto ainda posso comer", ask: "Quanto falta de calorias?", icon: "apple" },
    { id: "carga", label: "Carga ideal", hint: "Quando subir o peso", ask: "Qual carga usar no supino?", icon: "spark" },
    { id: "liga", label: "Minha liga", hint: "Ranking e quanto falta", ask: "Como está a liga?", icon: "trophy" },
  ];

  const OPENERS = [
    { label: "Como melhoro meu supino?", hint: "Técnica e progressão", icon: "dumbbell" },
    { label: "Monto uma dieta de 2.000 kcal?", hint: "Macros, horários e opções", icon: "apple" },
    { label: "Estou estagnado no agachamento.", hint: "O que fazer quando trava", icon: "chart" },
    { label: "Posso treinar dois dias seguidos?", hint: "Recuperação e descanso", icon: "timer" },
  ];

  function inline(text) {
    return esc(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|\s)__([^_]+)__(\s|$)/g, "$1<strong>$2</strong>$3")
      .replace(/(^|\s)\*([^*\n]+)\*/g, "$1<em>$2</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  // Markdown enxuto: parágrafos, listas com marcador (-, *, •) e listas numeradas
  function format(text) {
    const out = [];
    let list = "";
    const closeList = () => {
      if (list) {
        out.push("</" + list + ">");
        list = "";
      }
    };
    String(text || "")
      .split("\n")
      .forEach((raw) => {
        const line = raw.trim();
        if (!line) { closeList(); return; }
        const bullet = line.match(/^[-*•]\s+(.*)$/);
        const step = line.match(/^\d+[.)]\s+(.*)$/);
        if (bullet) {
          if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; }
          out.push("<li>" + inline(bullet[1]) + "</li>");
        } else if (step) {
          if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; }
          out.push("<li>" + inline(step[1]) + "</li>");
        } else {
          closeList();
          out.push("<p>" + inline(line) + "</p>");
        }
      });
    closeList();
    return out.join("");
  }

  function aiReady() {
    return AI.isConfigured();
  }

  function aiAllowed() {
    return !window.HERAFIT_DEMO || !!window.HERAFIT_PLATEIA;
  }

  function isAI() {
    return mode === "ai" && aiReady() && aiAllowed();
  }

  function chipsOf() {
    return lastChips && lastChips.length ? lastChips : Coach.suggestions();
  }

  function bubble(m, isLast) {
    const body = format(m.text);
    if (m.role === "user") {
      return `<div class="msg me"><div class="msg-bubble">${body}</div></div>`;
    }
    const badge = m.source === "ai" ? `<span class="msg-src" title="Resposta gerada por modelo de linguagem">IA</span>` : "";
    const actions =
      isLast && lastActions.length && !isAI()
        ? `<div class="msg-actions">${lastActions
            .map((a, i) => `<button type="button" class="btn btn-sm" data-action="${i}">${esc(a.label)}</button>`)
            .join("")}</div>`
        : "";
    return `<div class="msg coach">
      <span class="msg-avatar" aria-hidden="true">HF</span>
      <div class="msg-body"><div class="msg-bubble">${body}</div>${badge}${actions}</div>
    </div>`;
  }

  function streamingBubble() {
    const text = streaming && streaming.text ? format(streaming.text) : "";
    const body = text || `<span class="dot"></span><span class="dot"></span><span class="dot"></span>`;
    return `<div class="msg coach" id="liveMsg">
      <span class="msg-avatar" aria-hidden="true">HF</span>
      <div class="msg-body"><div class="msg-bubble">${body}<span class="caret" aria-hidden="true"></span></div><span class="msg-src">IA</span></div>
    </div>`;
  }

  /* ---------- cartão de configuração ---------- */
  function modelOptions(p) {
    return (p.models || []).map((m) => `<option value="${esc(m)}"></option>`).join("");
  }

  function setupHTML() {
    if (AI.isLocked()) {
      const cfg = AI.config() || {};
      const p = AI.provider(cfg.provider);
      return `<div class="ai-setup card">
        <div class="ai-setup-head">
          <span class="ai-orb" aria-hidden="true">IA</span>
          <div>
            <h2>IA fornecida pela organização</h2>
            <p>Esta versão já vem com a IA conectada. A chave é gerenciada por quem publicou o site — você usa, mas <strong>não vê nem altera</strong> a credencial.</p>
          </div>
        </div>
        <div class="ai-managed">
          <div><span>Provedor</span><b>${esc(p.label)}</b></div>
          <div><span>Modelo</span><b>${esc(cfg.model || "—")}</b></div>
          <div><span>Chave</span><b>•••• gerenciada</b></div>
        </div>
        <div class="ai-setup-actions">
          <button type="button" class="btn btn-primary btn-sm" id="aiUseManaged">Usar a IA agora</button>
          <button type="button" class="btn btn-ghost btn-sm" id="aiCancel">Responder no modo local</button>
        </div>
        <p class="ai-privacy">${icon("lock")} Cada pergunta envia um resumo dos seus dados fictícios ao provedor escolhido. Nada do seu aparelho é guardado.</p>
      </div>`;
    }
    if (window.HERAFIT_PLATEIA) {
      return `<div class="ai-setup card">
        <div class="ai-setup-head">
          <span class="ai-orb" aria-hidden="true">IA</span>
          <div>
            <h2>IA ainda não configurada</h2>
            <p>Esta é a versão de demonstração: a IA avançada é ligada pela organização que publicou o site. Enquanto isso, o <strong>modo local</strong> responde normalmente com os dados de exemplo.</p>
          </div>
        </div>
        <div class="ai-setup-actions">
          <button type="button" class="btn btn-primary btn-sm" id="aiCancel">Responder no modo local</button>
        </div>
      </div>`;
    }
    const cfg = AI.config();
    const activeId = (cfg && cfg.provider) || "gemini";
    const p = AI.provider(activeId);
    return `<div class="ai-setup card">
      <div class="ai-setup-head">
        <span class="ai-orb" aria-hidden="true">IA</span>
        <div>
          <h2>Conectar uma IA de verdade</h2>
          <p>O HeraFit usa a <strong>sua</strong> chave de API — sem servidor intermediário e sem custo embutido no app. A chave fica salva apenas neste navegador.</p>
        </div>
      </div>

      <div class="grid c2" style="gap:12px">
        <label class="field">
          <span>Provedor</span>
          <select id="aiProvider">
            ${AI.providers()
              .map((x) => `<option value="${x.id}" ${x.id === activeId ? "selected" : ""}>${esc(x.label)}</option>`)
              .join("")}
          </select>
        </label>
        <label class="field">
          <span>Modelo</span>
          <input id="aiModel" type="text" list="aiModelList" value="${esc((cfg && cfg.model) || p.model)}" placeholder="${esc(p.model || "nome-do-modelo")}" autocomplete="off" spellcheck="false">
          <datalist id="aiModelList">${modelOptions(p)}</datalist>
        </label>
      </div>

      <label class="field" style="margin-top:10px">
        <span>Chave de API ${p.keyUrl ? `<a href="${p.keyUrl}" target="_blank" rel="noopener" class="ai-link">onde pegar</a>` : ""}</span>
        <input id="aiKey" type="password" placeholder="${esc(p.keyHint || "cole a chave aqui")}" autocomplete="off" spellcheck="false" value="${esc((cfg && cfg.key) || "")}">
      </label>

      <label class="field" id="aiBaseWrap" style="margin-top:10px;display:${activeId === "custom" ? "flex" : "none"}">
        <span>URL base (OpenAI compatível)</span>
        <input id="aiBase" type="text" placeholder="http://localhost:11434/v1" value="${esc((cfg && cfg.base) || "")}" autocomplete="off" spellcheck="false">
      </label>

      <p class="ai-note" id="aiProviderNote">${esc(p.note || "")}</p>

      <div class="ai-setup-actions">
        <button type="button" class="btn btn-ghost btn-sm" id="aiTest">Testar conexão</button>
        <button type="button" class="btn btn-primary btn-sm" id="aiConnect">Salvar e ativar</button>
        <button type="button" class="btn btn-ghost btn-sm" id="aiCancel">Usar modo local</button>
      </div>

      <p class="ai-privacy">
        ${icon("lock")} Neste modo, um resumo dos seus dados (perfil, treino e dieta do dia) é enviado ao provedor escolhido para gerar a resposta.
        Nada é enviado enquanto você não ativar. Use uma chave de teste e revogue depois, se quiser.
      </p>
    </div>`;
  }

  function aiStatusBar() {
    if (!isAI()) return "";
    const cfg = AI.config();
    const p = AI.provider(cfg.provider);
    if (AI.isLocked()) {
      return `<div class="ai-status">
        <span class="ai-dot" aria-hidden="true"></span>
        <span><strong>${esc(p.label)}</strong> · ${esc(cfg.model)}</span>
        <span class="ai-managed-tag">chave da organização</span>
        <button type="button" class="ai-status-btn" id="aiConfig">como funciona</button>
      </div>`;
    }
    return `<div class="ai-status">
      <span class="ai-dot" aria-hidden="true"></span>
      <span><strong>${esc(p.label)}</strong> · ${esc(cfg.model)}</span>
      <button type="button" class="ai-status-btn" id="aiConfig">Ajustar</button>
      <button type="button" class="ai-status-btn" id="aiDisconnect">Desconectar</button>
    </div>`;
  }

  function errorHTML() {
    if (!streamError) return "";
    return `<div class="ai-error">
      <strong>Não deu para falar com a IA.</strong>
      <span>${esc(streamError.message)}</span>
      <div class="ai-error-actions">
        <button type="button" class="btn btn-sm" id="aiRetry">Tentar de novo</button>
        <button type="button" class="btn btn-ghost btn-sm" id="aiFallback">Responder no modo local</button>
      </div>
    </div>`;
  }

  function quickHTML(items) {
    return `<div class="coach-quick">
      ${items
        .map(
          (q) => `<button type="button" class="coach-quick-card" data-ask="${esc(q.ask || q.label)}">
            <span class="qc-ico" aria-hidden="true">${icon(q.icon)}</span>
            <span class="qc-txt"><strong>${esc(q.label)}</strong><small>${esc(q.hint || "")}</small></span>
          </button>`
        )
        .join("")}
    </div>`;
  }

  /* ---------- painel de contexto (estilo dashboard) ---------- */
  function last7() {
    const today = Store.dateKey(new Date());
    const out = [];
    for (let i = 6; i >= 0; i--) out.push(Store.addDays(today, -i));
    return out;
  }

  function dayKcal(key) {
    const d = Store.state.days && Store.state.days[key];
    if (!d || !d.meals) return 0;
    let n = 0;
    Object.keys(d.meals).forEach((m) =>
      (d.meals[m] || []).forEach((e) => {
        n += Number(e.kcal) || 0;
      })
    );
    return Math.round(n);
  }

  function dayWater(key) {
    const d = Store.state.days && Store.state.days[key];
    return d ? Number(d.water) || 0 : 0;
  }

  function daySets(key) {
    return (Store.state.history || [])
      .filter((h) => h.date === key)
      .reduce((n, h) => n + (Number(h.setsDone) || 0), 0);
  }

  function sparkline(values) {
    const v = (values || []).map((x) => Number(x) || 0);
    if (v.length < 2) return "";
    const w = 74;
    const h = 28;
    const pad = 3;
    const max = Math.max(1, Math.max.apply(null, v));
    const stepX = (w - pad * 2) / (v.length - 1);
    const pts = v.map((x, i) => [pad + i * stepX, h - pad - (x / max) * (h - pad * 2)]);
    const line = pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    const area =
      "M" + pad + "," + (h - pad) + "L" + line.split(" ").join("L") + "L" + (pad + stepX * (v.length - 1)).toFixed(1) + "," + (h - pad) + "Z";
    return `<svg class="dstat-spark" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <path class="spark-area" d="${area}"/><polyline class="spark-line" points="${line}"/>
    </svg>`;
  }

  function statCard(o) {
    return `<article class="dstat">
      <div class="dstat-head">
        <span class="dstat-ico" aria-hidden="true">${icon(o.icon)}</span>
        <span class="dstat-label">${esc(o.label)}</span>
      </div>
      <div class="dstat-main">
        <strong class="dstat-value">${o.value}${o.unit ? `<small>${esc(o.unit)}</small>` : ""}</strong>
        <span class="dstat-sub">${esc(o.sub)}</span>
      </div>
      ${o.delta ? `<span class="dstat-delta${o.quiet ? " quiet" : ""}">${esc(o.delta)}</span>` : `<span class="dstat-delta quiet">—</span>`}
      ${o.visual || ""}
    </article>`;
  }

  function dashHTML() {
    const today = Store.dateKey(new Date());
    const g = Store.goals();
    const back = last7();
    const hist = Store.state.history || [];

    const week = Store.weekWorkouts();
    const weekStart = Store.addDays(today, -((Store.parseKey(today).getDay() + 6) % 7));
    let planned = 0;
    for (let i = 0; i < 7; i++) if (Store.planFor(Store.addDays(weekStart, i))) planned++;
    let before = 0;
    for (let i = 1; i <= 7; i++) if (hist.some((h) => h.date === Store.addDays(weekStart, -i))) before++;
    const diff = week - before;

    const eaten = dayKcal(today);
    const leftKcal = Math.max(0, Math.round(g.kcal - eaten));
    const pctEat = g.kcal ? Math.min(100, Math.round((eaten / g.kcal) * 100)) : 0;

    const water = dayWater(today);
    const pctWater = g.water ? Math.min(100, Math.round((water / g.water) * 100)) : 0;

    const comps = Store.state.competitions || [];
    const comp = comps.find((c) => c.joined) || comps[0] || null;
    let league = { value: "—", sub: "Sem liga ativa", delta: "Crie uma na aba Liga", quiet: true, visual: "" };
    if (comp) {
      const board = Store.compLeaderboard(comp);
      const me = board.me;
      const top = board.rows[0];
      const meta = Store.compMeta(comp.type);
      const lead = top && top.value ? top.value : 0;
      const share = lead && me ? Math.min(100, Math.round((me.value / lead) * 100)) : 0;
      const gap = top && me ? Math.max(0, top.value - me.value) : 0;
      const unit = gap === 1 && meta.unit === "treinos" ? "treino" : meta.unit;
      league = {
        value: me ? me.rank + "º" : "—",
        sub: `${comp.joined ? "de " + board.rows.length + " · " : ""}${comp.title || "Liga"}`,
        delta: top && me && !top.me ? `a ${fmt(gap)} ${unit} do 1º` : "você lidera a liga",
        visual: `<div class="dstat-ring" style="--p:${share}"><span>${share}%</span></div>`,
      };
    }

    return `<div class="coach-dash">
      ${statCard({
        icon: "dumbbell",
        label: "Treinos da semana",
        value: String(week),
        unit: planned ? "/" + planned : "",
        sub: planned ? "planejados para esta semana" : "registrados nesta semana",
        delta: diff === 0 ? "mesmo ritmo da semana passada" : (diff > 0 ? "+" : "") + diff + " vs semana passada",
        quiet: diff <= 0,
        visual: sparkline(back.map(daySets)),
      })}
      ${statCard({
        icon: "flame",
        label: "Calorias restantes",
        value: fmt(leftKcal),
        unit: "kcal",
        sub: "de " + fmt(g.kcal) + " kcal na meta",
        delta: pctEat + "% da meta já consumida",
        quiet: pctEat > 100,
        visual: sparkline(back.map(dayKcal)),
      })}
      ${statCard({
        icon: "water",
        label: "Água hoje",
        value: fmt(water),
        unit: "ml",
        sub: "de " + fmt(g.water) + " ml na meta",
        delta: pctWater + "% da meta",
        quiet: pctWater < 40,
        visual: sparkline(back.map(dayWater)),
      })}
      ${statCard(Object.assign({ icon: "trophy", label: "Liga" }, league))}
    </div>`;
  }

  function quickCards() {
    return isAI() ? quickHTML(OPENERS) : quickHTML(QUICK);
  }

  function threadHTML() {
    const messages = Store.coachMessages();

    if (mode === "ai" && (!aiReady() || editing)) return setupHTML();

    if (!messages.length && !typing && !streaming) {
      const name = Store.state.profile.name || "atleta";
      if (isAI()) {
        const cfg = AI.config();
        return `<div class="coach-welcome">
          <span class="coach-badge">HF</span>
          <h2>Olá, ${esc(name)}. Pergunte o que quiser.</h2>
          <p>Respostas abertas sobre treino, dieta, esporte e recuperação, com o seu histórico como contexto <span class="welcome-model">(${esc(cfg.model)})</span>.</p>
          ${quickCards()}
          <p class="ai-privacy">${icon("lock")} Um resumo dos seus dados é enviado ao provedor a cada pergunta. A conversa continua salva só aqui.</p>
        </div>`;
      }
      return `<div class="coach-welcome">
        <span class="coach-badge">HF</span>
        <h2>Olá, ${esc(name)}. Como posso ajudar?</h2>
        <p>Toque em um cartão para começar — ou escreva do seu jeito. Eu respondo com os <strong>seus dados</strong> e nada sai do seu dispositivo.</p>
        ${quickCards()}
        ${aiAllowed() && !aiReady() ? `<p class="ai-cta">Quer respostas sobre qualquer assunto? <button type="button" class="ai-link" id="aiOpenSetup">Conecte uma IA avançada</button></p>` : ""}
      </div>`;
    }

    return (
      messages.map((m, i) => bubble(m, i === messages.length - 1)).join("") +
      (streaming ? streamingBubble() : "") +
      (typing
        ? `<div class="msg coach typing"><span class="msg-avatar" aria-hidden="true">HF</span>
            <div class="msg-body"><div class="msg-bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div></div>
          </div>`
        : "") +
      errorHTML()
    );
  }

  function render() {
    if (!modeTouched) {
      const c0 = AI.config();
      mode = aiAllowed() && c0 && c0.mode === "ai" && AI.isConfigured() ? "ai" : "local";
    }

    return `<div class="page-head coach-head">
      <div>
        <p class="eyebrow">Assistente</p>
        <h1>Coach IA</h1>
        <p class="lede">${
          isAI()
            ? "IA avançada ligada: pergunte o que quiser sobre treino, dieta, esporte e recuperação."
            : "Escolha um cartão ou escreva sua dúvida. As respostas usam o seu histórico."
        }</p>
      </div>
      <div class="actions">
        <div class="seg ai-mode" id="coachMode" role="tablist" aria-label="Modo do assistente">
          <button type="button" role="tab" class="seg-pill ${mode === "local" ? "active" : ""}" data-mode="local" aria-selected="${mode === "local"}">Local</button>
          <button type="button" role="tab" class="seg-pill ${mode === "ai" ? "active" : ""}" data-mode="ai" aria-selected="${mode === "ai"}">IA avançada</button>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="coachClear">${icon("x")} Limpar conversa</button>
      </div>
    </div>

    <div class="coach-page">
      ${dashHTML()}

      <section class="coach-card" aria-label="Conversa com o Coach">
        ${aiStatusBar()}
        <div class="coach-thread" id="coachThread" aria-live="polite" aria-atomic="false"></div>
        <div class="coach-chips" id="coachChips"></div>
        <form class="coach-input" id="coachForm" autocomplete="off">
          <label class="sr-only" for="coachText">Mensagem para o Coach</label>
          <textarea id="coachText" rows="1" maxlength="${isAI() ? 1200 : 400}" placeholder="${
            isAI() ? "Pergunte qualquer coisa sobre treino e dieta…" : "Ex.: quanto levantar no supino hoje?"
          }"></textarea>
          <button class="btn btn-primary coach-send" type="submit" id="coachSend">
            <span class="coach-send-txt">Enviar</span>${icon("right")}
          </button>
        </form>
      </section>
    </div>`;
  }

  function scrollBottom() {
    const thread = document.getElementById("coachThread");
    if (thread) thread.scrollTop = thread.scrollHeight;
  }

  function paint() {
    const thread = document.getElementById("coachThread");
    if (!thread) return;
    const hasSetup = mode === "ai" && (!aiReady() || editing);
    thread.innerHTML = threadHTML();
    const card = thread.closest(".coach-card");
    if (card) {
      card.classList.toggle("is-setup", hasSetup);
      card.classList.toggle("is-empty", !hasSetup && !Store.coachMessages().length && !typing && !streaming);
    }
    const chips = document.getElementById("coachChips");
    if (chips) {
      chips.innerHTML =
        hasSetup || isAI()
          ? ""
          : chipsOf()
              .map((c) => `<button type="button" class="chip" data-ask="${esc(c)}">${esc(c)}</button>`)
              .join("");
    }
    const form = document.getElementById("coachForm");
    if (form) form.style.display = hasSetup ? "none" : "";
    const input = document.getElementById("coachText");
    if (input) input.disabled = !!streaming;
    const send = document.getElementById("coachSend");
    if (send) {
      send.disabled = false;
      send.innerHTML = streaming
        ? `<span class="coach-send-txt">Parar</span>${icon("x")}`
        : `<span class="coach-send-txt">Enviar</span>${icon("right")}`;
    }
    if (hasSetup) thread.scrollTop = 0;
    else scrollBottom();
  }

  function paintLive() {
    const node = document.getElementById("liveMsg");
    if (!node) return;
    const bubbleEl = node.querySelector(".msg-bubble");
    const text = streaming && streaming.text ? format(streaming.text) : "";
    bubbleEl.innerHTML =
      (text || `<span class="dot"></span><span class="dot"></span><span class="dot"></span>`) +
      `<span class="caret" aria-hidden="true"></span>`;
    scrollBottom();
  }

  /* ---------- fluxo local (regras) ---------- */
  function askLocal(value) {
    const answer = Coach.reply(value);
    lastChips = answer.chips && answer.chips.length ? answer.chips : Coach.suggestions();
    lastActions = answer.actions || [];
    typing = true;
    paint();
    clearTimeout(timer);
    timer = setTimeout(() => {
      Store.addCoachMessage("coach", answer.text, { chips: answer.chips, actions: answer.actions, source: "local" });
      typing = false;
      paint();
      const input = document.getElementById("coachText");
      if (input) input.focus({ preventScroll: true });
    }, 420);
  }

  /* ---------- fluxo IA (LLM) ---------- */
  async function askAI() {
    streamError = null;
    streaming = { text: "" };
    paint();
    controller = new AbortController();
    try {
      const res = await AI.chat({
        messages: AI.messagesForAI(),
        signal: controller.signal,
        onDelta: (chunk, full) => {
          if (!streaming) streaming = { text: "" };
          streaming.text = full;
          paintLive();
        },
        onReset: () => {
          if (streaming) streaming.text = "";
          paintLive();
        },
      });
      const text = (res && res.text) || "";
      streaming = null;
      controller = null;
      if (!text.trim()) {
        streamError = { message: "O modelo não devolveu texto. Tente reformular a pergunta." };
        paint();
        return;
      }
      Store.addCoachMessage("coach", text, { source: "ai", model: res.model });
      paint();
    } catch (e) {
      streaming = null;
      controller = null;
      if (e && e.code === "aborted") {
        paint();
        return;
      }
      streamError = { message: (e && e.message) || "Falha desconhecida.", code: (e && e.code) || "unknown" };
      paint();
    }
  }

  function ask(text) {
    const value = String(text || "").trim();
    if (!value) return;
    if (streaming) return;
    streamError = null;
    Store.addCoachMessage("user", value);
    if (isAI()) {
      typing = false;
      askAI();
    } else {
      askLocal(value);
    }
  }

  /* ---------- configuração ---------- */
  function readSetupForm(root) {
    const provider = root.querySelector("#aiProvider");
    const model = root.querySelector("#aiModel");
    const key = root.querySelector("#aiKey");
    const base = root.querySelector("#aiBase");
    return {
      provider: provider ? provider.value : "gemini",
      model: model ? model.value.trim() : "",
      key: key ? key.value.trim() : "",
      base: base ? base.value.trim() : "",
      mode: "ai",
    };
  }

  function bindSetup(root) {
    const sel = root.querySelector("#aiProvider");
    if (sel) {
      sel.addEventListener("change", () => {
        const p = AI.provider(sel.value);
        const modelEl = root.querySelector("#aiModel");
        const baseWrap = root.querySelector("#aiBaseWrap");
        const note = root.querySelector("#aiProviderNote");
        const list = root.querySelector("#aiModelList");
        if (modelEl) modelEl.value = p.model || "";
        if (list) list.innerHTML = modelOptions(p);
        if (baseWrap) baseWrap.style.display = sel.value === "custom" ? "flex" : "none";
        if (note) note.textContent = p.note || "";
      });
    }

    const test = root.querySelector("#aiTest");
    if (test) {
      test.addEventListener("click", async () => {
        const cfg = readSetupForm(root);
        if (!cfg.key) { toast("Cole a chave de API primeiro"); return; }
        test.disabled = true;
        test.textContent = "Testando…";
        try {
          const r = await AI.test(cfg);
          toast("Conexão ok" + (r.reply ? ": " + r.reply : ""));
        } catch (e) {
          toast(e.message || "Falha ao testar");
        } finally {
          test.disabled = false;
          test.textContent = "Testar conexão";
        }
      });
    }

    const connect = root.querySelector("#aiConnect");
    if (connect) {
      connect.addEventListener("click", () => {
        const cfg = readSetupForm(root);
        try {
          AI.save(cfg);
          AI.setMode("ai");
          mode = "ai";
          modeTouched = true;
          editing = false;
          toast("IA ativada · " + AI.provider(cfg.provider).label);
          go("coach");
        } catch (e) {
          toast(e.message || "Não foi possível salvar");
        }
      });
    }

    const cancel = root.querySelector("#aiCancel");
    if (cancel) {
      cancel.addEventListener("click", () => {
        mode = "local";
        modeTouched = true;
        editing = false;
        if (AI.isConfigured()) AI.setMode("local");
        go("coach");
      });
    }
  }

  function mount(root) {
    const cfg = AI.config();
    if (!modeTouched) mode = aiAllowed() && cfg && cfg.mode === "ai" && AI.isConfigured() ? "ai" : "local";

    const messages = Store.coachMessages();
    const lastCoach = messages.slice().reverse().find((m) => m.role === "coach");
    lastChips = lastCoach && lastCoach.chips ? lastCoach.chips : null;
    lastActions = lastCoach && lastCoach.actions ? lastCoach.actions : [];
    typing = false;
    streaming = null;
    streamError = null;
    paint();
    bindSetup(root);

    const form = root.querySelector("#coachForm");
    const input = root.querySelector("#coachText");

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (streaming) {
          if (controller) controller.abort();
          return;
        }
        const v = input.value;
        input.value = "";
        input.style.height = "";
        ask(v);
      });
    }

    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
        }
      });

      input.addEventListener("input", () => {
        input.style.height = "auto";
        input.style.height = Math.min(140, input.scrollHeight) + "px";
      });
    }

    if (boundRoot !== root) {
      root.addEventListener("click", handleClick);
      boundRoot = root;
    }
    addCleanup(() => {
      clearTimeout(timer);
      if (controller) controller.abort();
    });
    scrollBottom();
  }

  function handleClick(e) {
    const modeBtn = e.target.closest("[data-mode]");
    if (modeBtn) {
        const next = modeBtn.getAttribute("data-mode");
        modeTouched = true;
        editing = false;
        mode = next;
        if (AI.isConfigured()) AI.setMode(next);
        go("coach");
        return;
      }

      const askEl = e.target.closest("[data-ask]");
      if (askEl) {
        ask(askEl.getAttribute("data-ask"));
        return;
      }

      const actEl = e.target.closest("[data-action]");
      if (actEl) {
        const action = lastActions[Number(actEl.getAttribute("data-action"))];
        if (!action) return;
        if (action.start) {
          Store.startSession(action.start);
          go("sessao");
        } else if (action.route) {
          go(action.route);
        }
        return;
      }

      if (e.target.closest("#aiUseManaged")) {
        editing = false;
        mode = "ai";
        modeTouched = true;
        go("coach");
        return;
      }
      if (e.target.closest("#aiOpenSetup")) {
        mode = "ai";
        modeTouched = true;
        editing = true;
        go("coach");
        return;
      }
      if (e.target.closest("#aiDisconnect")) {
        confirmModal({
          title: "Desconectar a IA",
          text: "A chave será apagada deste navegador. A conversa continua salva e o modo local volta a responder.",
          confirm: "Desconectar",
          danger: true,
          onConfirm: () => {
            AI.clear();
            mode = "local";
            modeTouched = true;
            editing = false;
            go("coach");
            toast("IA desconectada");
          },
        });
        return;
      }
      if (e.target.closest("#aiConfig")) {
        editing = true;
        mode = "ai";
        modeTouched = true;
        go("coach");
        return;
      }
      if (e.target.closest("#aiRetry")) {
        askAI();
        return;
      }
      if (e.target.closest("#aiFallback")) {
        const last = Store.coachMessages().slice().reverse().find((m) => m.role === "user");
        streamError = null;
        if (last) {
          const answer = Coach.reply(last.text);
          Store.addCoachMessage("coach", answer.text, { chips: answer.chips, actions: answer.actions, source: "local" });
        }
        paint();
        return;
      }

      if (e.target.closest("#coachClear")) {
        confirmModal({
          title: "Limpar conversa",
          text: "O histórico do Coach será apagado. Seus treinos, dietas e ligas continuam intactos.",
          confirm: "Limpar",
          danger: true,
          onConfirm: () => {
            Store.clearCoach();
            lastChips = null;
            lastActions = [];
            streamError = null;
            paint();
            toast("Conversa apagada");
          },
        });
      }
  }

  return { render, mount };
})();
