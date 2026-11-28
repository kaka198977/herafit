/* ============================================================
   Tela: Progresso / Análises — HeraFit
   Abas: Resumo · Corpo · Treinos · Nutrição
   ============================================================ */

Views.progresso = (function () {
  let tab = "resumo";

  const TABS = [
    { id: "resumo", label: "Resumo" },
    { id: "corpo", label: "Corpo" },
    { id: "treinos", label: "Treinos" },
    { id: "nutricao", label: "Nutrição" },
  ];

  function imcLabel(v) {
    if (!v) return "—";
    if (v < 18.5) return "Abaixo do peso";
    if (v < 25) return "Peso normal";
    if (v < 30) return "Sobrepeso";
    return "Obesidade";
  }

  function lastDays(n) {
    const out = [];
    const today = Store.dateKey(new Date());
    for (let i = n - 1; i >= 0; i--) {
      const key = Store.addDays(today, -i);
      const d = Store.parseKey(key);
      out.push({ key, label: WEEKDAYS[(d.getDay() + 6) % 7].short });
    }
    return out;
  }

  function lastWeeks(n) {
    const today = Store.dateKey(new Date());
    const dow = (Store.parseKey(today).getDay() + 6) % 7;
    const monday = Store.addDays(today, -dow);
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const start = Store.addDays(monday, -7 * i);
      const end = Store.addDays(start, 6);
      const d = Store.parseKey(start);
      out.push({ start, end, label: `${String(d.getDate()).padStart(2, "0")}/${d.getMonth() + 1}` });
    }
    return out;
  }

  function prList() {
    const ids = new Set();
    Store.state.history.forEach((h) => (h.items || []).forEach((it) => ids.add(it.exId)));
    return Array.from(ids)
      .map((id) => {
        const pr = Store.exercisePR(id);
        const ex = Store.findExercise(id);
        return pr && ex ? Object.assign({ name: ex.name, group: ex.group }, pr) : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.e1rm - a.e1rm);
  }

  function render() {
    const weight = Store.currentWeight();
    const delta = Store.weightDelta(30);
    const imc = Store.bmi();
    const history = Store.state.history;
    const points = Store.points();
    const ach = Store.achievements();
    const doneAch = ach.filter((a) => a.done).length;

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Evolução</p>
          <h1>Progresso</h1>
          <p class="lede">Dados do corpo, dos treinos e da nutrição em um só lugar.</p>
        </div>
        <div class="actions">
          <button class="btn btn-ghost btn-sm" id="openCsv">${icon("download")} Exportar CSV</button>
          <button class="btn btn-sm" id="addWeightBtn">${icon("plus")} Registrar peso</button>
        </div>
      </div>

      <div class="tabs" role="tablist" aria-label="Seções do progresso">
        ${TABS.map(
          (t) => `<button class="tab ${tab === t.id ? "active" : ""}" role="tab" aria-selected="${tab === t.id}" data-tab="${t.id}">${t.label}</button>`
        ).join("")}
      </div>

      <div id="tabContent" style="margin-top:16px">
        ${content({ weight, delta, imc, history, points, ach, doneAch })}
      </div>
    `;
  }

  function content(ctx) {
    if (tab === "corpo") return renderCorpo(ctx);
    if (tab === "treinos") return renderTreinos(ctx);
    if (tab === "nutricao") return renderNutricao(ctx);
    return renderResumo(ctx);
  }

  function statsRow(ctx) {
    return `<div class="grid stats">
      <div class="card stat">
        <span class="stat-label">${icon("scale")} Peso atual</span>
        <span class="stat-value">${fmt1(ctx.weight)}<small> kg</small></span>
        <span class="stat-foot">${ctx.delta === 0 ? "estável em 30 dias" : `<b style="color:${ctx.delta < 0 ? "var(--ok)" : "var(--carb)"}">${ctx.delta > 0 ? "+" : ""}${fmt1(ctx.delta)} kg</b> em 30 dias`}</span>
      </div>
      <div class="card stat">
        <span class="stat-label">${icon("chart")} IMC</span>
        <span class="stat-value">${fmt1(ctx.imc)}</span>
        <span class="stat-foot">${imcLabel(ctx.imc)}</span>
      </div>
      <div class="card stat">
        <span class="stat-label">${icon("dumbbell")} Treinos</span>
        <span class="stat-value">${ctx.history.length}</span>
        <span class="stat-foot">${Store.weekWorkouts()} nesta semana</span>
      </div>
      <div class="card stat">
        <span class="stat-label">${icon("star")} Pontos Hera</span>
        <span class="stat-value">${fmt(ctx.points)}</span>
        <span class="stat-foot">${ctx.doneAch} de ${ctx.ach.length} conquistas</span>
      </div>
    </div>`;
  }

  function achGrid(ach) {
    return `<div class="grid grid-3">
      ${ach
        .map(
          (a) => `<div class="card tight ach ${a.done ? "done" : ""}">
            <div class="ach-top">
              <span class="ach-ico">${icon(a.icon)}</span>
              <span class="ach-status">${a.done ? "Concluída" : a.pct + "%"}</span>
            </div>
            <b>${a.title}</b>
            <span class="tiny muted">${a.desc}</span>
            <div class="bar" style="margin-top:8px"><i style="width:${a.pct}%;background:${a.done ? "var(--accent)" : "var(--muted)"}"></i></div>
            <span class="tiny muted" style="margin-top:4px">${fmt(a.value)} / ${fmt(a.target)}</span>
          </div>`
        )
        .join("")}
    </div>`;
  }

  function historyList(limit) {
    const list = Store.state.history.slice(0, limit || 8);
    if (!list.length) return emptyState("dumbbell", "Sem treinos ainda", "Finalize um treino para começar seu histórico.");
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

  function renderResumo(ctx) {
    return `
      ${statsRow(ctx)}
      <div class="section-head"><h2>Conquistas</h2><span class="small muted">${ctx.doneAch} de ${ctx.ach.length} desbloqueadas</span></div>
      ${achGrid(ctx.ach)}
      <div class="section-head"><h2>Últimos treinos</h2><a href="#/treinos" class="link-btn">Ver fichas</a></div>
      <div class="card tight">${historyList(6)}</div>
      <div class="grid grid-2" style="margin-top:16px">
        <div class="card">
          <div class="card-title"><h2>${icon("target")} Sequência</h2><span class="pill">${icon("flame")} ${Store.streak()} dias</span></div>
          <p class="small muted">Consistência vale mais que intensidade isolada. Mantenha o ritmo de treinos e hidratação.</p>
          <div class="divider"></div>
          <div class="mini-stat"><span class="muted small">Treinos na semana</span><b class="v">${Store.weekWorkouts()}</b></div>
          <div class="mini-stat"><span class="muted small">Minutos de esporte</span><b class="v">${Store.sportsWeek().minutes}</b></div>
          <div class="mini-stat"><span class="muted small">Score de hoje</span><b class="v">${Store.dailyScore()}/100</b></div>
        </div>
        <div class="card">
          <div class="card-title"><h2>${icon("info")} Como ler seus dados</h2></div>
          <p class="small muted">Peso e medidas mostram tendência quando olhados em semanas, não em dias. Use as abas Corpo, Treinos e Nutrição para detalhes.</p>
          <div class="divider"></div>
          <a class="btn btn-ghost btn-sm btn-block" href="#/biblioteca">${icon("book")} Explorar exercícios</a>
        </div>
      </div>`;
  }

  function renderCorpo(ctx) {
    const m = Store.lastMeasurement();
    const log = [...Store.state.weightLog].sort((a, b) => (a.date < b.date ? -1 : 1));
    return `
      ${statsRow(ctx)}
      <div class="grid grid-2-side" style="margin-top:16px">
        <div class="card">
          <div class="card-title"><h2>${icon("chart")} Evolução do peso</h2><button class="link-btn" data-open-weight>+ Adicionar</button></div>
          <div class="chart-wrap tall"><canvas id="weightChart"></canvas></div>
          <div class="ps-note">${log.length} ${log.length === 1 ? "registro" : "registros"} · última atualização ${log.length ? dateLabel(log[log.length - 1].date) : "—"}</div>
        </div>
        <div class="card">
          <div class="card-title"><h2>${icon("user")} Medidas</h2><button class="link-btn" id="addMeasureBtn">${m ? "Atualizar" : "Registrar"}</button></div>
          ${m
            ? `<div class="list">
                ${["chest|Peito", "waist|Cintura", "hip|Quadril", "arm|Braço", "thigh|Coxa"]
                  .map((pair) => {
                    const [f, label] = pair.split("|");
                    return `<div class="row" style="padding:9px 0"><div class="row-main"><div class="row-title" style="font-size:13.5px">${label}</div></div><div class="row-right"><span class="row-num" style="font-size:14px">${m[f] ? fmt1(m[f]) : "—"}<small>cm</small></span></div></div>`;
                  })
                  .join("")}
              </div>
              <div class="ps-note">Última medição em ${dateLabel(m.date)}</div>`
            : `<div class="meal-empty">Nenhuma medida registrada ainda. Meça-se sempre no mesmo horário.</div>
               <button class="btn btn-ghost btn-sm btn-block" id="addMeasureBtn2">${icon("plus")} Registrar medidas</button>`}
        </div>
      </div>
      <div class="section-head"><h2>Fotos de evolução</h2><span class="small muted">${Store.state.photos.length} ${Store.state.photos.length === 1 ? "foto" : "fotos"}</span></div>
      <div class="card">
        <div class="photos">
          ${Store.state.photos
            .map(
              (p) => `<div class="photo">
                <img src="${p.dataUrl}" alt="Foto de ${dateLabel(p.date)}">
                <button class="photo-del" data-delphoto="${p.id}" title="Excluir">${icon("trash")}</button>
                <span class="photo-date">${dateLabel(p.date)}</span>
              </div>`
            )
            .join("")}
          <button class="photo-add" id="addPhotoBtn">${icon("camera")}<span>Adicionar foto</span></button>
        </div>
        <input type="file" id="photoFile" accept="image/*" hidden>
      </div>`;
  }

  function renderTreinos(ctx) {
    const weeks = lastWeeks(8);
    const prs = prList();
    return `
      ${statsRow(ctx)}
      <div class="grid grid-2" style="margin-top:16px">
        <div class="card">
          <div class="card-title"><h2>${icon("chart")} Volume por semana</h2><span class="pill neutral">kg</span></div>
          <div class="chart-wrap"><canvas id="volumeChart"></canvas></div>
          <div class="ps-note">Soma de carga × repetições das séries concluídas.</div>
        </div>
        <div class="card">
          <div class="card-title"><h2>${icon("dumbbell")} Frequência</h2><span class="pill neutral">treinos</span></div>
          <div class="chart-wrap"><canvas id="freqChart"></canvas></div>
          <div class="ps-note">Treinos concluídos por semana nas últimas 8 semanas.</div>
        </div>
      </div>

      <div class="section-head"><h2>Recordes pessoais</h2><span class="small muted">estimativa 1RM</span></div>
      <div class="card tight">
        ${prs.length
          ? `<div class="list">${prs
              .slice(0, 8)
              .map(
                (pr) => `<div class="row">
                  <span class="thumb-round">${icon("trophy")}</span>
                  <div class="row-main">
                    <div class="row-title">${esc(pr.name)}</div>
                    <div class="row-sub">${pr.group} · ${fmt1(pr.weight)} kg × ${pr.reps} · ${dateLabel(pr.date)}</div>
                  </div>
                  <div class="row-right"><span class="row-num" style="font-size:13px">${fmt1(pr.e1rm)}<small>kg 1RM</small></span></div>
                </div>`
              )
              .join("")}</div>`
          : emptyState("trophy", "Sem recordes ainda", "Conclua treinos com carga para o app calcular seus recordes.")}
      </div>

      <div class="section-head"><h2>Histórico</h2><span class="small muted">${Store.state.history.length} treinos</span></div>
      <div class="card tight">${historyList(20)}</div>`;
  }

  function renderNutricao() {
    const g = Store.goals();
    const days = lastDays(7);
    const totals = days.map((d) => Store.dayTotals(d.key));
    const water = days.map((d) => (Store.state.days[d.key] ? Store.state.days[d.key].water || 0 : 0) / 1000);
    const avg = (arr) => arr.reduce((s, v) => s + v, 0) / (arr.length || 1);
    const avgKcal = Math.round(avg(totals.map((t) => t.kcal)));
    const avgP = Math.round(avg(totals.map((t) => t.p)));
    const avgC = Math.round(avg(totals.map((t) => t.c)));
    const avgF = Math.round(avg(totals.map((t) => t.f)));
    const avgW = avg(water);
    const onTarget = totals.filter((t) => {
      const r = t.kcal / (g.kcal || 1);
      return r >= 0.85 && r <= 1.1;
    }).length;
    const adherence = Math.round((onTarget / 7) * 100);
    const burned = days.reduce((s, d) => s + Store.burnedOn(d.key), 0);

    return `
      <div class="grid grid-2">
        <div class="card">
          <div class="card-title"><h2>${icon("flame")} Calorias · 7 dias</h2><span class="pill neutral">meta ${fmt(g.kcal)}</span></div>
          <div class="chart-wrap"><canvas id="kcalChart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-title"><h2>${icon("water")} Água · 7 dias</h2><span class="pill water">meta ${fmt1(g.water / 1000)} L</span></div>
          <div class="chart-wrap"><canvas id="waterChart"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2-side" style="margin-top:16px">
        <div class="card">
          <div class="card-title"><h2>${icon("target")} Média de macros</h2><span class="pill neutral">por dia</span></div>
          ${macroBar("Proteína", "var(--protein)", avgP, g.p)}
          ${macroBar("Carboidrato", "var(--carb)", avgC, g.c)}
          ${macroBar("Gordura", "var(--fat)", avgF, g.f)}
          <div class="divider"></div>
          <div class="mini-stat"><span class="muted small">Média de calorias</span><b class="v">${fmt(avgKcal)} kcal</b></div>
          <div class="mini-stat"><span class="muted small">Gasto em esporte</span><b class="v">${fmt(burned)} kcal</b></div>
        </div>
        <div class="card">
          <div class="card-title"><h2>${icon("check")} Aderência</h2><span class="pill ${adherence >= 70 ? "" : "neutral"}">${adherence}%</span></div>
          <div style="display:flex;align-items:center;justify-content:center;padding:6px 0 14px">
            ${ring({
              size: 132,
              stroke: 11,
              value: onTarget,
              max: 7,
              color: adherence >= 70 ? "var(--accent)" : "var(--carb)",
              label: onTarget + "/7",
              unit: "dias na meta",
            })}
          </div>
          <div class="mini-stat"><span class="muted small">Média de água</span><b class="v">${fmt1(avgW)} L</b></div>
          <div class="mini-stat"><span class="muted small">Proteína média</span><b class="v">${avgP} g</b></div>
          <div class="mini-stat"><span class="muted small">Meta calórica</span><b class="v">${fmt(g.kcal)} kcal</b></div>
          <div class="ps-note">Dia na meta = entre 85% e 110% das calorias planejadas.</div>
        </div>
      </div>`;
  }

  /* ---------- Draw charts ---------- */
  function drawChart(id, fn) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    fn(canvas);
  }

  function drawAll() {
    if (tab === "corpo") {
      drawChart("weightChart", (c) => {
        const log = [...Store.state.weightLog].sort((a, b) => (a.date < b.date ? -1 : 1));
        Charts.line(c, {
          data: log.map((w) => {
            const d = Store.parseKey(w.date);
            return { label: `${String(d.getDate()).padStart(2, "0")}/${d.getMonth() + 1}`, value: w.kg };
          }),
          color: "#c9f538",
          unit: "kg",
          emptyText: "Registre seu peso para ver a evolução",
        });
      });
    }
    if (tab === "treinos") {
      const weeks = lastWeeks(8);
      drawChart("volumeChart", (c) =>
        Charts.bars(c, {
          data: weeks.map((w) => ({
            label: w.label,
            value: Store.state.history.filter((h) => h.date >= w.start && h.date <= w.end).reduce((s, h) => s + (h.volume || 0), 0),
          })),
          color: "#c9f538",
          emptyText: "Sem volume registrado ainda",
        })
      );
      drawChart("freqChart", (c) =>
        Charts.bars(c, {
          data: weeks.map((w) => ({
            label: w.label,
            value: Store.state.history.filter((h) => h.date >= w.start && h.date <= w.end).length,
          })),
          color: "#5aa9ff",
          showValues: true,
          emptyText: "Sem treinos registrados",
        })
      );
    }
    if (tab === "nutricao") {
      const g = Store.goals();
      const days = lastDays(7);
      drawChart("kcalChart", (c) =>
        Charts.bars(c, {
          data: days.map((d) => ({ label: d.label, value: Store.dayTotals(d.key).kcal })),
          color: "#c9f538",
          goal: g.kcal,
          emptyText: "Sem refeições registradas",
        })
      );
      drawChart("waterChart", (c) =>
        Charts.bars(c, {
          data: days.map((d) => ({ label: d.label, value: (Store.state.days[d.key] ? Store.state.days[d.key].water || 0 : 0) / 1000 })),
          color: "#38bdf8",
          goal: g.water / 1000,
          emptyText: "Sem registro de água",
        })
      );
    }
  }

  /* ---------- Modais ---------- */
  function openWeight() {
    openModal(
      `<div class="sheet-head">
        <div><h2>Registrar peso</h2><p>Use o mesmo horário do dia para comparações melhores.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      <div class="input-row">
        <label class="field"><span>Peso (kg)</span><input type="number" id="wKg" min="20" max="350" step="0.1" value="${Store.currentWeight()}"></label>
        <label class="field"><span>Data</span><input type="date" id="wDate" value="${Store.dateKey(new Date())}" max="${Store.dateKey(new Date())}"></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn" id="wSave">${icon("check")} Salvar</button>
      </div>`,
      (root) => {
        root.querySelector("#wSave").addEventListener("click", () => {
          const kg = Number(root.querySelector("#wKg").value);
          const date = root.querySelector("#wDate").value || Store.dateKey(new Date());
          if (!kg || kg < 20 || kg > 350) return toast("Informe um peso válido");
          Store.addWeight(kg, date);
          closeModal();
          renderRoute();
          toast("Peso registrado");
        });
      }
    );
  }

  function openMeasure() {
    const m = Store.lastMeasurement() || {};
    openModal(
      `<div class="sheet-head">
        <div><h2>Registrar medidas</h2><p>Preencha em centímetros. Campos vazios ficam como zero.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      <div class="input-row three">
        <label class="field"><span>Peito</span><input type="number" id="mChest" min="0" step="0.1" value="${m.chest || ""}"></label>
        <label class="field"><span>Cintura</span><input type="number" id="mWaist" min="0" step="0.1" value="${m.waist || ""}"></label>
        <label class="field"><span>Quadril</span><input type="number" id="mHip" min="0" step="0.1" value="${m.hip || ""}"></label>
      </div>
      <div class="input-row" style="margin-top:12px">
        <label class="field"><span>Braço</span><input type="number" id="mArm" min="0" step="0.1" value="${m.arm || ""}"></label>
        <label class="field"><span>Coxa</span><input type="number" id="mThigh" min="0" step="0.1" value="${m.thigh || ""}"></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn" id="mSave">${icon("check")} Salvar medidas</button>
      </div>`,
      (root) => {
        root.querySelector("#mSave").addEventListener("click", () => {
          Store.addMeasurement({
            chest: root.querySelector("#mChest").value,
            waist: root.querySelector("#mWaist").value,
            hip: root.querySelector("#mHip").value,
            arm: root.querySelector("#mArm").value,
            thigh: root.querySelector("#mThigh").value,
          });
          closeModal();
          renderRoute();
          toast("Medidas registradas");
        });
      }
    );
  }

  function handlePhoto(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Selecione uma imagem");
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const cw = Math.max(1, Math.round(img.width * scale));
        const ch = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        canvas.getContext("2d").drawImage(img, 0, 0, cw, ch);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        if (Store.addPhoto(dataUrl)) {
          renderRoute();
          toast("Foto adicionada");
        } else {
          toast("Armazenamento cheio — remova fotos antigas");
        }
      };
      img.onerror = () => toast("Não foi possível ler a imagem");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function openCSV() {
    const types = [
      ["treinos", "Treinos", "Data, treino, duração, séries e volume"],
      ["refeicoes", "Refeições", "Data, refeição, alimento, gramas e macros"],
      ["peso", "Peso", "Data e peso corporal"],
      ["agua", "Água", "Consumo diário de água"],
      ["esportes", "Esportes", "Atividade, minutos, kcal, local e RPE"],
    ];
    openModal(
      `<div class="sheet-head">
        <div><h2>Exportar CSV</h2><p>Planilhas prontas para Excel e para a análise do TCC.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      <div class="list">
        ${types
          .map(
            ([id, name, desc]) => `<button class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;text-align:left;cursor:pointer" data-csv="${id}">
              <span class="thumb-round">${icon("download")}</span>
              <span class="row-main"><span class="row-title">${name}</span><span class="row-sub">${desc}</span></span>
              <span style="color:var(--accent)">${icon("right")}</span>
            </button>`
          )
          .join("")}
      </div>
      <div class="ps-note">Arquivo separado por ponto e vírgula, codificado em UTF-8 com BOM.</div>`,
      (root) => {
        root.querySelectorAll("[data-csv]").forEach((b) =>
          b.addEventListener("click", () => {
            const type = b.getAttribute("data-csv");
            downloadCSV(type);
          })
        );
      }
    );
  }

  function downloadCSV(type) {
    const csv = Store.exportCSV(type);
    if (!csv) return toast("Nada para exportar");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `herafit-${type}-${Store.dateKey(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("CSV exportado");
  }

  /* ---------- Mount ---------- */
  function mount() {
    document.querySelectorAll("[data-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        tab = b.getAttribute("data-tab");
        renderRoute();
      })
    );

    document.getElementById("addWeightBtn").addEventListener("click", openWeight);
    document.getElementById("openCsv").addEventListener("click", openCSV);

    const w2 = document.querySelector("[data-open-weight]");
    if (w2) w2.addEventListener("click", openWeight);

    ["addMeasureBtn", "addMeasureBtn2"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", openMeasure);
    });

    const fileInput = document.getElementById("photoFile");
    const addPhoto = document.getElementById("addPhotoBtn");
    if (addPhoto && fileInput) {
      addPhoto.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => {
        handlePhoto(fileInput.files && fileInput.files[0]);
        fileInput.value = "";
      });
    }

    document.querySelectorAll("[data-delphoto]").forEach((b) =>
      b.addEventListener("click", () => {
        confirmModal({
          title: "Excluir foto?",
          text: "A foto será removida do seu progresso.",
          confirm: "Excluir",
          danger: true,
          onConfirm: () => {
            Store.removePhoto(b.getAttribute("data-delphoto"));
            renderRoute();
            toast("Foto excluída");
          },
        });
      })
    );

    drawAll();
    const onResize = () => drawAll();
    window.addEventListener("resize", onResize);
    addCleanup(() => window.removeEventListener("resize", onResize));
  }

  return { render, mount };
})();
