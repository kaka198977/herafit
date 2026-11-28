/* ============================================================
   Tela: Biblioteca de exercícios
   ============================================================ */

Views.biblioteca = (function () {
  let query = "";
  let group = "Todos";

  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const GROUP_COLOR = {
    Peito: "#c9f538",
    Costas: "#38bdf8",
    Pernas: "#a78bfa",
    "Glúteos": "#f472b6",
    Panturrilha: "#fbbf24",
    Ombros: "#34d399",
    "Bíceps": "#fb923c",
    "Tríceps": "#22d3ee",
    "Abdômen": "#f87171",
    Cardio: "#60a5fa",
    Funcional: "#c084fc",
  };

  function filtered() {
    const q = norm(query);
    return EXERCISES.filter(
      (e) =>
        (group === "Todos" || e.group === group) &&
        (!q || norm(e.name).includes(q) || norm(e.group).includes(q) || norm(e.equipment).includes(q))
    );
  }

  function tint(group, alpha) {
    const hex = GROUP_COLOR[group] || "#c9f538";
    const a = alpha == null ? 0.16 : alpha;
    return `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
  }

  function card(e) {
    return `<button class="ex-card" data-ex="${e.id}" style="--tint:${GROUP_COLOR[e.group] || "#c9f538"};--tint-soft:${tint(e.group)}">
      <span class="ex-art">
        <img class="ex-shot" src="${exercisePhoto(e)}" alt="Demonstração de ${esc(e.name)}" loading="lazy" width="720" height="480">
        <span class="ex-level">${esc(e.level)}</span>
      </span>
      <span class="ex-card-body">
        <h3>${esc(e.name)}</h3>
        <span class="ex-meta">
          <span class="tag">${esc(e.equipment)}</span>
          <span class="tag ghost">${esc(e.group)}</span>
        </span>
      </span>
    </button>`;
  }

  function gridHTML() {
    const list = filtered();
    if (!list.length) return emptyState("search", "Nenhum exercício encontrado", "Tente outro termo ou selecione outro grupo muscular.");
    return list.map(card).join("");
  }

  function render() {
    const groups = ["Todos", ...GROUPS.map((g) => g.id)];
    const countOf = (g) => (g === "Todos" ? EXERCISES.length : EXERCISES.filter((e) => e.group === g).length);
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">${EXERCISES.length} exercícios · ${GROUPS.length} grupos</p>
          <h1>Biblioteca</h1>
          <p class="lede">Cada exercício com foto real do movimento e o equipamento certo.</p>
        </div>
        <div class="actions">
          <a class="btn btn-ghost btn-sm" href="#/treinos">${icon("dumbbell")} Minhas fichas</a>
        </div>
      </div>

      <div class="lib-toolbar">
        <div class="search">${icon("search")}<input id="libSearch" placeholder="Buscar por nome, grupo ou equipamento..." value="${esc(query)}" autocomplete="off" aria-label="Buscar exercício"></div>
        <span class="lib-count" id="libCount"></span>
      </div>

      <div class="chips chip-imgs lib-chips" id="libChips">
        ${groups
          .map((g) =>
            g === "Todos"
              ? `<button class="chip ${g === group ? "active" : ""}" data-group="Todos"><span class="chip-ico">${icon("dumbbell")}</span>Todos <b class="chip-count">${countOf(g)}</b></button>`
              : `<button class="chip chip-img ${g === group ? "active" : ""}" data-group="${esc(g)}">
                  <img src="${groupImage(g)}" alt="">
                  <span>${esc(g)} <b class="chip-count">${countOf(g)}</b></span>
                </button>`
          )
          .join("")}
      </div>

      <div class="lib-grid" id="libGrid">${gridHTML()}</div>
    `;
  }

  function openExercise(id) {
    const e = Store.findExercise(id);
    if (!e) return;
    const inWorkouts = Store.state.workouts.filter((w) => w.exercises.some((x) => x.exId === id));
    const credit = exercisePhotoCredit(e);
    openModal(
      `<div class="ex-hero" style="--tint:${GROUP_COLOR[e.group] || "#c9f538"};--tint-soft:${tint(e.group, 0.22)}">
        <img class="ex-hero-img" src="${exercisePhoto(e)}" alt="Demonstração: ${esc(e.name)}" width="720" height="480">
        <span class="ex-hero-tag">${esc(e.group)} · ${esc(e.equipment)}</span>
        <button class="btn-icon ex-hero-close" data-close aria-label="Fechar">${icon("x")}</button>
      </div>

      <div class="ex-detail-head">
        <div>
          <h2>${esc(e.name)}</h2>
          <p>${esc(e.level)} · ${esc(e.equipment)}</p>
        </div>
        <span class="tag">${esc(e.group)}</span>
      </div>

      <h3 class="ex-detail-sub">${icon("check")} Como executar</h3>
      <ol class="ex-steps">
        ${e.steps.map((s) => `<li>${esc(s)}</li>`).join("")}
      </ol>

      <div class="ex-tip">
        <b>${icon("spark")} Dica</b>
        <span>${esc(e.tip)}</span>
      </div>

      ${inWorkouts.length ? `<div class="ps-note">Já está em: ${inWorkouts.map((w) => esc(w.name)).join(", ")}</div>` : ""}
      ${credit ? `<div class="ps-note">Foto: ${esc(credit.by)} · ${esc(credit.license)} · ${esc(credit.source)}</div>` : ""}

      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Fechar</button>
        <button class="btn" id="addToWorkout">${icon("plus")} Adicionar a um treino</button>
      </div>`,
      (root) => {
        root.querySelector("#addToWorkout").addEventListener("click", () => openPickWorkout(e));
      }
    );
  }

  function openPickWorkout(e) {
    const workouts = Store.state.workouts;
    if (!workouts.length) {
      toast("Crie uma ficha primeiro na aba Treinos");
      return;
    }
    openModal(
      `<div class="sheet-head">
        <div><h2>Adicionar a qual ficha?</h2><p>${esc(e.name)}</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      <div class="list">
        ${workouts
          .map(
            (w) => `<button class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;text-align:left;cursor:pointer" data-target="${w.id}">
              <span class="row-main"><span class="row-title">${esc(w.name)}</span><span class="row-sub">${w.exercises.length} exercícios</span></span>
              <span style="color:var(--accent)">${icon("plus")}</span>
            </button>`
          )
          .join("")}
      </div>`,
      (root) => {
        root.querySelectorAll("[data-target]").forEach((b) =>
          b.addEventListener("click", () => {
            const w = Store.findWorkout(b.getAttribute("data-target"));
            if (!w) return;
            w.exercises.push({ exId: e.id, sets: 3, reps: 12, weight: 0 });
            Store.saveWorkout(w);
            closeModal();
            toast(`Adicionado a "${w.name}"`);
          })
        );
      }
    );
  }

  function mount() {
    const search = document.getElementById("libSearch");
    const grid = document.getElementById("libGrid");
    const count = document.getElementById("libCount");
    const bindCards = () => {
      grid.querySelectorAll("[data-ex]").forEach((c) =>
        c.addEventListener("click", () => openExercise(c.getAttribute("data-ex")))
      );
    };
    const paintList = () => {
      const n = filtered().length;
      if (count) count.textContent = n + (n === 1 ? " exercício" : " exercícios");
      grid.innerHTML = gridHTML();
      bindCards();
    };
    paintList();
    search.addEventListener("input", () => {
      query = search.value;
      paintList();
    });
    document.querySelectorAll("#libChips [data-group]").forEach((b) =>
      b.addEventListener("click", () => {
        group = b.getAttribute("data-group");
        document.querySelectorAll("#libChips [data-group]").forEach((x) => x.classList.toggle("active", x === b));
        paintList();
      })
    );
  }

  return { render, mount };
})();
