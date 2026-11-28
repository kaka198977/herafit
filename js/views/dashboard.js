/* ============================================================
   Tela: Início / Dashboard — HeraFit
   ============================================================ */

Views.dashboard = (function () {
  const COVERS = [IMG.workouts.a, IMG.workouts.b, IMG.workouts.c];

  function greeting() {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  }

  function render() {
    const today = Store.dateKey(new Date());
    const goals = Store.goals();
    const totals = Store.dayTotals(today);
    const d = Store.day(today);
    const plan = Store.planFor(today);
    const main = plan[0] || null;
    const mainIdx = main ? Store.state.workouts.findIndex((w) => w.id === main.id) : -1;
    const session = Store.session();
    const weight = Store.currentWeight();
    const delta = Store.weightDelta(30);
    const streak = Store.streak();
    const week = Store.weekActivity();
    const weekCount = Store.weekWorkouts();
    const burned = Store.burnedOn(today);
    const score = Store.dailyScore(today);

    const remaining = goals.kcal - totals.kcal;
    const over = remaining < 0;

    let hero;
    if (session) {
      const sw = Store.findWorkout(session.workoutId);
      const swIdx = sw ? Store.state.workouts.findIndex((w) => w.id === sw.id) : -1;
      hero = `<div class="hero has-img" style="${bgImage(COVERS[Math.max(0, swIdx) % COVERS.length])}">
        <div class="hero-copy">
          <span class="pill">${icon("timer")} Treino em andamento</span>
          <h2>${esc(sw ? sw.name : "Treino")}</h2>
          <p class="hero-sub">Você tem um treino aberto. Vamos finalizar?</p>
          <div class="hero-actions">
            <button class="btn" id="resumeBtn">${icon("play")} Continuar treino</button>
          </div>
        </div>
      </div>`;
    } else if (main) {
      hero = `<div class="hero has-img" style="${bgImage(COVERS[Math.max(0, mainIdx) % COVERS.length])}">
        <div class="hero-copy">
          <span class="pill">${icon("spark")} Treino de hoje</span>
          <h2>${esc(main.name)}</h2>
          <p class="hero-sub">${main.exercises.length} exercícios · ${Store.totalSets(main)} séries · ~${Store.estimateMinutes(main)} min</p>
          <div class="hero-actions">
            <button class="btn" data-start="${main.id}">${icon("play")} Iniciar treino</button>
            <a class="btn btn-ghost" href="#/treinos">Ver ficha</a>
          </div>
        </div>
        <div class="hero-badge">${ring({ size: 112, stroke: 9, value: Store.totalSets(main), max: Store.totalSets(main) || 1, label: Store.totalSets(main), unit: "séries" })}</div>
      </div>`;
    } else {
      hero = `<div class="hero has-img" style="${bgImage(IMG.hero)}">
        <div class="hero-copy">
          <span class="pill neutral">Dia de descanso</span>
          <h2>Recuperar também é treinar</h2>
          <p class="hero-sub">Nenhum treino agendado para hoje. Que tal jogar um esporte ou revisar a dieta?</p>
          <div class="hero-actions">
            <a class="btn" href="#/esportes">${icon("ball")} Ver esportes</a>
            <a class="btn btn-ghost" href="#/agenda">${icon("calendar")} Abrir agenda</a>
          </div>
        </div>
      </div>`;
    }

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">${dateLabel(today)}</p>
          <h1>${greeting()}, ${esc(firstName())}</h1>
        </div>
        <div class="actions">
          <span class="pill ${score >= 70 ? "" : "neutral"}" title="Score do dia: treino, calorias, proteína, água e esporte">${icon("target")} Score ${score}</span>
          <span class="pill neutral">${icon("star")} ${fmt(Store.points())} pts</span>
          <a class="btn btn-ghost btn-sm" href="#/biblioteca">${icon("book")} Exercícios</a>
        </div>
      </div>

      ${hero}

      <div class="grid stats">
        <div class="card stat">
          <span class="stat-label">${icon("flame")} Calorias</span>
          <span class="stat-value">${fmt(totals.kcal)}<small> / ${fmt(goals.kcal)}</small></span>
          <span class="stat-foot">${
            over
              ? `<b style="color:var(--danger)">${fmt(Math.abs(remaining))} kcal acima</b> da meta`
              : `<b>${fmt(remaining)} kcal</b> restantes`
          }</span>
        </div>
        <div class="card stat">
          <span class="stat-label">${icon("water")} Água</span>
          <span class="stat-value">${fmt1(d.water / 1000)}<small> L</small></span>
          <span class="stat-foot">meta de <b>${fmt1(goals.water / 1000)} L</b> · ${Math.round((d.water / (goals.water || 1)) * 100)}%</span>
        </div>
        <div class="card stat">
          <span class="stat-label">${icon("scale")} Peso atual</span>
          <span class="stat-value">${fmt1(weight)}<small> kg</small></span>
          <span class="stat-foot">${
            delta === 0
              ? "sem variação em 30 dias"
              : `<b style="color:${delta < 0 ? "var(--ok)" : "var(--carb)"}">${delta > 0 ? "+" : ""}${fmt1(delta)} kg</b> em 30 dias`
          }</span>
        </div>
      </div>

      <div class="grid grid-2-side" style="margin-top:16px">
        <div class="card">
          <div class="card-title">
            <h2>${icon("target")} Macros de hoje</h2>
            <a href="#/dietas" class="link-btn">Registrar refeição</a>
          </div>
          ${macroBar("Proteína", "var(--protein)", totals.p, goals.p)}
          ${macroBar("Carboidrato", "var(--carb)", totals.c, goals.c)}
          ${macroBar("Gordura", "var(--fat)", totals.f, goals.f)}
          <div class="divider"></div>
          <div class="row" style="padding:4px 0;border:0">
            <div class="row-main">
              <div class="row-title">Calorias do dia</div>
              <div class="row-sub">${fmt(totals.kcal)} de ${fmt(goals.kcal)} kcal${burned ? ` · ${fmt(burned)} kcal gastas em esporte` : ""}</div>
            </div>
            <div class="row-right"><span class="row-num">${Math.round((totals.kcal / (goals.kcal || 1)) * 100)}<small>% da meta</small></span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <h2>${icon("flame")} Sua semana</h2>
            <span class="pill">${icon("flame")} ${streak} ${streak === 1 ? "dia" : "dias"}</span>
          </div>
          <div class="grid" style="grid-template-columns:repeat(7,1fr);gap:6px">
            ${week
              .map(
                (w) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">
                  <span class="tiny muted strong">${w.label}</span>
                  <span style="width:26px;height:26px;border-radius:9px;display:grid;place-items:center;background:${w.done ? "rgba(201,245,56,.16)" : "rgba(255,255,255,.05)"};color:${w.done ? "var(--accent)" : "var(--muted)"};border:1px solid ${w.today ? "rgba(201,245,56,.5)" : "transparent"}">
                    ${w.done ? icon("check") : ""}
                  </span>
                </div>`
              )
              .join("")}
          </div>
          <div class="divider"></div>
          <div class="row" style="padding:4px 0;border:0">
            <div class="row-main">
              <div class="row-title">Treinos nesta semana</div>
              <div class="row-sub">${weekCount} ${weekCount === 1 ? "treino concluído" : "treinos concluídos"}</div>
            </div>
            <div class="row-right"><span class="row-num" style="font-size:22px">${weekCount}</span></div>
          </div>
        </div>
      </div>

      <div class="grid grid-2" style="margin-top:16px">
        ${leagueCard()}
        ${sportsCard()}
      </div>

      <div class="section-head"><h2>Atalhos</h2></div>
      <div class="grid grid-auto-sm">
        ${shortcut("dietas", "utensils", "Dieta", "Registrar refeições", IMG.meals.almoco)}
        ${shortcut("agenda", "calendar", "Agenda", "Sua semana de treinos", IMG.workouts.c)}
        ${shortcut("biblioteca", "book", "Biblioteca", EXERCISES.length + " exercícios", IMG.groups.Costas)}
        ${shortcut("progresso", "chart", "Progresso", "Peso, medidas e fotos", IMG.groups.Abdômen)}
      </div>

      <div class="section-head">
        <h2>Últimos treinos</h2>
        <a href="#/progresso">Ver histórico</a>
      </div>
      <div class="card tight">
        ${recentHistory()}
      </div>
    `;
  }

  function leagueCard() {
    const comps = Store.state.competitions || [];
    if (!comps.length) {
      return `<a class="card card-link" href="#/competicoes">
        <div class="card-title"><h2>${icon("trophy")} Liga Hera</h2></div>
        <div class="meal-empty">Crie uma competição e desafie seus amigos.</div>
      </a>`;
    }
    const c = comps.find((x) => x.joined) || comps[0];
    const meta = Store.compMeta(c.type);
    const lb = Store.compLeaderboard(c);
    const mine = lb.me;
    const pct = Math.min(100, ((mine.value || 0) / (c.goal || 1)) * 100);
    const daysLeft = Store.compDaysLeft(c);

    return `<div class="card">
      <div class="card-title">
        <h2>${icon("trophy")} Liga Hera</h2>
        <a href="#/competicoes" class="link-btn">Abrir liga</a>
      </div>
      <div class="comp-summary">
        <div style="min-width:0">
          <div class="strong">${esc(c.title)}</div>
          <div class="tiny muted">${meta.label} · ${daysLeft} ${daysLeft === 1 ? "dia restante" : "dias restantes"}</div>
        </div>
        ${c.joined ? `<span class="rank-badge rank-${mine.rank}">${mine.rank}º</span>` : `<span class="pill neutral">Fora da liga</span>`}
      </div>
      ${macroBar("Seu progresso", "var(--accent)", mine.value, c.goal, meta.unit)}
      <div class="row" style="padding:6px 0 0;border:0">
        <div class="row-main">
          <div class="row-title" style="font-size:13px">${c.joined ? "Sua posição" : "Participe para entrar no ranking"}</div>
          <div class="row-sub">${fmt(Store.points())} pontos Hera</div>
        </div>
        <a class="btn btn-sm btn-soft" href="#/competicoes">${c.joined ? "Ver ranking" : "Participar"}</a>
      </div>
    </div>`;
  }

  function sportsCard() {
    const wk = Store.sportsWeek();
    const picks = SPORTS.slice(0, 3);
    return `<div class="card">
      <div class="card-title">
        <h2>${icon("ball")} Esportes &amp; quadras</h2>
        <a href="#/esportes" class="link-btn">Abrir</a>
      </div>
      <div class="sport-mini">
        ${picks
          .map(
            (s) => `<a href="#/esportes" class="sport-mini-item">
              <img src="${s.img}" alt="" loading="lazy">
              <span>${esc(s.name)}</span>
            </a>`
          )
          .join("")}
      </div>
      <div class="divider"></div>
      <div class="row" style="padding:0;border:0">
        <div class="row-main">
          <div class="row-title" style="font-size:13.5px">${wk.minutes} min nesta semana</div>
          <div class="row-sub">${wk.count} ${wk.count === 1 ? "atividade" : "atividades"} · ${fmt(wk.kcal)} kcal gastas</div>
        </div>
        <a class="btn btn-sm btn-ghost" href="#/esportes">Registrar</a>
      </div>
    </div>`;
  }

  function shortcut(route, ic, title, sub, img) {
    return `<a class="card tight shortcut-card" href="#/${route}">
      ${img ? `<img class="shortcut-img" src="${img}" alt="" loading="lazy">` : `<span class="thumb-round">${icon(ic)}</span>`}
      <span style="min-width:0;flex:1">
        <span style="display:block;font-weight:700;font-size:14px">${title}</span>
        <span class="tiny muted">${sub}</span>
      </span>
      <span style="color:var(--muted)">${icon("right")}</span>
    </a>`;
  }

  function recentHistory() {
    const list = (Store.state.history || []).slice(0, 4);
    if (!list.length) {
      return emptyState("dumbbell", "Nenhum treino registrado ainda", "Inicie um treino pela aba Treinos e ele aparecerá aqui.", `<a class="btn btn-sm" href="#/treinos">Ver treinos</a>`);
    }
    return `<div class="list">${list
      .map(
        (h) => `<div class="row">
          <span class="thumb-round">${icon("check")}</span>
          <div class="row-main">
            <div class="row-title">${esc(h.name)}</div>
            <div class="row-sub">${dateLabel(h.date)} · ${formatDuration(h.durationSec)} · ${h.setsDone} séries</div>
          </div>
          <div class="row-right"><span class="row-num" style="font-size:13px">${fmt(h.volume)}<small>kg volume</small></span></div>
        </div>`
      )
      .join("")}</div>`;
  }

  function pickWorkout(cb) {
    const workouts = Store.state.workouts;
    if (!workouts.length) {
      toast("Crie uma ficha primeiro");
      go("treinos");
      return;
    }
    openModal(
      `<div class="sheet-head">
        <div><h2>Escolha um treino</h2><p>Selecione a ficha para começar agora.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      <div class="list">
        ${workouts
          .map(
            (w) => `<button class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;text-align:left;cursor:pointer" data-pick="${w.id}">
              <div class="row-main"><div class="row-title">${esc(w.name)}</div><div class="row-sub">${w.exercises.length} exercícios · ~${Store.estimateMinutes(w)} min</div></div>
              <div class="row-right">${icon("play")}</div>
            </button>`
          )
          .join("")}
      </div>`,
      (root) => {
        root.querySelectorAll("[data-pick]").forEach((b) =>
          b.addEventListener("click", () => {
            closeModal();
            cb(b.getAttribute("data-pick"));
          })
        );
      }
    );
  }

  function mount() {
    const start = (id) => {
      const w = Store.findWorkout(id);
      if (!w) return;
      Store.startSession(id);
      go("sessao");
    };

    document.querySelectorAll("[data-start]").forEach((b) =>
      b.addEventListener("click", () => start(b.getAttribute("data-start")))
    );

    const free = document.querySelector("[data-start-free]");
    if (free) free.addEventListener("click", () => pickWorkout(start));

    const resume = document.getElementById("resumeBtn");
    if (resume) resume.addEventListener("click", () => go("sessao"));
  }

  return { render, mount };
})();
