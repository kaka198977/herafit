/* ============================================================
   Tela: Sessão de treino (em andamento)
   ============================================================ */

Views.sessao = (function () {
  function render() {
    const s = Store.session();
    const w = s ? Store.findWorkout(s.workoutId) : null;

    if (!s || !w) {
      return `<div class="card">${emptyState("info", "Nenhum treino ativo", "Escolha uma ficha para começar.", `<a class="btn" href="#/treinos">Ir para treinos</a>`)}</div>`;
    }

    const stats = Store.sessionStats();
    const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

    return `
      <div class="session-head">
        <div style="display:flex;align-items:center;gap:12px;min-width:0">
          <a class="btn-icon" href="#/treinos" title="Voltar (o treino continua salvo)">${icon("left")}</a>
          <div style="min-width:0">
            <p class="eyebrow" style="margin-bottom:2px">Treino em andamento</p>
            <h1 style="font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(w.name)}</h1>
          </div>
        </div>
        <div class="session-timer">
          ${icon("timer")}
          <span class="t" id="sessionClock">00:00</span>
          <span>tempo</span>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px">
        <div class="macro-head" style="margin-bottom:8px">
          <span class="m-name">${icon("check")} Progresso</span>
          <span class="m-val"><b id="progDone">${stats.done}</b> de ${stats.total} séries · <b id="progVol">${fmt(stats.volume)}</b> kg</span>
        </div>
        <div class="bar"><i id="progFill" style="width:${pct}%;background:var(--accent)"></i></div>
        <div class="ps-note">Toque em cada série para marcar como concluída. O progresso fica salvo mesmo se você sair.</div>
      </div>

      <div class="stack-sm">
        ${w.exercises
          .map((ex, i) => {
            const info = Store.findExercise(ex.exId);
            const last = Store.lastExercise(ex.exId);
            const pr = Store.exercisePR(ex.exId);
            return `<div class="card" data-excard="${i}">
              <div class="meal-head" style="margin-bottom:8px">
                <span class="ex-fig" style="width:52px;height:52px"><img src="${exercisePhoto(info)}" alt="" loading="lazy" width="720" height="480"></span>
                <div class="meal-meta">
                  <h3>${esc(info ? info.name : "Exercício")}</h3>
                  <small>${info ? info.group + " · " + info.equipment : ""} · ${ex.sets} séries × ${ex.reps} reps${ex.weight ? " · " + fmt1(ex.weight) + " kg" : ""}</small>
                  <small class="ex-last">${last ? `Última vez: ${fmt1(last.weight)} kg × ${last.reps}${pr && pr.weight >= last.weight ? " · recorde" : ""} · ${dateLabel(last.date)}` : "Primeira vez neste exercício"}</small>
                </div>
              </div>
              ${Array.from({ length: Number(ex.sets) || 0 })
                .map((_, j) => {
                  const k = i + "-" + j;
                  const done = !!(s.checks && s.checks[k]);
                  return `<div class="set-row ${done ? "done" : ""}" data-ex="${i}" data-set="${j}" role="button" tabindex="0">
                    <span class="set-check">${icon("check")}</span>
                    <span class="set-label">Série ${j + 1}</span>
                    <span class="set-info">${ex.reps} reps${ex.weight ? " · " + fmt1(ex.weight) + " kg" : ""}</span>
                  </div>`;
                })
                .join("")}
            </div>`;
          })
          .join("")}
      </div>

      <div class="session-foot">
        <div class="rest-row" id="restRow" style="display:none">
          ${icon("timer")}
          <span class="rest-label">Descanso</span>
          <b class="rest-clock" id="restClock">01:00</b>
          <span class="rest-spacer"></span>
          <button class="btn btn-ghost btn-sm" id="restAdd">+15s</button>
          <button class="btn btn-soft btn-sm" id="restSkip">Pular</button>
        </div>
        <div class="prog">
          <div class="small"><span class="muted">Concluído</span><b id="progPct">${pct}%</b></div>
          <div class="bar"><i id="progFill2" style="width:${pct}%;background:var(--accent)"></i></div>
        </div>
        <div class="session-actions">
          <button class="btn btn-ghost btn-sm" id="cancelSession">Cancelar</button>
          <button class="btn" id="finishSession">${icon("check")} Finalizar treino</button>
        </div>
      </div>
    `;
  }

  function mount() {
    const s = Store.session();
    const w = s ? Store.findWorkout(s.workoutId) : null;
    if (!s || !w) return;
    /* cronômetro */
    const clock = document.getElementById("sessionClock");
    const tick = () => {
      if (clock) clock.textContent = clockTime((Date.now() - s.startedAt) / 1000);
    };
    tick();
    const iv = setInterval(tick, 1000);
    addCleanup(() => clearInterval(iv));

    /* progresso */
    function updateProgress() {
      const st = Store.sessionStats();
      const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
      const done = document.getElementById("progDone");
      const vol = document.getElementById("progVol");
      const pctEl = document.getElementById("progPct");
      if (done) done.textContent = st.done;
      if (vol) vol.textContent = fmt(st.volume);
      if (pctEl) pctEl.textContent = pct + "%";
      const f1 = document.getElementById("progFill");
      const f2 = document.getElementById("progFill2");
      if (f1) f1.style.width = pct + "%";
      if (f2) f2.style.width = pct + "%";
    }

    /* descanso entre séries */
    const restRow = document.getElementById("restRow");
    const restClock = document.getElementById("restClock");
    let restLeft = 0;
    let restIv = null;

    function paintRest() {
      const m = Math.floor(restLeft / 60);
      const s = restLeft % 60;
      restClock.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function stopRest() {
      if (restIv) clearInterval(restIv);
      restIv = null;
      restLeft = 0;
      if (restRow) restRow.style.display = "none";
    }

    function startRest(seconds) {
      restLeft = seconds;
      if (restRow) restRow.style.display = "";
      paintRest();
      if (restIv) clearInterval(restIv);
      restIv = setInterval(() => {
        restLeft--;
        if (restLeft <= 0) {
          stopRest();
          toast("Descanso concluído — próxima série!");
          return;
        }
        paintRest();
      }, 1000);
    }

    addCleanup(() => {
      if (restIv) clearInterval(restIv);
    });

    const restAdd = document.getElementById("restAdd");
    if (restAdd)
      restAdd.addEventListener("click", () => {
        if (!restIv) return;
        restLeft += 15;
        paintRest();
      });
    const restSkip = document.getElementById("restSkip");
    if (restSkip) restSkip.addEventListener("click", stopRest);

    /* marcar séries */
    document.querySelectorAll(".set-row").forEach((row) => {
      const toggle = () => {
        const ex = Number(row.getAttribute("data-ex"));
        const set = Number(row.getAttribute("data-set"));
        Store.toggleSet(ex, set);
        const cur = Store.session();
        const k = ex + "-" + set;
        const isDone = !!(cur && cur.checks && cur.checks[k]);
        row.classList.toggle("done", isDone);
        updateProgress();
        if (isDone) startRest(60);
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });

    /* finalizar */
    document.getElementById("finishSession").addEventListener("click", () => {
      const st = Store.sessionStats();
      const finish = () => {
        const prevPRs = {};
        (w.exercises || []).forEach((ex) => {
          prevPRs[ex.exId] = Store.exercisePR(ex.exId);
        });
        const entry = Store.finishSession();
        go("treinos");
        if (entry) setTimeout(() => openWorkoutSummary(entry, prevPRs), 140);
      };
      if (st.done === 0) {
        confirmModal({
          title: "Encerrar sem marcar séries?",
          text: "Nenhuma série foi marcada como concluída. Deseja finalizar mesmo assim?",
          confirm: "Finalizar",
          onConfirm: finish,
        });
        return;
      }
      finish();
    });

    /* cancelar */
    document.getElementById("cancelSession").addEventListener("click", () => {
      confirmModal({
        title: "Cancelar treino?",
        text: "O progresso deste treino será descartado.",
        confirm: "Cancelar treino",
        cancel: "Continuar treinando",
        danger: true,
        onConfirm: () => {
          Store.cancelSession();
          go("treinos");
          toast("Treino cancelado");
        },
      });
    });
  }

  function openWorkoutSummary(entry, prevPRs) {
    if (!entry) return;
    const prs = [];
    (entry.items || []).forEach((it) => {
      if (!(it.weight > 0) || it.doneSets <= 0) return;
      const prev = prevPRs[it.exId];
      const e = Store.e1rm(it.weight, it.reps);
      if (!prev || e > prev.e1rm) {
        const ex = Store.findExercise(it.exId);
        if (ex) prs.push({ name: ex.name, weight: it.weight, reps: it.reps, e1rm: e });
      }
    });
    const full = (entry.items || []).filter((it) => it.doneSets >= it.sets && it.weight > 0).length;

    openModal(
      `<div class="sheet-head">
        <div><h2>Treino concluído</h2><p>${dateLabel(entry.date)} · ${esc(entry.name)}</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      <div class="summary-hero">${icon("check")}</div>
      <div class="macro-cells" style="margin-top:14px">
        <div><span>Duração</span><b>${formatDuration(entry.durationSec)}</b></div>
        <div><span>Séries</span><b>${entry.setsDone}</b></div>
        <div><span>Volume</span><b>${fmt(entry.volume)}</b></div>
        <div><span>Exercícios</span><b>${(entry.items || []).filter((i) => i.doneSets > 0).length}</b></div>
      </div>
      ${
        prs.length
          ? `<div class="section-head" style="margin:18px 0 8px"><h3>Novos recordes</h3></div>
             <div class="list">${prs
               .map(
                 (p) => `<div class="row"><span class="thumb-round">${icon("trophy")}</span><div class="row-main"><div class="row-title">${esc(p.name)}</div><div class="row-sub">${fmt1(p.weight)} kg × ${p.reps}</div></div><span class="row-num" style="font-size:12px">${fmt1(p.e1rm)}<small>kg 1RM</small></span></div>`
               )
               .join("")}</div>`
          : ""
      }
      ${full ? `<div class="ps-note">Você completou todas as séries em ${full} ${full === 1 ? "exercício" : "exercícios"}.</div>` : ""}
      <div class="form-actions" style="justify-content:space-between">
        ${full ? `<button class="btn btn-ghost btn-sm" id="applyProg">${icon("plus")} +2,5 kg nos completos</button>` : "<span></span>"}
        <button class="btn" data-close>Concluir</button>
      </div>`,
      (root) => {
        const ap = root.querySelector("#applyProg");
        if (ap)
          ap.addEventListener("click", () => {
            const n = Store.applyProgression(entry);
            closeModal();
            renderRoute();
            toast(n ? `Progressão aplicada em ${n} ${n === 1 ? "exercício" : "exercícios"}` : "Nenhuma alteração");
          });
      }
    );
  }

  return { render, mount };
})();
