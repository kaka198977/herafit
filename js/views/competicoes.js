/* ============================================================
   Tela: Liga Hera (competições) — HeraFit
   ============================================================ */

Views.competicoes = (function () {
  let selectedId = null;

  function fmtVal(type, v) {
    return type === "water" ? fmt1(v) : fmt(v);
  }

  function statusOf(c) {
    return Store.compDaysLeft(c) > 0 ? "Ativa" : "Encerrada";
  }

  function render() {
    const comps = Store.state.competitions || [];
    if (!comps.length) {
      return `
        <div class="page-head">
          <div>
            <p class="eyebrow">Gamificação</p>
            <h1>Liga Hera</h1>
            <p class="lede">Crie desafios e suba no ranking com seus treinos.</p>
          </div>
        </div>
        <div class="card">${emptyState(
          "trophy",
          "Nenhuma competição ainda",
          "Crie a primeira liga: escolha a métrica, a meta e o prazo.",
          `<button class="btn" id="newCompEmpty">${icon("plus")} Criar competição</button>`
        )}</div>`;
    }

    let comp = comps.find((c) => c.id === selectedId);
    if (!comp) {
      comp = comps.find((c) => c.joined) || comps[0];
      selectedId = comp.id;
    }

    const meta = Store.compMeta(comp.type);
    const lb = Store.compLeaderboard(comp);
    const daysLeft = Store.compDaysLeft(comp);
    const ended = daysLeft === 0;
    const pct = Math.min(100, ((lb.me.value || 0) / (comp.goal || 1)) * 100);
    const maxVal = Math.max(comp.goal || 1, ...lb.rows.map((r) => r.value || 0));

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Gamificação</p>
          <h1>Liga Hera</h1>
          <p class="lede">Desafios entre atletas: treine, jogue e beba água para subir.</p>
        </div>
        <div class="actions">
          <button class="btn btn-sm" id="newComp">${icon("plus")} Nova competição</button>
        </div>
      </div>

      <div class="comp-hero has-img" style="${bgImage(IMG.compBanner)}">
        <div class="comp-hero-copy">
          <div class="row-actions">
            <span class="pill">${icon("trophy")} ${statusOf(comp)}</span>
            ${comp.joined ? `<span class="pill neutral">Você participa</span>` : `<span class="pill neutral">Aberta</span>`}
          </div>
          <h2>${esc(comp.title)}</h2>
          <p>${esc(comp.desc)}</p>
          <div class="hero-stats">
            <div><b>${daysLeft}</b><span>${daysLeft === 1 ? "dia restante" : "dias restantes"}</span></div>
            <div><b>${lb.rows.length}</b><span>participantes</span></div>
            <div><b>${comp.joined ? lb.me.rank + "º" : "—"}</b><span>sua posição</span></div>
          </div>
        </div>
      </div>

      <div class="chips" style="margin:16px 0">
        ${comps
          .map(
            (c) => `<button class="chip ${c.id === comp.id ? "active" : ""}" data-comp="${c.id}">
              ${esc(c.title)}${c.joined ? " · dentro" : ""}
            </button>`
          )
          .join("")}
      </div>

      <div class="grid grid-2-side">
        <div class="card">
          <div class="card-title">
            <h2>${icon("trophy")} Ranking</h2>
            <span class="pill neutral">${meta.label}</span>
          </div>
          <div class="lb">
            ${lb.rows
              .map(
                (r) => `<div class="lb-row ${r.me ? "me" : ""}">
                  <span class="lb-rank rank-${r.rank <= 3 ? r.rank : "x"}">${r.rank}</span>
                  ${avatarHTML(r.name, r.color)}
                  <span class="lb-name">
                    ${esc(r.name)}${r.me ? `<span class="tag me-tag">você</span>` : ""}
                  </span>
                  <span class="lb-bar"><i style="width:${Math.min(100, ((r.value || 0) / maxVal) * 100).toFixed(1)}%;background:${r.me ? "var(--accent)" : r.color}"></i></span>
                  <span class="lb-val">${r.me && !r.joined ? "—" : fmtVal(comp.type, r.value)}<small>${meta.unit}</small></span>
                </div>`
              )
              .join("")}
          </div>
          <div class="ps-note">Ranking simulado com atletas da comunidade. Seu progresso vem dos seus registros reais no app.</div>
        </div>

        <div class="card">
          <div class="card-title">
            <h2>${icon("target")} Seu progresso</h2>
            <span class="pill ${ended ? "neutral" : ""}">${statusOf(comp)}</span>
          </div>
          <div class="comp-progress">
            ${ring({
              size: 148,
              stroke: 12,
              value: lb.me.value,
              max: comp.goal,
              color: ended ? "var(--muted)" : "var(--accent)",
              label: lb.me.joined ? fmtVal(comp.type, lb.me.value) : "—",
              unit: meta.unit,
            })}
            <div class="comp-progress-info">
              <div class="tiny muted">Meta</div>
              <div class="strong" style="font-size:18px">${fmtVal(comp.type, comp.goal)} ${meta.unit}</div>
              <div class="tiny muted" style="margin-top:8px">${dateLabel(comp.start)} → ${dateLabel(comp.end)}</div>
            </div>
          </div>

          <div class="divider"></div>
          <div class="macro">
            <div class="macro-head">
              <span class="m-name">Concluído</span>
              <span class="m-val"><b>${pct.toFixed(0)}%</b></span>
            </div>
            <div class="bar"><i style="width:${pct.toFixed(1)}%;background:var(--accent)"></i></div>
          </div>

          ${
            comp.joined
              ? `<button class="btn btn-ghost btn-block" id="leaveComp">Sair da liga</button>`
              : `<button class="btn btn-block" id="joinComp">${icon("plus")} Participar da liga</button>`
          }
          ${comp.createdByMe ? `<button class="btn btn-danger btn-block" style="margin-top:8px" id="delComp">Excluir competição</button>` : ""}

          <div class="ps-note">${ended ? "Competição encerrada. O ranking final ficou congelado." : "O placar é atualizado automaticamente a cada registro."}</div>
        </div>
      </div>

      <div class="section-head"><h2>Como pontuar</h2></div>
      <div class="grid grid-3">
        <div class="card tight">
          <span class="thumb-round">${icon("dumbbell")}</span>
          <h3 style="margin-top:10px">Treinos</h3>
          <p class="small muted" style="margin-top:4px">Cada treino finalizado vale 100 pontos Hera.</p>
        </div>
        <div class="card tight">
          <span class="thumb-round">${icon("ball")}</span>
          <h3 style="margin-top:10px">Esportes</h3>
          <p class="small muted" style="margin-top:4px">Cada minuto de esporte vale 3 pontos Hera.</p>
        </div>
        <div class="card tight">
          <span class="thumb-round">${icon("water")}</span>
          <h3 style="margin-top:10px">Hidratação</h3>
          <p class="small muted" style="margin-top:4px">Bater 80% da meta de água rende 20 pontos no dia.</p>
        </div>
      </div>
    `;
  }

  function openCreate() {
    const metas = {
      workouts: { goal: 20, unit: "treinos" },
      volume: { goal: 60000, unit: "kg" },
      sports: { goal: 600, unit: "min" },
      water: { goal: 70, unit: "L" },
    };
    let days = 30;

    openModal(
      `<div class="sheet-head">
        <div><h2>Nova competição</h2><p>Escolha a métrica, a meta e por quanto tempo.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>

      <label class="field"><span>Nome da liga</span>
        <input id="cpTitle" placeholder="Ex.: Desafio de verão" maxlength="48">
      </label>

      <div class="input-row" style="margin-top:12px">
        <label class="field"><span>Métrica</span>
          <select id="cpType">
            <option value="workouts">Treinos concluídos</option>
            <option value="volume">Volume levantado</option>
            <option value="sports">Minutos de esporte</option>
            <option value="water">Litros de água</option>
          </select>
        </label>
        <label class="field"><span>Meta (<span id="cpUnit">treinos</span>)</span>
          <input type="number" id="cpGoal" min="1" step="1" value="20">
        </label>
      </div>

      <div class="field" style="margin-top:12px"><span>Duração</span>
        <div class="chips" id="cpDays">
          ${[7, 14, 30, 60].map((d) => `<button type="button" class="chip ${d === 30 ? "active" : ""}" data-days="${d}">${d} dias</button>`).join("")}
        </div>
      </div>

      <div class="ps-note">Você entra automaticamente na liga ao criar. Amigos simulados entram no ranking.</div>

      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn" id="cpSave">${icon("check")} Criar liga</button>
      </div>`,
      (root) => {
        const typeSel = root.querySelector("#cpType");
        const goalInput = root.querySelector("#cpGoal");
        const unitEl = root.querySelector("#cpUnit");

        typeSel.addEventListener("change", () => {
          const m = metas[typeSel.value] || metas.workouts;
          goalInput.value = m.goal;
          unitEl.textContent = m.unit;
        });

        root.querySelectorAll("[data-days]").forEach((b) =>
          b.addEventListener("click", () => {
            days = Number(b.getAttribute("data-days"));
            root.querySelectorAll("[data-days]").forEach((x) => x.classList.toggle("active", x === b));
          })
        );

        root.querySelector("#cpSave").addEventListener("click", () => {
          const title = root.querySelector("#cpTitle").value.trim();
          if (!title) return toast("Dê um nome para a liga");
          const goal = Number(goalInput.value);
          if (!goal || goal < 1) return toast("Informe uma meta válida");
          const c = Store.createCompetition({ title, type: typeSel.value, goal, days });
          selectedId = c.id;
          closeModal();
          renderRoute();
          toast("Competição criada");
        });
      }
    );
  }

  function mount() {
    const nc = document.getElementById("newComp") || document.getElementById("newCompEmpty");
    if (nc) nc.addEventListener("click", openCreate);

    document.querySelectorAll("[data-comp]").forEach((b) =>
      b.addEventListener("click", () => {
        selectedId = b.getAttribute("data-comp");
        renderRoute();
      })
    );

    const comps = Store.state.competitions || [];
    const comp = comps.find((c) => c.id === selectedId);
    if (!comp) return;

    const join = document.getElementById("joinComp");
    if (join)
      join.addEventListener("click", () => {
        Store.joinCompetition(comp.id);
        renderRoute();
        toast("Você entrou na liga");
      });

    const leave = document.getElementById("leaveComp");
    if (leave)
      leave.addEventListener("click", () => {
        Store.leaveCompetition(comp.id);
        renderRoute();
        toast("Você saiu da liga");
      });

    const del = document.getElementById("delComp");
    if (del)
      del.addEventListener("click", () => {
        confirmModal({
          title: "Excluir competição?",
          text: "O ranking dessa liga será apagado.",
          confirm: "Excluir",
          danger: true,
          onConfirm: () => {
            Store.deleteCompetition(comp.id);
            selectedId = null;
            renderRoute();
            toast("Competição excluída");
          },
        });
      });
  }

  return { render, mount };
})();
