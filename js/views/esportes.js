/* ============================================================
   Tela: Esportes & Quadras — HeraFit
   ============================================================ */

Views.esportes = (function () {
  const INTENSITIES = [
    { id: "leve", label: "Leve", desc: "Dá para conversar", factor: 0.8 },
    { id: "medio", label: "Médio", desc: "Respiração forte", factor: 1 },
    { id: "intenso", label: "Intenso", desc: "Quase sem falar", factor: 1.25 },
  ];

  const RPE = [
    { v: 1, label: "Tranquilo" },
    { v: 2, label: "Moderado" },
    { v: 3, label: "Forte" },
    { v: 4, label: "Muito forte" },
    { v: 5, label: "Máximo" },
  ];

  let courtFilter = "all";

  function kcalFor(sport, minutes, intensity) {
    const factor = (INTENSITIES.find((i) => i.id === intensity) || INTENSITIES[1]).factor;
    const weight = Store.currentWeight() || 75;
    return Math.round(sport.kpm * (weight / 75) * (Number(minutes) || 0) * factor);
  }

  function weekDays() {
    const today = Store.dateKey(new Date());
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const key = Store.addDays(today, -i);
      const logs = Store.sportsOn(key);
      const d = Store.parseKey(key);
      out.push({
        key,
        label: WEEKDAYS[(d.getDay() + 6) % 7].short,
        min: logs.reduce((s, e) => s + (e.minutes || 0), 0),
        kcal: logs.reduce((s, e) => s + (e.kcal || 0), 0),
      });
    }
    return out;
  }

  function render() {
    const wk = Store.sportsWeek();
    const bookings = Store.upcomingBookings();
    const recent = Store.state.sportsLog.slice(0, 6);
    const days = weekDays();
    const maxMin = Math.max(30, ...days.map((d) => d.min));

    const agg = {};
    days.forEach((d) => Store.sportsOn(d.key).forEach((e) => (agg[e.sportId] = (agg[e.sportId] || 0) + e.minutes)));
    const topId = Object.keys(agg).sort((a, b) => agg[b] - agg[a])[0];
    const topSport = topId ? Store.sportById(topId) : null;

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Movimento</p>
          <h1>Esportes &amp; Quadras</h1>
          <p class="lede">Jogue, corra, reserve sua quadra e some pontos na Liga.</p>
        </div>
        <div class="actions">
          <button class="btn btn-sm" id="logSport">${icon("plus")} Registrar atividade</button>
        </div>
      </div>

      <div class="hero has-img" style="${bgImage(IMG.sports.futebol)}">
        <div class="hero-copy">
          <span class="pill">${icon("ball")} Fora da academia</span>
          <h2>Movimento que conta</h2>
          <p class="hero-sub">Cada minuto de esporte entra no seu gasto calórico e nas competições.</p>
          <div class="hero-stats">
            <div><b>${wk.minutes}</b><span>min na semana</span></div>
            <div><b>${fmt(wk.kcal)}</b><span>kcal gastas</span></div>
            <div><b>${bookings.length}</b><span>${bookings.length === 1 ? "reserva ativa" : "reservas ativas"}</span></div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-title">
          <h2>${icon("chart")} Ritmo da semana</h2>
          <span class="pill neutral">${wk.count} ${wk.count === 1 ? "atividade" : "atividades"}</span>
        </div>
        <div class="wkbars">
          ${days
            .map((d) => {
              const h = d.min ? Math.max(6, Math.round((d.min / maxMin) * 100)) : 0;
              return `<div class="wkbar">
                <span class="wkbar-value">${d.min ? d.min : ""}</span>
                <span class="wkbar-track"><i style="height:${h}%"></i></span>
                <span class="wkbar-label">${d.label}</span>
              </div>`;
            })
            .join("")}
        </div>
        <div class="ps-note">${
          topSport
            ? `Esporte favorito da semana: <b>${esc(topSport.name)}</b> · ${agg[topSport.id]} min`
            : "Registre sua primeira atividade da semana para ver o gráfico ganhar vida."
        }</div>
      </div>

      <div class="section-head">
        <h2>Esportes</h2>
        <span class="small muted">Toque para registrar uma atividade</span>
      </div>
      <div class="grid grid-4">
        ${SPORTS.map(sportCard).join("")}
      </div>

      <div class="section-head">
        <h2>Quadras perto de você</h2>
        <span class="small muted">${COURTS.length} locais disponíveis</span>
      </div>
      <div class="chips" style="margin-bottom:14px" id="courtFilters">
        <button class="chip ${courtFilter === "all" ? "active" : ""}" data-courtfilter="all">Todas</button>
        ${Array.from(new Set(COURTS.map((c) => c.sportId)))
          .map((sid) => {
            const sp = Store.sportById(sid);
            return `<button class="chip ${courtFilter === sid ? "active" : ""}" data-courtfilter="${sid}">${sp ? esc(sp.name) : sid}</button>`;
          })
          .join("")}
      </div>
      <div class="grid grid-2" id="courtGrid">
        ${COURTS.filter((c) => courtFilter === "all" || c.sportId === courtFilter).map(courtCard).join("")}
      </div>

      <div class="section-head">
        <h2>Minhas reservas</h2>
        <span class="small muted">${bookings.length} ${bookings.length === 1 ? "reserva" : "reservas"}</span>
      </div>
      <div class="card tight">
        ${
          bookings.length
            ? `<div class="list">${bookings
                .map((b) => {
                  const court = Store.courtById(b.courtId);
                  const sport = Store.sportById(court ? court.sportId : "");
                  const total = court ? court.price * (b.hours || 1) : 0;
                  return `<div class="row">
                    <img class="ex-thumb" src="${court ? court.img : IMG.hero}" alt="" style="width:48px;height:48px">
                    <div class="row-main">
                      <div class="row-title">${esc(court ? court.name : "Quadra")} · ${b.time}<span class="tag">${b.hours || 1}h</span></div>
                      <div class="row-sub">${dateLabel(b.date)} · ${b.players} ${b.players === 1 ? "jogador" : "jogadores"} · ${sport ? esc(sport.name) : ""} · R$ ${total},00</div>
                    </div>
                    <button class="btn btn-ghost btn-sm" data-cancel="${b.id}">Cancelar</button>
                  </div>`;
                })
                .join("")}</div>`
            : emptyState("calendar", "Nenhuma reserva ainda", "Escolha uma quadra acima e garanta seu horário.")
        }
      </div>

      <div class="section-head">
        <h2>Atividades recentes</h2>
      </div>
      <div class="card tight">
        ${
          recent.length
            ? `<div class="list">${recent.map(activityRow).join("")}</div>`
            : emptyState("ball", "Nenhuma atividade registrada", "Registre um jogo, corrida ou treino funcional para acompanhar o gasto.")
        }
      </div>
    `;
  }

  function sportCard(s) {
    return `<button class="sport-card" data-sport="${s.id}">
      <img src="${s.img}" alt="" loading="lazy">
      <span class="sport-overlay"></span>
      <span class="sport-body">
        <span class="tag dark">${esc(s.tag)}</span>
        <b>${esc(s.name)}</b>
        <span class="sport-kcal">${s.kpm} kcal/min</span>
      </span>
    </button>`;
  }

  function courtCard(court) {
    const sport = Store.sportById(court.sportId);
    const available = court.slots.filter((t) => !Store.isSlotTaken(court.id, Store.dateKey(new Date()), t));
    return `<div class="court-card">
      <div class="court-img">
        <img src="${court.img}" alt="" loading="lazy">
        <span class="court-price">R$ ${court.price}/h</span>
      </div>
      <div class="court-body">
        <div class="court-head">
          <div style="min-width:0">
            <h3>${esc(court.name)}</h3>
            <div class="tiny muted">${icon("pin")} ${esc(court.place)}</div>
          </div>
          <span class="pill neutral">${icon("star")} ${fmt1(court.rating)}</span>
        </div>
        <div class="court-tags">
          <span class="tag">${esc(sport ? sport.name : "Esporte")}</span>
          ${(court.amenities || []).slice(0, 3).map((a) => `<span class="tag">${esc(a)}</span>`).join("")}
        </div>
        <div class="row-actions" style="margin-top:12px">
          <button class="btn btn-sm" data-book="${court.id}">Reservar</button>
          <span class="tiny muted">${available.slice(0, 2).join(" · ") || "Sem horários hoje"}</span>
        </div>
      </div>
    </div>`;
  }

  function activityRow(e) {
    const sport = Store.sportById(e.sportId);
    const meta = [`${e.minutes} min`, `${e.kcal} kcal`];
    if (e.distanceKm) meta.push(`${fmt1(e.distanceKm)} km`);
    if (e.rpe) meta.push(`RPE ${e.rpe}/5`);
    if (e.partners) meta.push(`${e.partners} ${e.partners === 1 ? "parceiro" : "parceiros"}`);
    return `<div class="row">
      <img class="ex-thumb" src="${sport ? sport.img : IMG.hero}" alt="" style="width:44px;height:44px">
      <div class="row-main">
        <div class="row-title">${esc(sport ? sport.name : "Atividade")}${e.place ? `<span class="tag">${esc(e.place)}</span>` : ""}</div>
        <div class="row-sub">${dateLabel(e.date)} · ${meta.join(" · ")}</div>
        ${e.notes ? `<div class="row-note">“${esc(e.notes)}”</div>` : ""}
      </div>
      <button class="icon-btn-plain" data-delsport="${e.id}" title="Remover">${icon("trash")}</button>
    </div>`;
  }

  /* ---------- Modal: registrar atividade ---------- */
  function openSportModal(preselect) {
    let current = preselect || SPORTS[0];
    let intensity = "medio";
    let rpe = 0;
    let sec = 0;
    let running = false;
    let timerIv = null;

    openModal(
      `<div class="sheet-head">
        <div><h2>Registrar atividade</h2><p>Quanto mais detalhes, melhor o seu histórico.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>

      <div class="act-hero" id="actHero">
        <div>
          <span class="tag dark" id="actTag">${esc(current.tag)}</span>
          <h3 id="actName">${esc(current.name)}</h3>
          <p id="actDesc">${esc(current.desc)}</p>
        </div>
      </div>

      <div class="field" style="margin-top:16px"><span>Esporte</span>
        <div class="chips chip-imgs" id="spChips">
          ${SPORTS.map((s) => `<button type="button" class="chip chip-img ${s.id === current.id ? "active" : ""}" data-picksport="${s.id}"><img src="${s.img}" alt=""><span>${esc(s.name)}</span></button>`).join("")}
        </div>
      </div>

      <div class="input-row" style="margin-top:14px">
        <label class="field"><span>Data</span><input type="date" id="spDate" value="${Store.dateKey(new Date())}" max="${Store.dateKey(new Date())}"></label>
        <label class="field"><span>Local</span>
          <select id="spPlace">${SPORT_PLACES.map((p) => `<option>${esc(p)}</option>`).join("")}</select>
        </label>
      </div>

      <div class="field" style="margin-top:14px"><span>Duração</span>
        <div class="chips" id="spPresets">
          ${[30, 45, 60, 90].map((m) => `<button type="button" class="chip ${m === 60 ? "active" : ""}" data-min="${m}">${m} min</button>`).join("")}
        </div>
        <div class="qty-row">
          <input type="number" id="spMin" min="1" max="600" step="5" value="60">
          <span class="muted small">minutos</span>
        </div>
      </div>

      <div class="act-timer">
        <div>
          <div class="tiny muted strong">Cronômetro</div>
          <b id="spTimer">00:00</b>
        </div>
        <button type="button" class="btn btn-sm btn-ghost" id="spTimerBtn">${icon("play")} Iniciar</button>
      </div>

      <div class="field" style="margin-top:14px"><span>Intensidade</span>
        <div class="intensity-grid" id="spIntensity">
          ${INTENSITIES.map((i) => `<button type="button" class="intensity-opt ${i.id === "medio" ? "active" : ""}" data-intensity="${i.id}"><b>${i.label}</b><span>${i.desc}</span></button>`).join("")}
        </div>
      </div>

      <div class="input-row" style="margin-top:14px">
        <label class="field" id="spDistField"><span>Distância (km)</span><input type="number" id="spDist" min="0" step="0.1" placeholder="Opcional"></label>
        <label class="field"><span>Parceiros</span><input type="number" id="spPartners" min="0" max="30" step="1" value="0"></label>
      </div>

      <div class="field" style="margin-top:14px"><span>Como foi o esforço?</span>
        <div class="chips" id="spRpe">
          ${RPE.map((r) => `<button type="button" class="chip" data-rpe="${r.v}">${r.v} · ${r.label}</button>`).join("")}
        </div>
      </div>

      <label class="field" style="margin-top:14px"><span>Notas</span>
        <textarea id="spNotes" rows="2" maxlength="240" placeholder="Ex.: jogo com os amigos, 2 gols, primeira vez na areia..."></textarea>
      </label>

      <div class="act-preview">
        <div>
          <div class="tiny muted">Gasto estimado</div>
          <div class="big" id="spKcal">0 kcal</div>
        </div>
        <div style="text-align:right">
          <div class="tiny muted">Pontos Hera</div>
          <div class="strong" id="spPoints" style="font-size:16px">0 pts</div>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn" id="spSave">${icon("check")} Registrar atividade</button>
      </div>`,
      (root) => {
        const hero = root.querySelector("#actHero");
        const nameEl = root.querySelector("#actName");
        const descEl = root.querySelector("#actDesc");
        const tagEl = root.querySelector("#actTag");
        const minInput = root.querySelector("#spMin");
        const distField = root.querySelector("#spDistField");
        const kcalEl = root.querySelector("#spKcal");
        const ptsEl = root.querySelector("#spPoints");
        const timerEl = root.querySelector("#spTimer");
        const timerBtn = root.querySelector("#spTimerBtn");

        const paintHero = () => {
          hero.style.backgroundImage = `linear-gradient(180deg, rgba(5,9,13,.15), rgba(5,9,13,.92)), url('${current.img}')`;
          nameEl.textContent = current.name;
          descEl.textContent = current.desc;
          tagEl.textContent = current.tag;
          const showDist = ["corrida", "natacao", "tenis"].includes(current.id);
          distField.style.display = showDist ? "" : "none";
        };

        const preview = () => {
          const min = Number(minInput.value) || 0;
          kcalEl.textContent = kcalFor(current, min, intensity) + " kcal";
          ptsEl.textContent = Math.round(min * 3) + " pts";
        };

        const stopTimer = (apply) => {
          if (timerIv) clearInterval(timerIv);
          timerIv = null;
          running = false;
          timerBtn.innerHTML = icon("play") + " Iniciar";
          if (apply && sec > 0) {
            minInput.value = Math.max(1, Math.round(sec / 60));
            root.querySelectorAll("#spPresets [data-min]").forEach((b) => b.classList.remove("active"));
          }
          preview();
        };

        timerBtn.addEventListener("click", () => {
          if (running) return stopTimer(true);
          running = true;
          timerBtn.innerHTML = icon("timer") + " Parar";
          timerIv = setInterval(() => {
            if (!document.contains(root)) {
              clearInterval(timerIv);
              timerIv = null;
              return;
            }
            sec++;
            timerEl.textContent = clockTime(sec);
          }, 1000);
        });

        root.querySelectorAll("[data-picksport]").forEach((b) =>
          b.addEventListener("click", () => {
            current = Store.sportById(b.getAttribute("data-picksport")) || SPORTS[0];
            root.querySelectorAll("[data-picksport]").forEach((x) => x.classList.toggle("active", x === b));
            paintHero();
            preview();
          })
        );

        root.querySelectorAll("#spPresets [data-min]").forEach((b) =>
          b.addEventListener("click", () => {
            minInput.value = b.getAttribute("data-min");
            root.querySelectorAll("#spPresets [data-min]").forEach((x) => x.classList.toggle("active", x === b));
            preview();
          })
        );
        minInput.addEventListener("input", () => {
          root.querySelectorAll("#spPresets [data-min]").forEach((x) => x.classList.remove("active"));
          preview();
        });

        root.querySelectorAll("[data-intensity]").forEach((b) =>
          b.addEventListener("click", () => {
            intensity = b.getAttribute("data-intensity");
            root.querySelectorAll("[data-intensity]").forEach((x) => x.classList.toggle("active", x === b));
            preview();
          })
        );

        root.querySelectorAll("[data-rpe]").forEach((b) =>
          b.addEventListener("click", () => {
            const v = Number(b.getAttribute("data-rpe"));
            rpe = rpe === v ? 0 : v;
            root.querySelectorAll("[data-rpe]").forEach((x) => x.classList.toggle("active", Number(x.getAttribute("data-rpe")) === rpe));
          })
        );

        paintHero();
        preview();

        root.querySelector("#spSave").addEventListener("click", () => {
          const minutes = Number(minInput.value);
          if (!minutes || minutes < 1) return toast("Informe a duração");
          const dist = Number(root.querySelector("#spDist").value) || 0;
          Store.addSportLog({
            sportId: current.id,
            date: root.querySelector("#spDate").value,
            minutes,
            intensity,
            place: root.querySelector("#spPlace").value,
            distanceKm: dist,
            partners: root.querySelector("#spPartners").value,
            rpe,
            notes: root.querySelector("#spNotes").value,
          });
          stopTimer(false);
          closeModal();
          renderRoute();
          toast(`Atividade registrada · ${kcalFor(current, minutes, intensity)} kcal`);
        });
      }
    );
  }

  /* ---------- Modal: reservar quadra ---------- */
  function openBooking(court) {
    const today = Store.dateKey(new Date());
    let date = today;
    let time = null;
    let hours = 1;

    openModal(
      `<div class="sheet-head">
        <div><h2>Reservar quadra</h2><p>${esc(court.name)} · ${esc(court.place)}</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>

      <div class="court-hero"><img src="${court.img}" alt=""></div>
      <div class="chips" style="margin-top:10px">
        ${(court.amenities || []).map((a) => `<span class="tag">${esc(a)}</span>`).join("")}
      </div>

      <div class="input-row" style="margin-top:14px">
        <label class="field"><span>Data</span><input type="date" id="bkDate" value="${today}" min="${today}"></label>
        <label class="field"><span>Jogadores</span><input type="number" id="bkPlayers" min="1" max="22" value="${court.sportId === "futebol" ? 10 : court.sportId === "basquete" ? 6 : 2}"></label>
      </div>

      <div class="field" style="margin-top:14px"><span>Duração</span>
        <div class="chips" id="bkHours">
          ${[1, 2, 3].map((h) => `<button type="button" class="chip ${h === 1 ? "active" : ""}" data-hours="${h}">${h}h</button>`).join("")}
        </div>
      </div>

      <div class="field" style="margin-top:14px"><span>Horário de início</span>
        <div class="slots" id="bkSlots"></div>
      </div>

      <div class="act-preview" style="margin-top:16px">
        <div>
          <div class="tiny muted">Total</div>
          <div class="big" id="bkTotal">R$ ${court.price},00</div>
        </div>
        <div style="text-align:right">
          <div class="tiny muted">Reserva</div>
          <div class="strong" id="bkSummary" style="font-size:13px">1 hora</div>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn" id="bkSave">${icon("check")} Confirmar reserva</button>
      </div>`,
      (root) => {
        const slotsBox = root.querySelector("#bkSlots");
        const dateInput = root.querySelector("#bkDate");
        const totalEl = root.querySelector("#bkTotal");
        const summaryEl = root.querySelector("#bkSummary");

        const paintTotal = () => {
          totalEl.textContent = `R$ ${court.price * hours},00`;
          summaryEl.textContent = `${hours} ${hours === 1 ? "hora" : "horas"} · ${time || "escolha o horário"}`;
        };

        const paintSlots = () => {
          time = null;
          slotsBox.innerHTML = court.slots
            .map((t) => {
              const taken = Store.isSlotTaken(court.id, date, t);
              return `<button type="button" class="slot ${taken ? "taken" : ""}" data-slot="${t}" ${taken ? "disabled" : ""}>${t}${taken ? `<span>ocupado</span>` : ""}</button>`;
            })
            .join("");
          slotsBox.querySelectorAll("[data-slot]:not([disabled])").forEach((b) =>
            b.addEventListener("click", () => {
              time = b.getAttribute("data-slot");
              slotsBox.querySelectorAll("[data-slot]").forEach((x) => x.classList.toggle("selected", x === b));
              paintTotal();
            })
          );
          paintTotal();
        };

        paintSlots();
        dateInput.addEventListener("change", () => {
          date = dateInput.value || today;
          paintSlots();
        });

        root.querySelectorAll("[data-hours]").forEach((b) =>
          b.addEventListener("click", () => {
            hours = Number(b.getAttribute("data-hours"));
            root.querySelectorAll("[data-hours]").forEach((x) => x.classList.toggle("active", x === b));
            paintTotal();
          })
        );

        root.querySelector("#bkSave").addEventListener("click", () => {
          if (!time) return toast("Selecione um horário");
          const ok = Store.addBooking({
            courtId: court.id,
            date,
            time,
            hours,
            players: root.querySelector("#bkPlayers").value,
          });
          if (!ok) return toast("Esse horário acabou de ser ocupado");
          closeModal();
          renderRoute();
          toast(`Reserva confirmada · ${time} · ${hours}h`);
        });
      }
    );
  }

  function bindCourtButtons(scope) {
    scope.querySelectorAll("[data-book]").forEach((b) =>
      b.addEventListener("click", () => openBooking(Store.courtById(b.getAttribute("data-book"))))
    );
  }

  function paintCourts(viewEl) {
    const grid = viewEl.querySelector("#courtGrid");
    if (!grid) return;
    grid.innerHTML = COURTS.filter((c) => courtFilter === "all" || c.sportId === courtFilter)
      .map(courtCard)
      .join("");
    bindCourtButtons(grid);
  }

  function mount(viewEl) {
    document.getElementById("logSport").addEventListener("click", () => openSportModal(null));
    document.querySelectorAll("[data-sport]").forEach((b) =>
      b.addEventListener("click", () => openSportModal(Store.sportById(b.getAttribute("data-sport"))))
    );
    bindCourtButtons(viewEl);

    document.querySelectorAll("[data-courtfilter]").forEach((b) =>
      b.addEventListener("click", () => {
        courtFilter = b.getAttribute("data-courtfilter");
        document.querySelectorAll("[data-courtfilter]").forEach((x) => x.classList.toggle("active", x === b));
        paintCourts(viewEl);
      })
    );

    document.querySelectorAll("[data-cancel]").forEach((b) =>
      b.addEventListener("click", () => {
        confirmModal({
          title: "Cancelar reserva?",
          text: "O horário voltará a ficar disponível.",
          confirm: "Cancelar reserva",
          danger: true,
          onConfirm: () => {
            Store.cancelBooking(b.getAttribute("data-cancel"));
            renderRoute();
            toast("Reserva cancelada");
          },
        });
      })
    );

    document.querySelectorAll("[data-delsport]").forEach((b) =>
      b.addEventListener("click", () => {
        Store.removeSportLog(b.getAttribute("data-delsport"));
        renderRoute();
        toast("Atividade removida");
      })
    );
  }

  return { render, mount };
})();
