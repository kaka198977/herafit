/* ============================================================
   Tela: Treinos (fichas) — HeraFit
   ============================================================ */

Views.treinos = (function () {
  const COVERS = [IMG.workouts.a, IMG.workouts.b, IMG.workouts.c];

  function render() {
    const workouts = Store.state.workouts;
    const totalSets = workouts.reduce((n, w) => n + Store.totalSets(w), 0);
    const avgMin = workouts.length
      ? Math.round(workouts.reduce((n, w) => n + Store.estimateMinutes(w), 0) / workouts.length)
      : 0;

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Sua rotina</p>
          <h1>Treinos</h1>
          <p class="lede">Fichas organizadas por dia, com carga e séries na mão.</p>
        </div>
        <div class="actions">
          <a class="btn btn-ghost btn-sm" href="#/agenda">${icon("calendar")} Agenda</a>
          <a class="btn btn-ghost btn-sm" href="#/biblioteca">${icon("book")} Exercícios</a>
          <button class="btn btn-ghost btn-sm" id="genPlan">${icon("spark")} Gerar plano</button>
          <button class="btn btn-sm" id="newWorkout">${icon("plus")} Nova ficha</button>
        </div>
      </div>

      <div class="hero has-img" style="${bgImage(IMG.hero)}">
        <div class="hero-copy">
          <span class="pill">${icon("spark")} Plano de treino</span>
          <h2>${workouts.length ? "Seu treino, do seu jeito" : "Monte sua primeira ficha"}</h2>
          <p class="hero-sub">${
            workouts.length
              ? `${workouts.length} ${workouts.length === 1 ? "ficha ativa" : "fichas ativas"} · ${totalSets} séries · ~${avgMin} min por treino`
              : "Escolha os exercícios, defina séries e repetições e comece hoje."
          }</p>
          <div class="hero-actions">
            <button class="btn" id="newWorkoutHero">${icon("plus")} ${workouts.length ? "Nova ficha" : "Criar ficha"}</button>
            <a class="btn btn-ghost" href="#/biblioteca">Explorar exercícios</a>
          </div>
        </div>
      </div>

      ${
        workouts.length
          ? `<div class="grid grid-2">${workouts.map(workoutCard).join("")}</div>`
          : `<div class="card" style="margin-top:16px">${emptyState(
              "dumbbell",
              "Nenhuma ficha ainda",
              "Crie sua primeira ficha de treino e defina os exercícios, séries e repetições.",
              `<button class="btn" id="emptyNew">${icon("plus")} Criar ficha</button>`
            )}</div>`
      }

      <div class="card tight" style="margin-top:16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <span class="thumb-round">${icon("info")}</span>
        <div style="flex:1;min-width:200px">
          <div class="strong small">Dica de execução</div>
          <div class="tiny muted">Toque em qualquer ficha para ajustar séries, repetições e cargas antes de começar.</div>
        </div>
        <a class="btn btn-ghost btn-sm" href="#/biblioteca">Ver biblioteca</a>
      </div>
    `;
  }

  function workoutCard(w, idx) {
    const cover = COVERS[idx % COVERS.length];
    const exs = w.exercises || [];
    const groups = [];
    exs.forEach((ex) => {
      const info = Store.findExercise(ex.exId);
      if (info && !groups.includes(info.group)) groups.push(info.group);
    });
    const days = (w.days || []).map((d) => {
      const wd = WEEKDAYS.find((x) => x.id === d);
      return `<span class="day-tag dark">${wd ? wd.short : d}</span>`;
    });

    return `<div class="wk-card">
      <div class="wk-cover">
        <img src="${cover}" alt="" loading="lazy">
        <div class="wk-overlay"></div>
        <div class="wk-top">
          <div class="wk-days">${days.length ? days.join("") : `<span class="day-tag dark">Sem dia</span>`}</div>
          <button class="btn-icon glass" data-edit="${w.id}" title="Editar ficha">${icon("edit")}</button>
        </div>
        <div class="wk-cover-foot">
          <span class="pill">${icon("clock")} ~${Store.estimateMinutes(w)} min</span>
        </div>
      </div>

      <div class="wk-body">
        <h3>${esc(w.name)}</h3>
        <div class="wk-tags">
          ${groups.slice(0, 4).map((g) => `<span class="tag">${esc(g)}</span>`).join("")}
          <span class="tag">${exs.length} exercícios</span>
          <span class="tag">${Store.totalSets(w)} séries</span>
        </div>

        <div class="ex-list">
          ${exs
            .map((ex, i) => {
              const info = Store.findExercise(ex.exId);
              return `<div class="ex-line">
                <span class="ex-num">${i + 1}</span>
                <span class="ex-fig" style="width:46px;height:46px"><img src="${exercisePhoto(info)}" alt="" loading="lazy" width="720" height="480"></span>
                <span class="ex-line-main">
                  <span class="ex-line-name">${esc(info ? info.name : "Exercício")}</span>
                  <span class="ex-line-sub">${info ? esc(info.group) : ""}</span>
                </span>
                <span class="ex-sets">${ex.sets}×${ex.reps}${ex.weight ? ` · ${fmt1(ex.weight)} kg` : ""}</span>
              </div>`;
            })
            .join("")}
        </div>

        <div class="workout-foot">
          <button class="btn" data-start="${w.id}">${icon("play")} Iniciar treino</button>
          <button class="btn btn-ghost btn-sm" data-edit="${w.id}">Editar</button>
          <span class="wk-meta">${exs.length} exercícios</span>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Editor ---------- */
  function openEditor(workoutId) {
    const existing = workoutId ? Store.findWorkout(workoutId) : null;
    const draft = existing
      ? JSON.parse(JSON.stringify(existing))
      : { id: "w-" + Store.uid(), name: "", days: [], exercises: [] };

    function dayChips() {
      return WEEKDAYS.map(
        (d) => `<button type="button" class="chip ${draft.days.includes(d.id) ? "active" : ""}" data-day="${d.id}">${d.short}</button>`
      ).join("");
    }

    function exRows() {
      if (!draft.exercises.length) {
        return `<div class="small muted" style="padding:14px 0">Nenhum exercício adicionado ainda.</div>`;
      }
      return draft.exercises
        .map((ex, i) => {
          const info = Store.findExercise(ex.exId);
          return `<div class="card tight" style="margin-bottom:8px;background:#0e161f" data-exrow="${i}">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
              <span class="ex-num">${i + 1}</span>
              <span class="ex-fig" style="width:42px;height:42px"><img src="${exercisePhoto(info)}" alt="" loading="lazy" width="720" height="480"></span>
              <span style="flex:1;min-width:0;font-weight:700;font-size:13.5px">${esc(info ? info.name : "Exercício")}</span>
              <button type="button" class="icon-btn-plain" data-remove="${i}" title="Remover">${icon("trash")}</button>
            </div>
            <div class="input-row three">
              <label class="field"><span>Séries</span><input type="number" min="1" max="20" step="1" value="${ex.sets}" data-ex="${i}" data-f="sets"></label>
              <label class="field"><span>Reps</span><input type="number" min="1" max="100" step="1" value="${ex.reps}" data-ex="${i}" data-f="reps"></label>
              <label class="field"><span>Carga (kg)</span><input type="number" min="0" step="0.5" value="${ex.weight || 0}" data-ex="${i}" data-f="weight"></label>
            </div>
          </div>`;
        })
        .join("");
    }

    function resultsHTML(query) {
      const q = (query || "").toLowerCase().trim();
      const list = EXERCISES.filter(
        (e) => !q || e.name.toLowerCase().includes(q) || e.group.toLowerCase().includes(q) || e.equipment.toLowerCase().includes(q)
      ).slice(0, 60);
      if (!list.length) return `<div class="small muted" style="padding:12px 0">Nenhum exercício encontrado.</div>`;
      return list
        .map(
          (e) => `<button type="button" class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;text-align:left;cursor:pointer;padding:10px 0" data-add="${e.id}">
            <span class="ex-fig" style="width:42px;height:42px"><img src="${exercisePhoto(e)}" alt="" loading="lazy" width="720" height="480"></span>
            <span class="row-main"><span class="row-title" style="font-size:13.5px">${esc(e.name)}</span><span class="row-sub">${e.group} · ${e.equipment}</span></span>
            <span style="color:var(--accent)">${icon("plus")}</span>
          </button>`
        )
        .join("");
    }

    function sheetHTML() {
      return `<div class="sheet-head">
        <div><h2>${existing ? "Editar ficha" : "Nova ficha"}</h2><p>Defina o nome, os dias e os exercícios.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>

      <label class="field"><span>Nome da ficha</span>
        <input id="wkName" placeholder="Ex.: Ficha A · Peito e tríceps" value="${esc(draft.name)}">
      </label>

      <div class="field" style="margin-top:14px"><span>Dias da semana</span>
        <div class="chips" id="wkDays">${dayChips()}</div>
      </div>

      <div class="section-head" style="margin:20px 0 8px"><h3>Exercícios</h3>
        <button type="button" class="link-btn" id="togglePicker">+ Adicionar exercício</button>
      </div>
      <div id="exList">${exRows()}</div>

      <div id="picker" style="display:none;margin-top:10px">
        <div class="search">${icon("search")}<input id="exSearch" placeholder="Buscar exercício..." autocomplete="off"></div>
        <div id="exResults" style="max-height:250px;overflow:auto;margin-top:8px">${resultsHTML("")}</div>
      </div>

      <div class="form-actions" style="justify-content:space-between">
        <div>${
          existing
            ? `<button type="button" class="btn btn-danger btn-sm" id="delWorkout">${icon("trash")} Excluir</button>`
            : ""
        }</div>
        <div style="display:flex;gap:10px">
          <button type="button" class="btn btn-ghost" data-close>Cancelar</button>
          <button type="button" class="btn" id="saveWorkout">${icon("check")} Salvar ficha</button>
        </div>
      </div>`;
    }

    function paint() {
      openModal(sheetHTML(), bind);
    }

    function refreshRows() {
      const box = document.getElementById("exList");
      if (box) {
        box.innerHTML = exRows();
        bindRows();
      }
    }

    function bindRows() {
      document.querySelectorAll("#exList [data-ex]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const i = Number(inp.getAttribute("data-ex"));
          const f = inp.getAttribute("data-f");
          let v = Number(inp.value);
          if (!isFinite(v)) v = 0;
          draft.exercises[i][f] = v;
        });
      });
      document.querySelectorAll("#exList [data-remove]").forEach((b) => {
        b.addEventListener("click", () => {
          draft.exercises.splice(Number(b.getAttribute("data-remove")), 1);
          refreshRows();
        });
      });
    }

    function bind(root) {
      const name = root.querySelector("#wkName");
      name.addEventListener("input", () => (draft.name = name.value));

      root.querySelectorAll("#wkDays [data-day]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.getAttribute("data-day");
          if (draft.days.includes(id)) draft.days = draft.days.filter((d) => d !== id);
          else draft.days.push(id);
          b.classList.toggle("active");
        });
      });

      bindRows();

      const picker = root.querySelector("#picker");
      root.querySelector("#togglePicker").addEventListener("click", () => {
        const open = picker.style.display !== "none";
        picker.style.display = open ? "none" : "block";
        if (!open) setTimeout(() => root.querySelector("#exSearch").focus(), 40);
      });

      const search = root.querySelector("#exSearch");
      const results = root.querySelector("#exResults");
      const paintResults = () => {
        results.innerHTML = resultsHTML(search.value);
        bindResults();
      };
      const bindResults = () => {
        results.querySelectorAll("[data-add]").forEach((b) => {
          b.addEventListener("click", () => {
            draft.exercises.push({ exId: b.getAttribute("data-add"), sets: 3, reps: 12, weight: 0 });
            refreshRows();
            search.value = "";
            paintResults();
            toast("Exercício adicionado");
          });
        });
      };
      search.addEventListener("input", paintResults);
      bindResults();

      root.querySelector("#saveWorkout").addEventListener("click", () => {
        const cleanName = (draft.name || "").trim();
        if (!cleanName) return toast("Dê um nome para a ficha");
        if (!draft.exercises.length) return toast("Adicione ao menos um exercício");
        const toSave = {
          id: draft.id,
          name: cleanName,
          days: draft.days,
          exercises: draft.exercises.map((e) => ({
            exId: e.exId,
            sets: Math.max(1, Math.round(Number(e.sets) || 1)),
            reps: Math.max(1, Math.round(Number(e.reps) || 1)),
            weight: Math.max(0, Number(e.weight) || 0),
          })),
          createdAt: existing ? existing.createdAt : Date.now(),
        };
        Store.saveWorkout(toSave);
        closeModal();
        renderRoute();
        toast(existing ? "Ficha atualizada" : "Ficha criada");
      });

      const del = root.querySelector("#delWorkout");
      if (del) {
        let armed = false;
        let armTimer = null;
        del.addEventListener("click", () => {
          if (!armed) {
            armed = true;
            del.innerHTML = `${icon("trash")} Confirmar exclusão`;
            armTimer = setTimeout(() => {
              armed = false;
              del.innerHTML = `${icon("trash")} Excluir`;
            }, 3000);
            return;
          }
          clearTimeout(armTimer);
          Store.deleteWorkout(draft.id);
          closeModal();
          renderRoute();
          toast("Ficha excluída");
        });
      }
    }

    paint();
  }

  /* ---------- Gerador de plano ---------- */
  function openGenerator() {
    const p = Store.state.profile;
    const hasWorkouts = Store.state.workouts.length > 0;

    openModal(
      `<div class="sheet-head">
        <div><h2>Gerar plano de treino</h2><p>Fichas montadas para objetivo, nível e equipamento.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>

      <div class="input-row">
        <label class="field"><span>Treinos por semana</span>
          <select id="genDays">${[1, 2, 3, 4, 5, 6].map((d) => `<option value="${d}" ${Number(p.daysPerWeek) === d ? "selected" : ""}>${d}x por semana</option>`).join("")}</select>
        </label>
        <label class="field"><span>Objetivo</span>
          <select id="genGoal">
            <option value="cut" ${p.goal === "cut" ? "selected" : ""}>Emagrecer</option>
            <option value="maintain" ${p.goal === "maintain" ? "selected" : ""}>Manter</option>
            <option value="bulk" ${p.goal === "bulk" ? "selected" : ""}>Ganhar massa</option>
          </select>
        </label>
      </div>

      <div class="input-row" style="margin-top:12px">
        <label class="field"><span>Nível</span>
          <select id="genLevel">
            <option value="iniciante" ${p.level === "iniciante" ? "selected" : ""}>Iniciante</option>
            <option value="intermediario" ${p.level === "intermediario" ? "selected" : ""}>Intermediário</option>
            <option value="avancado" ${p.level === "avancado" ? "selected" : ""}>Avançado</option>
          </select>
        </label>
        <label class="field"><span>Equipamento</span>
          <select id="genEquip">
            <option value="academia" ${p.equipment === "academia" ? "selected" : ""}>Academia completa</option>
            <option value="casa" ${p.equipment === "casa" ? "selected" : ""}>Casa (halteres)</option>
            <option value="livre" ${p.equipment === "livre" ? "selected" : ""}>Só peso corporal</option>
          </select>
        </label>
      </div>

      <div class="switch-row" style="margin-top:16px;background:rgba(255,255,255,.03);border:1px solid var(--line);border-radius:14px;padding:12px">
        <div>
          <div class="strong small">Substituir fichas atuais</div>
          <div class="tiny muted">${hasWorkouts ? `As ${Store.state.workouts.length} fichas atuais serão removidas do plano.` : "Não há fichas atuais."}</div>
        </div>
        <label class="switch"><input type="checkbox" id="genReplace" ${hasWorkouts ? "" : "checked"}><span></span></label>
      </div>

      <div class="act-preview" style="margin-top:16px">
        <div>
          <div class="tiny muted">O plano incluirá</div>
          <div class="big" id="genPreview">—</div>
        </div>
        <div style="text-align:right">
          <div class="tiny muted">Divisão</div>
          <div class="strong" id="genSplit" style="font-size:12.5px">—</div>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn" id="genSave">${icon("spark")} Gerar plano</button>
      </div>`,
      (root) => {
        const preview = () => {
          const days = Number(root.querySelector("#genDays").value);
          root.querySelector("#genPreview").textContent = `${days} ${days === 1 ? "ficha" : "fichas"}`;
          const names = { 1: "Corpo inteiro", 2: "Full body A/B", 3: "Push / Pull / Legs", 4: "Upper / Lower", 5: "PPL + Upper/Lower", 6: "PPL 2x" };
          root.querySelector("#genSplit").textContent = names[days] || "";
        };
        root.querySelector("#genDays").addEventListener("change", preview);
        preview();

        root.querySelector("#genSave").addEventListener("click", () => {
          const opts = {
            days: Number(root.querySelector("#genDays").value),
            goal: root.querySelector("#genGoal").value,
            level: root.querySelector("#genLevel").value,
            equipment: root.querySelector("#genEquip").value,
          };
          const plan = Store.generatePlan(opts);
          if (!plan.length) return toast("Não encontramos exercícios para esses filtros");
          const replace = root.querySelector("#genReplace").checked;
          Store.applyGeneratedPlan(plan, replace);
          Store.state.profile.daysPerWeek = opts.days;
          Store.state.profile.level = opts.level;
          Store.state.profile.equipment = opts.equipment;
          Store.save();
          closeModal();
          renderRoute();
          toast(`${plan.length} ${plan.length === 1 ? "ficha criada" : "fichas criadas"}`);
        });
      }
    );
  }

  function mount() {
    const start = (id) => {
      if (!Store.findWorkout(id)) return;
      Store.startSession(id);
      go("sessao");
    };

    document.querySelectorAll("[data-start]").forEach((b) =>
      b.addEventListener("click", () => start(b.getAttribute("data-start")))
    );
    document.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => openEditor(b.getAttribute("data-edit")))
    );

    ["newWorkout", "newWorkoutHero"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => openEditor(null));
    });
    const gp = document.getElementById("genPlan");
    if (gp) gp.addEventListener("click", openGenerator);
    const en = document.getElementById("emptyNew");
    if (en) en.addEventListener("click", () => openEditor(null));
  }

  return { render, mount };
})();
