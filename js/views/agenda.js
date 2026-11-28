/* ============================================================
   Tela: Agenda de treinos
   ============================================================ */

Views.agenda = (function () {
  let sel = Store.dateKey(new Date());

  function weekStartOf(key) {
    const dow = (Store.parseKey(key).getDay() + 6) % 7; // 0 = segunda
    return Store.addDays(key, -dow);
  }

  function shortName(w) {
    const base = String(w.name).split("·")[0].trim();
    return base || w.name;
  }

  function doneOn(key) {
    return Store.state.history.some((h) => h.date === key);
  }

  function daySports(key) {
    const bookings = Store.bookingsOn(key);
    const sports = Store.sportsOn(key);
    if (!bookings.length && !sports.length) {
      return `<div class="meal-empty">Nenhuma quadra reservada ou esporte registrado neste dia.</div>`;
    }
    return `<div class="list">
      ${bookings
        .map((b) => {
          const court = Store.courtById(b.courtId);
          const sport = court ? Store.sportById(court.sportId) : null;
          return `<div class="row">
            <img class="ex-thumb" src="${court ? court.img : IMG.hero}" alt="" style="width:44px;height:44px">
            <div class="row-main">
              <div class="row-title">${esc(court ? court.name : "Quadra")} · ${b.time}</div>
              <div class="row-sub">Quadra reservada · ${b.hours || 1}h · ${b.players} ${b.players === 1 ? "jogador" : "jogadores"}${sport ? " · " + esc(sport.name) : ""}${court ? " · R$ " + court.price * (b.hours || 1) + ",00" : ""}</div>
            </div>
            <button class="btn btn-ghost btn-sm" data-cancelbooking="${b.id}">Cancelar</button>
          </div>`;
        })
        .join("")}
      ${sports
        .map((s) => {
          const sp = Store.sportById(s.sportId);
          return `<div class="row">
            <img class="ex-thumb" src="${sp ? sp.img : IMG.hero}" alt="" style="width:44px;height:44px">
            <div class="row-main">
              <div class="row-title">${esc(sp ? sp.name : "Esporte")}</div>
              <div class="row-sub">${s.minutes} min · ${s.kcal} kcal</div>
            </div>
            <button class="icon-btn-plain" data-delsportday="${s.id}" title="Remover">${icon("trash")}</button>
          </div>`;
        })
        .join("")}
    </div>`;
  }

  function render() {
    const start = weekStartOf(sel);
    const days = Array.from({ length: 7 }, (_, i) => Store.addDays(start, i));
    const today = Store.dateKey(new Date());
    const selPlan = Store.planFor(sel);
    const wdId = Store.weekdayId(sel);
    const wdName = WEEKDAY_FULL[wdId] || "";
    const selDate = Store.parseKey(sel);
    const doneIds = Store.state.history.filter((h) => h.date === sel).map((h) => h.workoutId);

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Planejamento</p>
          <h1>Agenda</h1>
          <p class="lede">Defina quais fichas treinar em cada dia da semana.</p>
        </div>
        <div class="actions">
          <div style="display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:12px;padding:4px">
            <button class="btn-icon" style="border:0;background:transparent;width:32px;height:32px" data-week="-1" aria-label="Semana anterior">${icon("left")}</button>
            <span class="strong small" style="min-width:118px;text-align:center">${dateLabel(start)} – ${dateLabel(days[6])}</span>
            <button class="btn-icon" style="border:0;background:transparent;width:32px;height:32px" data-week="1" aria-label="Próxima semana">${icon("right")}</button>
          </div>
          <button class="btn btn-ghost btn-sm" id="agendaToday">Hoje</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px">
        <div class="week">
          ${days
            .map((k, i) => {
              const plan = Store.planFor(k);
              const wd = WEEKDAYS[i];
              const isToday = k === today;
              const isSel = k === sel;
              const planLabel = plan.length
                ? plan.length > 1
                  ? `${shortName(plan[0])} +${plan.length - 1}`
                  : shortName(plan[0])
                : "Livre";
              return `<div class="day ${isToday ? "today" : ""} ${isSel ? "sel" : ""}" data-day="${k}" role="button" tabindex="0">
                <span class="day-name">${wd.short}</span>
                <span class="day-num">${Store.parseKey(k).getDate()}</span>
                <span class="day-plan ${plan.length ? "" : "rest"}">${planLabel}</span>
                ${doneOn(k) ? `<span class="day-dot"></span>` : ""}
              </div>`;
            })
            .join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <div>
            <h2>${wdName}, ${selDate.getDate()} ${MONTHS[selDate.getMonth()]}</h2>
            <p class="small muted" style="margin-top:2px">${selPlan.length ? `${selPlan.length} ${selPlan.length === 1 ? "treino planejado" : "treinos planejados"}` : "Nenhum treino agendado"}</p>
          </div>
          <button class="btn btn-ghost btn-sm" id="assignBtn">${icon("calendar")} Editar dia</button>
        </div>

        ${
          selPlan.length
            ? `<div class="grid grid-2">
                ${selPlan
                  .map(
                    (w) => `<div class="card tight" style="background:#0d151e">
                      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
                        <div style="min-width:0">
                          <h3 style="font-size:15px">${esc(w.name)}</h3>
                          <p class="small muted" style="margin-top:3px">${w.exercises.length} exercícios · ${Store.totalSets(w)} séries · ~${Store.estimateMinutes(w)} min</p>
                        </div>
                        ${doneIds.includes(w.id) ? `<span class="pill">${icon("check")} feito</span>` : ""}
                      </div>
                      <div class="workout-foot" style="margin-top:14px">
                        <button class="btn btn-sm" data-start="${w.id}">${icon("play")} Iniciar</button>
                        <a class="btn btn-ghost btn-sm" href="#/treinos">Detalhes</a>
                      </div>
                    </div>`
                  )
                  .join("")}
              </div>`
            : `<div class="empty" style="border:0;padding:20px 10px">
                ${icon("calendar")}
                <b>Dia livre</b>
                <p>Descanse ou adicione um treino para este dia.</p>
                <button class="btn btn-sm" id="assignBtn2">${icon("plus")} Adicionar treino</button>
              </div>`
        }
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-title">
          <h2>${icon("ball")} Esportes e quadras</h2>
          <a class="link-btn" href="#/esportes">Abrir</a>
        </div>
        ${daySports(sel)}
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-title"><h2>${icon("info")} Como funciona</h2></div>
        <p class="small muted">Cada ficha tem os dias da semana em que aparece na agenda. Ao editar um dia, você escolhe quais fichas treinar nele — o mesmo ajuste vale para todas as semanas.</p>
      </div>
    `;
  }

  function openAssign() {
    const wd = Store.weekdayId(sel);
    const rows = Store.state.workouts
      .map((w) => {
        const on = (w.days || []).includes(wd);
        return `<button class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;text-align:left;cursor:pointer" data-toggle="${w.id}">
          <span class="row-main">
            <span class="row-title">${esc(w.name)}</span>
            <span class="row-sub">${w.exercises.length} exercícios</span>
          </span>
          <span class="switch" style="pointer-events:none"><input type="checkbox" ${on ? "checked" : ""} tabindex="-1"><span></span></span>
        </button>`;
      })
      .join("");

    openModal(
      `<div class="sheet-head">
        <div><h2>Treinos de ${WEEKDAY_FULL[wd].toLowerCase()}</h2><p>Ative as fichas que você treina neste dia.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      ${Store.state.workouts.length ? `<div class="list">${rows}</div>` : emptyState("dumbbell", "Sem fichas", "Crie uma ficha na aba Treinos.")}
      <div class="form-actions"><button class="btn" data-close>Concluir</button></div>`,
      (root) => {
        root.querySelectorAll("[data-toggle]").forEach((b) =>
          b.addEventListener("click", () => {
            const w = Store.findWorkout(b.getAttribute("data-toggle"));
            if (!w) return;
            w.days = w.days || [];
            if (w.days.includes(wd)) w.days = w.days.filter((d) => d !== wd);
            else w.days.push(wd);
            Store.saveWorkout(w);
            const cb = b.querySelector('input[type="checkbox"]');
            if (cb) cb.checked = w.days.includes(wd);
            renderRoute();
          })
        );
      }
    );
  }

  function mount() {
    document.querySelectorAll("[data-week]").forEach((b) =>
      b.addEventListener("click", () => {
        sel = Store.addDays(sel, Number(b.getAttribute("data-week")) * 7);
        renderRoute();
      })
    );
    const t = document.getElementById("agendaToday");
    if (t)
      t.addEventListener("click", () => {
        sel = Store.dateKey(new Date());
        renderRoute();
      });

    document.querySelectorAll("[data-day]").forEach((d) => {
      const pick = () => {
        sel = d.getAttribute("data-day");
        renderRoute();
      };
      d.addEventListener("click", pick);
      d.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick();
        }
      });
    });

    ["assignBtn", "assignBtn2"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", openAssign);
    });

    document.querySelectorAll("[data-start]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-start");
        if (!Store.findWorkout(id)) return;
        Store.startSession(id);
        go("sessao");
      })
    );

    document.querySelectorAll("[data-cancelbooking]").forEach((b) =>
      b.addEventListener("click", () => {
        Store.cancelBooking(b.getAttribute("data-cancelbooking"));
        renderRoute();
        toast("Reserva cancelada");
      })
    );

    document.querySelectorAll("[data-delsportday]").forEach((b) =>
      b.addEventListener("click", () => {
        Store.removeSportLog(b.getAttribute("data-delsportday"));
        renderRoute();
        toast("Atividade removida");
      })
    );
  }

  return { render, mount };
})();
