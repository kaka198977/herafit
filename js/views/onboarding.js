/* ============================================================
   HeraFit — Onboarding guiado (primeiro acesso)
   ============================================================ */

const Onboarding = (function () {
  let step = 0;
  let data = null;
  let root = null;

  const GOALS = [
    { id: "cut", title: "Emagrecer", desc: "Déficit calórico com preservação de massa" },
    { id: "maintain", title: "Manter", desc: "Recomposição e consistência" },
    { id: "bulk", title: "Ganhar massa", desc: "Superávit controlado e mais carga" },
  ];
  const LEVELS = [
    { id: "iniciante", title: "Iniciante", desc: "Até 6 meses de treino" },
    { id: "intermediario", title: "Intermediário", desc: "6 meses a 2 anos" },
    { id: "avancado", title: "Avançado", desc: "Mais de 2 anos" },
  ];
  const EQUIPS = [
    { id: "academia", title: "Academia", desc: "Máquinas, halteres e barras" },
    { id: "casa", title: "Em casa", desc: "Halteres e peso corporal" },
    { id: "livre", title: "Peso corporal", desc: "Sem equipamentos" },
  ];

  function start() {
    if (Store.state.profile.onboarded) return;
    const p = Store.state.profile;
    data = {
      name: p.name === "Atleta" ? "" : p.name,
      sex: p.sex,
      age: p.age,
      heightCm: p.heightCm,
      weightKg: Store.currentWeight(),
      goal: p.goal,
      activity: p.activity,
      days: p.daysPerWeek || 3,
      level: p.level || "iniciante",
      equipment: p.equipment || "academia",
      generate: true,
    };
    step = 0;
    root = document.getElementById("modalRoot");
    document.body.style.overflow = "hidden";
    paint();
  }

  function close() {
    if (root) root.innerHTML = "";
    document.body.style.overflow = "";
  }

  function skip() {
    Store.state.profile.onboarded = true;
    Store.save();
    close();
    renderRoute();
    toast("Você pode configurar tudo depois no Perfil");
  }

  function preview() {
    const w = Number(data.weightKg) || 70;
    const h = Number(data.heightCm) || 170;
    const a = Number(data.age) || 30;
    const base = 10 * w + 6.25 * h - 5 * a;
    const bmr = Math.round(data.sex === "f" ? base - 161 : base + 5);
    const tdee = Math.round(bmr * (Number(data.activity) || 1.375));
    const kcal = Math.round(tdee * (data.goal === "cut" ? 0.85 : data.goal === "bulk" ? 1.1 : 1));
    const pPerKg = data.goal === "cut" ? 2 : data.goal === "bulk" ? 1.8 : 1.6;
    const protein = Math.round(w * pPerKg);
    const fat = Math.round((kcal * 0.25) / 9);
    const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    const water = Math.max(2000, Math.round((w * 35) / 250) * 250);
    return { bmr, tdee, kcal, protein, carbs, fat, water };
  }

  function stepDots() {
    return `<span class="ob-steps">${[0, 1, 2]
      .map((i) => `<span class="ob-dot ${i === step ? "active" : ""} ${i < step ? "done" : ""}"></span>`)
      .join("")}</span>`;
  }

  function body() {
    if (step === 0) {
      return `
        <p class="eyebrow">Bem-vindo</p>
        <h2 id="obTitle">Vamos montar o seu HeraFit</h2>
        <p class="ob-sub">Leva menos de 1 minuto. Você pode ajustar tudo depois.</p>
        <div class="grid" style="gap:12px;margin-top:20px">
          <label class="field"><span>Seu nome</span><input id="obName" maxlength="40" placeholder="Como quer ser chamado?" value="${esc(data.name)}" autocomplete="name"></label>
          <div class="input-row three">
            <label class="field"><span>Sexo</span>
              <select id="obSex">
                <option value="m" ${data.sex === "m" ? "selected" : ""}>Masculino</option>
                <option value="f" ${data.sex === "f" ? "selected" : ""}>Feminino</option>
              </select>
            </label>
            <label class="field"><span>Idade</span><input type="number" id="obAge" min="12" max="100" value="${data.age}"></label>
            <label class="field"><span>Altura (cm)</span><input type="number" id="obHeight" min="120" max="230" step="0.5" value="${data.heightCm}"></label>
          </div>
          <label class="field"><span>Peso atual (kg)</span><input type="number" id="obWeight" min="20" max="350" step="0.1" value="${Number(data.weightKg)}"></label>
        </div>`;
    }
    if (step === 1) {
      return `
        <p class="eyebrow">Objetivo</p>
        <h2 id="obTitle">Qual é a sua meta?</h2>
        <p class="ob-sub">Isso define calorias, macros e o formato do treino.</p>

        <div class="ob-cards" id="obGoals">
          ${GOALS.map(
            (g) => `<button type="button" class="ob-card ${data.goal === g.id ? "active" : ""}" data-goal="${g.id}">
              <b>${g.title}</b><span>${g.desc}</span></button>`
          ).join("")}
        </div>

        <div class="field" style="margin-top:16px"><span>Nível de atividade</span>
          <div class="opt-grid" id="obActivity" role="radiogroup" aria-label="Nível de atividade">
            ${[
              [1.2, "user", "Sedentário", "Pouco ou nenhum exercício"],
              [1.375, "home", "Leve", "1–3 treinos por semana"],
              [1.55, "dumbbell", "Moderado", "3–5 treinos por semana"],
              [1.725, "flame", "Intenso", "6–7 treinos por semana"],
              [1.9, "trophy", "Atleta", "Treino 2x por dia"],
            ]
              .map(([v, ic, title, desc]) => {
                const on = Number(data.activity) === v;
                return `<button type="button" class="opt-card ${on ? "active" : ""}" data-act="${v}" role="radio" aria-checked="${on}">
                  <span class="opt-ico">${icon(ic)}</span>
                  <span class="opt-body"><b>${title}</b><small>${desc}</small></span>
                  <span class="opt-check">${icon("check")}</span>
                </button>`;
              })
              .join("")}
          </div>
        </div>

        <div class="field" style="margin-top:16px"><span>Treinos por semana</span>
          <div class="seg-pills" id="obDays" role="radiogroup" aria-label="Treinos por semana">
            ${[1, 2, 3, 4, 5, 6]
              .map((d) => {
                const on = Number(data.days) === d;
                return `<button type="button" class="seg-pill ${on ? "active" : ""}" data-days="${d}" role="radio" aria-checked="${on}">${d}x</button>`;
              })
              .join("")}
          </div>
        </div>

        <div class="field" style="margin-top:16px"><span>Experiência</span>
          <div class="ob-cards three" id="obLevels">
            ${LEVELS.map(
              (l) => `<button type="button" class="ob-card sm ${data.level === l.id ? "active" : ""}" data-level="${l.id}">
                <b>${l.title}</b><span>${l.desc}</span></button>`
            ).join("")}
          </div>
        </div>

        <div class="field" style="margin-top:16px"><span>Onde você treina?</span>
          <div class="ob-cards three" id="obEquips">
            ${EQUIPS.map(
              (e) => `<button type="button" class="ob-card sm ${data.equipment === e.id ? "active" : ""}" data-equip="${e.id}">
                <b>${e.title}</b><span>${e.desc}</span></button>`
            ).join("")}
          </div>
        </div>`;
    }
    const pv = preview();
    return `
      <p class="eyebrow">Pronto</p>
      <h2 id="obTitle">Seu plano está calculado</h2>
      <p class="ob-sub">Metas diárias com base no seu perfil. Dá para ajustar depois.</p>

      <div class="macro-cells" style="margin-top:18px">
        <div><span>Kcal</span><b>${fmt(pv.kcal)}</b></div>
        <div><span>Proteína</span><b>${pv.protein}g</b></div>
        <div><span>Carbo</span><b>${pv.carbs}g</b></div>
        <div><span>Gordura</span><b>${pv.fat}g</b></div>
      </div>

      <div class="ob-summary">
        <div class="row" style="border:0;padding:0"><div class="row-main"><div class="row-title">Gasto estimado</div><div class="row-sub">TMB ${fmt(pv.bmr)} kcal · TDEE ${fmt(pv.tdee)} kcal</div></div></div>
        <div class="row" style="border:0;padding:0"><div class="row-main"><div class="row-title">Água</div><div class="row-sub">${fmt1(pv.water / 1000)} L por dia</div></div></div>
        <div class="row" style="border:0;padding:0"><div class="row-main"><div class="row-title">Treino</div><div class="row-sub">${data.days}x por semana · nível ${LEVELS.find((l) => l.id === data.level)?.title || ""}</div></div></div>
      </div>

      <div class="switch-row" style="margin-top:16px;background:rgba(201,245,56,.07);border:1px solid rgba(201,245,56,.2);border-radius:14px;padding:12px">
        <div>
          <div class="strong small">Gerar plano de treino personalizado</div>
          <div class="tiny muted">Fichas com exercícios compatíveis com seu nível e equipamento${Store.state.workouts.length > 3 ? " (somadas às suas fichas)" : ""}</div>
        </div>
        <label class="switch"><input type="checkbox" id="obGenerate" ${data.generate ? "checked" : ""}><span></span></label>
      </div>`;
  }

  function bind() {
    const next = document.getElementById("obNext");
    const back = document.getElementById("obBack");
    const skipBtn = document.getElementById("obSkip");
    if (skipBtn) skipBtn.addEventListener("click", skip);

    if (step === 0) {
      const read = () => {
        data.name = document.getElementById("obName").value.trim();
        data.sex = document.getElementById("obSex").value;
        data.age = Number(document.getElementById("obAge").value);
        data.heightCm = Number(document.getElementById("obHeight").value);
        data.weightKg = Number(document.getElementById("obWeight").value);
      };
      ["obName", "obSex", "obAge", "obHeight", "obWeight"].forEach((id) => {
        const el = document.getElementById(id);
        el.addEventListener("input", read);
        el.addEventListener("change", read);
      });
    }

    if (step === 1) {
      document.querySelectorAll("#obGoals [data-goal]").forEach((b) =>
        b.addEventListener("click", () => {
          data.goal = b.getAttribute("data-goal");
          document.querySelectorAll("#obGoals [data-goal]").forEach((x) => x.classList.toggle("active", x === b));
        })
      );
      document.querySelectorAll("#obLevels [data-level]").forEach((b) =>
        b.addEventListener("click", () => {
          data.level = b.getAttribute("data-level");
          document.querySelectorAll("#obLevels [data-level]").forEach((x) => x.classList.toggle("active", x === b));
        })
      );
      document.querySelectorAll("#obEquips [data-equip]").forEach((b) =>
        b.addEventListener("click", () => {
          data.equipment = b.getAttribute("data-equip");
          document.querySelectorAll("#obEquips [data-equip]").forEach((x) => x.classList.toggle("active", x === b));
        })
      );
      document.querySelectorAll("#obActivity [data-act]").forEach((b) =>
        b.addEventListener("click", () => {
          data.activity = Number(b.getAttribute("data-act"));
          document.querySelectorAll("#obActivity [data-act]").forEach((x) => {
            const on = x === b;
            x.classList.toggle("active", on);
            x.setAttribute("aria-checked", String(on));
          });
        })
      );
      document.querySelectorAll("#obDays [data-days]").forEach((b) =>
        b.addEventListener("click", () => {
          data.days = Number(b.getAttribute("data-days"));
          document.querySelectorAll("#obDays [data-days]").forEach((x) => {
            const on = x === b;
            x.classList.toggle("active", on);
            x.setAttribute("aria-checked", String(on));
          });
        })
      );
    }

    if (step === 2) {
      const gen = document.getElementById("obGenerate");
      if (gen) gen.addEventListener("change", () => (data.generate = gen.checked));
    }

    next.addEventListener("click", () => {
      if (step === 0) {
        if (!data.age || data.age < 12 || data.age > 100) return toast("Informe uma idade válida");
        if (!data.heightCm || data.heightCm < 120 || data.heightCm > 230) return toast("Informe uma altura válida");
        if (!data.weightKg || data.weightKg < 20 || data.weightKg > 350) return toast("Informe um peso válido");
        step = 1;
        paint();
        return;
      }
      if (step === 1) {
        step = 2;
        paint();
        return;
      }
      finish();
    });

    back.addEventListener("click", () => {
      if (step > 0) {
        step--;
        paint();
      }
    });
    back.style.visibility = step === 0 ? "hidden" : "";
  }

  function finish() {
    const p = Store.state.profile;
    p.name = data.name || "Atleta";
    p.sex = data.sex;
    p.age = Number(data.age);
    p.heightCm = Number(data.heightCm);
    p.weightKg = Number(data.weightKg);
    p.goal = data.goal;
    p.activity = Number(data.activity);
    p.daysPerWeek = Number(data.days);
    p.level = data.level;
    p.equipment = data.equipment;
    p.autoGoals = true;
    p.onboarded = true;

    if (data.generate) {
      const plan = Store.generatePlan({ days: data.days, goal: data.goal, level: data.level, equipment: data.equipment });
      const replace = Store.state.history.length === 0 && Store.state.workouts.length <= 3;
      Store.applyGeneratedPlan(plan, replace);
    }

    Store.addWeight(Number(data.weightKg));
    Store.save();
    close();
    go("dashboard");
    toast(`Tudo pronto, ${firstName()}!`);
  }

  function paint() {
    root.innerHTML = `<div class="onboarding" role="dialog" aria-modal="true" aria-labelledby="obTitle">
      <div class="ob-card">
        <div class="ob-head">
          <img class="logo logo-img" src="assets/brand/herafit-mark.svg" alt="" width="44" height="44">
          ${stepDots()}
          <button class="link-btn" id="obSkip" type="button">Pular</button>
        </div>
        <div class="ob-body">${body()}</div>
        <div class="ob-foot">
          <button class="btn btn-ghost" id="obBack" type="button">Voltar</button>
          <button class="btn" id="obNext" type="button">${step === 2 ? "Começar agora" : "Continuar"}</button>
        </div>
      </div>
    </div>`;
    bind();
    const first = root.querySelector("#obName, #obGoals button, #obNext");
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 80);
  }

  return { start };
})();
