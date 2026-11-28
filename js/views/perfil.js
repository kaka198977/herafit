/* ============================================================
   Tela: Perfil e configurações
   ============================================================ */

Views.perfil = (function () {
  const ACTIVITIES = [
    { v: 1.2, label: "Sedentário (pouco ou nenhum exercício)" },
    { v: 1.375, label: "Leve (1–3 treinos por semana)" },
    { v: 1.55, label: "Moderado (3–5 treinos por semana)" },
    { v: 1.725, label: "Intenso (6–7 treinos por semana)" },
    { v: 1.9, label: "Atleta (treino 2x por dia)" },
  ];

  function initials(name) {
    return String(name || "A")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("") || "A";
  }

  function render() {
    const p = Store.state.profile;
    const g = Store.goals();
    const auto = p.autoGoals !== false;
    const photoCount = Store.state.photos.length;
    const workoutCount = Store.state.history.length;

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Conta</p>
          <h1>Perfil</h1>
          <p class="lede">Seus dados definem as metas de calorias e macros.</p>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;display:flex;align-items:center;gap:18px;flex-wrap:wrap">
        <span class="avatar" style="width:64px;height:64px;font-size:22px">${esc(initials(p.name))}</span>
        <div style="flex:1;min-width:180px">
          <h2 style="font-size:21px">${esc(p.name || "Atleta")}</h2>
          <p class="small muted" style="margin-top:3px">${p.age} anos · ${fmt1(p.heightCm)} cm · ${fmt1(Store.currentWeight())} kg</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span class="badge-goal">${icon("target")} ${goalLabel(p.goal)}</span>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-title"><h2>${icon("user")} Dados pessoais</h2></div>
          <form id="profileForm">
            <label class="field"><span>Nome</span><input id="pName" value="${esc(p.name)}" maxlength="40" autocomplete="name"></label>
            <div class="input-row" style="margin-top:12px;grid-template-columns:1.45fr 1fr">
              <div class="field"><span>Sexo</span>
                <div class="seg-pills" data-pick="pSex" role="radiogroup" aria-label="Sexo">
                  <button type="button" class="seg-pill ${p.sex === "m" ? "active" : ""}" data-val="m" role="radio" aria-checked="${p.sex === "m"}">Masculino</button>
                  <button type="button" class="seg-pill ${p.sex === "f" ? "active" : ""}" data-val="f" role="radio" aria-checked="${p.sex === "f"}">Feminino</button>
                </div>
                <input type="hidden" id="pSex" value="${p.sex}">
              </div>
              <label class="field"><span>Idade</span><input type="number" id="pAge" min="12" max="100" value="${p.age}"></label>
            </div>
            <div class="input-row" style="margin-top:12px">
              <label class="field"><span>Altura (cm)</span><input type="number" id="pHeight" min="120" max="230" step="0.5" value="${p.heightCm}"></label>
              <label class="field"><span>Peso (kg)</span><input type="number" id="pWeight" min="20" max="350" step="0.1" value="${Number(Store.currentWeight())}"></label>
            </div>

            <div class="field" style="margin-top:12px"><span>Objetivo</span>
              <div class="seg-pills" data-pick="pGoal" role="radiogroup" aria-label="Objetivo">
                <button type="button" class="seg-pill ${p.goal === "cut" ? "active" : ""}" data-val="cut" role="radio" aria-checked="${p.goal === "cut"}">Emagrecer</button>
                <button type="button" class="seg-pill ${p.goal === "maintain" ? "active" : ""}" data-val="maintain" role="radio" aria-checked="${p.goal === "maintain"}">Manter</button>
                <button type="button" class="seg-pill ${p.goal === "bulk" ? "active" : ""}" data-val="bulk" role="radio" aria-checked="${p.goal === "bulk"}">Ganhar massa</button>
              </div>
              <input type="hidden" id="pGoal" value="${p.goal}">
            </div>

            <div class="field" style="margin-top:16px"><span>Nível de atividade</span>
              <div class="opt-grid" data-pick="pActivity" role="radiogroup" aria-label="Nível de atividade">
                ${[
                  ["1.2", "user", "Sedentário", "Pouco ou nenhum exercício"],
                  ["1.375", "home", "Leve", "1–3 treinos por semana"],
                  ["1.55", "dumbbell", "Moderado", "3–5 treinos por semana"],
                  ["1.725", "flame", "Intenso", "6–7 treinos por semana"],
                  ["1.9", "trophy", "Atleta", "Treino 2x por dia"],
                ]
                  .map(([v, ic, title, desc]) => {
                    const on = Number(p.activity) === Number(v);
                    return `<button type="button" class="opt-card ${on ? "active" : ""}" data-val="${v}" role="radio" aria-checked="${on}">
                      <span class="opt-ico">${icon(ic)}</span>
                      <span class="opt-body"><b>${title}</b><small>${desc}</small></span>
                      <span class="opt-check">${icon("check")}</span>
                    </button>`;
                  })
                  .join("")}
              </div>
              <input type="hidden" id="pActivity" value="${p.activity}">
            </div>

            <div class="field" style="margin-top:16px"><span>Treinos por semana</span>
              <div class="seg-pills" data-pick="pDays" role="radiogroup" aria-label="Treinos por semana">
                ${[1, 2, 3, 4, 5, 6]
                  .map((d) => {
                    const on = Number(p.daysPerWeek || 3) === d;
                    return `<button type="button" class="seg-pill ${on ? "active" : ""}" data-val="${d}" role="radio" aria-checked="${on}">${d}x</button>`;
                  })
                  .join("")}
              </div>
              <input type="hidden" id="pDays" value="${p.daysPerWeek || 3}">
            </div>

            <div class="input-row" style="margin-top:16px">
              <div class="field"><span>Nível</span>
                <div class="seg-pills" data-pick="pLevel" role="radiogroup" aria-label="Nível">
                  <button type="button" class="seg-pill ${p.level === "iniciante" ? "active" : ""}" data-val="iniciante" role="radio" aria-checked="${p.level === "iniciante"}">Iniciante</button>
                  <button type="button" class="seg-pill ${p.level === "intermediario" ? "active" : ""}" data-val="intermediario" role="radio" aria-checked="${p.level === "intermediario"}">Inter.</button>
                  <button type="button" class="seg-pill ${p.level === "avancado" ? "active" : ""}" data-val="avancado" role="radio" aria-checked="${p.level === "avancado"}">Avançado</button>
                </div>
                <input type="hidden" id="pLevel" value="${p.level}">
              </div>
              <div class="field"><span>Equipamento</span>
                <div class="seg-pills" data-pick="pEquip" role="radiogroup" aria-label="Equipamento">
                  <button type="button" class="seg-pill ${p.equipment === "academia" ? "active" : ""}" data-val="academia" role="radio" aria-checked="${p.equipment === "academia"}">Academia</button>
                  <button type="button" class="seg-pill ${p.equipment === "casa" ? "active" : ""}" data-val="casa" role="radio" aria-checked="${p.equipment === "casa"}">Casa</button>
                  <button type="button" class="seg-pill ${p.equipment === "livre" ? "active" : ""}" data-val="livre" role="radio" aria-checked="${p.equipment === "livre"}">Livre</button>
                </div>
                <input type="hidden" id="pEquip" value="${p.equipment}">
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn">${icon("check")} Salvar dados</button>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-title">
            <h2>${icon("target")} Suas metas</h2>
            <span class="pill neutral">IMC ${fmt1(Store.bmi())}</span>
          </div>

          <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;margin-bottom:14px">
            <div class="card tight" style="background:#0c141d"><div class="tiny muted">TMB</div><div class="strong" style="font-size:17px">${fmt(g.bmr)}</div><div class="tiny muted">kcal</div></div>
            <div class="card tight" style="background:#0c141d"><div class="tiny muted">Gasto</div><div class="strong" style="font-size:17px">${fmt(g.tdee)}</div><div class="tiny muted">kcal</div></div>
            <div class="card tight" style="background:rgba(201,245,56,.08)"><div class="tiny muted">Meta</div><div class="strong" style="font-size:17px;color:var(--accent)">${fmt(g.kcal)}</div><div class="tiny muted">kcal</div></div>
          </div>

          <div class="macro"><div class="macro-head"><span class="m-name"><i style="background:var(--protein)"></i>Proteína</span><span class="m-val"><b>${fmt(g.p)} g</b></span></div><div class="bar"><i style="width:100%;background:var(--protein)"></i></div></div>
          <div class="macro"><div class="macro-head"><span class="m-name"><i style="background:var(--carb)"></i>Carboidrato</span><span class="m-val"><b>${fmt(g.c)} g</b></span></div><div class="bar"><i style="width:100%;background:var(--carb)"></i></div></div>
          <div class="macro"><div class="macro-head"><span class="m-name"><i style="background:var(--fat)"></i>Gordura</span><span class="m-val"><b>${fmt(g.f)} g</b></span></div><div class="bar"><i style="width:100%;background:var(--fat)"></i></div></div>
          <div class="macro"><div class="macro-head"><span class="m-name"><i style="background:var(--water)"></i>Água</span><span class="m-val"><b>${fmt1(g.water / 1000)} L</b></span></div><div class="bar"><i style="width:100%;background:var(--water)"></i></div></div>

          <div class="divider"></div>
          <div class="switch-row">
            <div>
              <div class="strong small">Calcular metas automaticamente</div>
              <div class="tiny muted">Baseado em TMB, atividade e objetivo</div>
            </div>
            <label class="switch"><input type="checkbox" id="pAuto" ${auto ? "checked" : ""}><span></span></label>
          </div>

          ${
            auto
              ? ""
              : `<div class="divider"></div>
                <div class="input-row three">
                  <label class="field"><span>Kcal</span><input type="number" id="gKcal" min="800" max="8000" value="${g.kcal}"></label>
                  <label class="field"><span>Prot. (g)</span><input type="number" id="gP" min="0" max="500" value="${g.p}"></label>
                  <label class="field"><span>Carb. (g)</span><input type="number" id="gC" min="0" max="900" value="${g.c}"></label>
                </div>
                <label class="field" style="margin-top:12px"><span>Gord. (g)</span><input type="number" id="gF" min="0" max="300" value="${g.f}"></label>
                <div class="form-actions"><button class="btn btn-sm btn-ghost" id="saveGoals">Salvar metas</button></div>`
          }
        </div>
      </div>

      <div class="section-head"><h2>Seus dados</h2></div>
      <div class="card">
        <div class="grid grid-4" style="text-align:center;margin-bottom:16px">
          <div><div class="stat-value" style="font-size:22px">${workoutCount}</div><div class="tiny muted">treinos</div></div>
          <div><div class="stat-value" style="font-size:22px">${Store.state.weightLog.length}</div><div class="tiny muted">pesagens</div></div>
          <div><div class="stat-value" style="font-size:22px">${photoCount}</div><div class="tiny muted">fotos</div></div>
          <div><div class="stat-value" style="font-size:22px;color:var(--accent)">${fmt(Store.points())}</div><div class="tiny muted">pontos Hera</div></div>
        </div>
        <div class="divider"></div>
        <div class="row-actions" style="margin-top:14px">
          <button class="btn btn-ghost btn-sm" id="exportBtn">${icon("download")} Exportar backup</button>
          <button class="btn btn-ghost btn-sm" id="importBtn">${icon("upload")} Importar backup</button>
          <button class="btn btn-danger btn-sm" id="resetBtn" style="margin-left:auto">${icon("refresh")} Apagar tudo</button>
        </div>
        <input type="file" id="importFile" accept="application/json,.json" hidden>
        <div class="ps-note">${icon("info")} Seus dados ficam salvos apenas neste navegador (localStorage). Exporte um backup para não perder.</div>
        <div class="ps-note" style="margin-top:4px">Fotos: Pexels (licença Pexels) e Wikimedia Commons (CC BY-SA).</div>
      </div>

      <div class="section-head"><h2>Apresentação e sistema</h2></div>
      <div class="card">
        <div class="grid grid-2" style="gap:10px">
          <button class="btn btn-ghost" id="demoBtn">${icon("spark")} Gerar dados de demonstração</button>
          <button class="btn btn-ghost" id="csvBtn">${icon("download")} Exportar CSV</button>
          <a class="btn btn-ghost" href="tests.html" target="_blank" rel="noopener">${icon("check")} Testes do sistema</a>
          <button class="btn btn-ghost" id="installBtn">${icon("download")} Instalar app (PWA)</button>
          <button class="btn btn-ghost" id="redoOnboarding">${icon("refresh")} Refazer configuração inicial</button>
          <a class="btn btn-ghost" href="#/progresso">${icon("chart")} Abrir análises</a>
        </div>
        <div class="ps-note">Demonstração: cria 8 semanas de dados nos dias vazios, ideal para a banca. PWA/offline: rode <span class="kbd">serve.ps1</span> e abra <span class="kbd">http://localhost:5500</span>.</div>
      </div>
    `;
  }

  function mount() {
    const p = Store.state.profile;

    document.querySelectorAll("[data-pick]").forEach((box) => {
      const input = document.getElementById(box.getAttribute("data-pick"));
      box.querySelectorAll("[data-val]").forEach((btn) =>
        btn.addEventListener("click", () => {
          box.querySelectorAll("[data-val]").forEach((x) => {
            const on = x === btn;
            x.classList.toggle("active", on);
            x.setAttribute("aria-checked", String(on));
          });
          if (input) input.value = btn.getAttribute("data-val");
        })
      );
    });

    document.getElementById("profileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("pName").value.trim() || "Atleta";
      const age = Number(document.getElementById("pAge").value);
      const heightCm = Number(document.getElementById("pHeight").value);
      const weight = Number(document.getElementById("pWeight").value);
      if (!age || age < 12 || age > 100) return toast("Informe uma idade válida");
      if (!heightCm || heightCm < 120 || heightCm > 230) return toast("Informe uma altura válida");
      if (!weight || weight < 20 || weight > 350) return toast("Informe um peso válido");

      p.name = name;
      p.sex = document.getElementById("pSex").value;
      p.age = age;
      p.heightCm = heightCm;
      p.goal = document.getElementById("pGoal").value;
      p.activity = Number(document.getElementById("pActivity").value);
      p.daysPerWeek = Number(document.getElementById("pDays").value) || 3;
      p.level = document.getElementById("pLevel").value;
      p.equipment = document.getElementById("pEquip").value;

      if (Math.abs(Store.currentWeight() - weight) >= 0.05) Store.addWeight(weight);
      else p.weightKg = weight;

      Store.save();
      renderRoute();
      toast("Dados salvos");
    });

    const auto = document.getElementById("pAuto");
    if (auto) {
      auto.addEventListener("change", () => {
        if (auto.checked) {
          p.autoGoals = true;
        } else {
          const g = Store.autoGoals();
          p.autoGoals = false;
          p.override = { kcal: g.kcal, p: g.p, c: g.c, f: g.f };
        }
        Store.save();
        renderRoute();
      });
    }

    const saveGoals = document.getElementById("saveGoals");
    if (saveGoals) {
      saveGoals.addEventListener("click", () => {
        p.autoGoals = false;
        p.override = {
          kcal: Number(document.getElementById("gKcal").value) || 0,
          p: Number(document.getElementById("gP").value) || 0,
          c: Number(document.getElementById("gC").value) || 0,
          f: Number(document.getElementById("gF").value) || 0,
        };
        Store.save();
        renderRoute();
        toast("Metas atualizadas");
      });
    }

    document.getElementById("exportBtn").addEventListener("click", () => {
      const blob = new Blob([Store.exportJSON()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `herafit-backup-${Store.dateKey(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Backup exportado");
    });

    const importFile = document.getElementById("importFile");
    document.getElementById("importBtn").addEventListener("click", () => importFile.click());
    importFile.addEventListener("change", () => {
      const file = importFile.files && importFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !parsed.profile) throw new Error("arquivo inválido");
          confirmModal({
            title: "Importar backup?",
            text: "Isso substituirá todos os dados atuais por os do arquivo.",
            confirm: "Importar",
            onConfirm: () => {
              try {
                Store.importJSON(String(reader.result));
                renderRoute();
                toast("Backup importado");
              } catch (err) {
                toast("Não foi possível importar");
              }
            },
          });
        } catch (err) {
          toast("Arquivo inválido");
        }
      };
      reader.readAsText(file);
      importFile.value = "";
    });

    document.getElementById("resetBtn").addEventListener("click", () => {
      confirmModal({
        title: "Apagar todos os dados?",
        text: "Treinos, dietas, progresso e fotos serão removidos deste navegador. Considere exportar um backup antes.",
        confirm: "Apagar tudo",
        danger: true,
        onConfirm: () => {
          Store.reset();
          renderRoute();
          toast("Dados apagados");
          setTimeout(() => {
            if (typeof Onboarding !== "undefined") Onboarding.start();
          }, 260);
        },
      });
    });

    const demoBtn = document.getElementById("demoBtn");
    if (demoBtn)
      demoBtn.addEventListener("click", () => {
        confirmModal({
          title: "Gerar dados de demonstração?",
          text: "Adiciona 8 semanas de treinos, refeições, água, esportes e pesagens apenas nos dias vazios. Seus dados atuais são preservados.",
          confirm: "Gerar dados",
          onConfirm: () => {
            const c = Store.generateDemoData();
            renderRoute();
            toast(`${c.workouts} treinos · ${c.meals} refeições · ${c.sports} esportes adicionados`);
          },
        });
      });

    const csvBtn = document.getElementById("csvBtn");
    if (csvBtn) csvBtn.addEventListener("click", openCsvExport);

    const installBtn = document.getElementById("installBtn");
    if (installBtn)
      installBtn.addEventListener("click", async () => {
        if (window.__installPrompt) {
          window.__installPrompt.prompt();
          try {
            await window.__installPrompt.userChoice;
          } catch (e) {
            /* ignore */
          }
          window.__installPrompt = null;
          toast("Instalação solicitada");
        } else {
          toast(location.protocol === "file:" ? "Rode serve.ps1 e abra http://localhost:5500 para instalar" : "Use o menu do navegador > Instalar app");
        }
      });

    const redo = document.getElementById("redoOnboarding");
    if (redo)
      redo.addEventListener("click", () => {
        Store.state.profile.onboarded = false;
        Store.save();
        if (typeof Onboarding !== "undefined") Onboarding.start();
      });
  }

  return { render, mount };
})();
