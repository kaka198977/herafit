/* ============================================================
   Tela: Dietas (refeições, macros e hidratação) — HeraFit
   ============================================================ */

Views.dietas = (function () {
  let viewDate = Store.dateKey(new Date());
  let selectedCat = "Todos";
  let pickerTab = "search";
  let pickerSort = "usage";
  let currentMeal = "cafe";

  const CAT_META = {
    "Proteínas": { color: "#ff7a8a", short: "PRO" },
    "Carboidratos": { color: "#f5b544", short: "CAR" },
    "Frutas": { color: "#34d399", short: "FRU" },
    "Vegetais": { color: "#a3e635", short: "VEG" },
    "Laticínios": { color: "#7dd3fc", short: "LAT" },
    "Gorduras": { color: "#fbbf24", short: "GOR" },
    "Suplementos": { color: "#a78bfa", short: "SUP" },
    "Bebidas": { color: "#38bdf8", short: "BEB" },
    "Prontos": { color: "#fb923c", short: "PRT" },
    "Meus alimentos": { color: "#c9f538", short: "MEU" },
  };

  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  function catMeta(cat) {
    return CAT_META[cat] || { color: "#8095ab", short: "ALI" };
  }

  function mealForNow() {
    const h = new Date().getHours();
    if (h < 10) return "cafe";
    if (h < 15) return "almoco";
    if (h < 18) return "lanche";
    return "janta";
  }

  function render() {
    const goals = Store.goals();
    const totals = Store.dayTotals(viewDate);
    const d = Store.day(viewDate);
    const today = Store.dateKey(new Date());
    const isToday = viewDate === today;
    const remaining = goals.kcal - totals.kcal;
    const over = remaining < 0;
    const cupsTotal = Math.max(6, Math.ceil(goals.water / 250));
    const cupsFilled = Math.min(cupsTotal, Math.floor(d.water / 250));
    const burned = Store.burnedOn(viewDate);
    const items = MEALS.reduce((n, m) => n + Store.day(viewDate).meals[m.id].length, 0);

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">Nutrição</p>
          <h1>Dietas</h1>
          <p class="lede">Acompanhe calorias, macros e hidratação do dia.</p>
        </div>
        <div class="actions">
          <button class="btn btn-ghost btn-sm" data-copyday title="Copiar refeições do dia anterior">${icon("download")} Copiar ontem</button>
          <button class="btn btn-ghost btn-sm" data-clearday title="Limpar o dia">${icon("trash")} Limpar</button>
          <div style="display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:12px;padding:4px">
            <button class="btn-icon" style="border:0;background:transparent;width:32px;height:32px" data-daynav="-1" aria-label="Dia anterior">${icon("left")}</button>
            <span class="strong small" style="min-width:96px;text-align:center">${isToday ? "Hoje" : dateLabel(viewDate)}</span>
            <button class="btn-icon" style="border:0;background:transparent;width:32px;height:32px" data-daynav="1" aria-label="Próximo dia">${icon("right")}</button>
          </div>
          ${isToday ? "" : `<button class="btn btn-ghost btn-sm" id="goToday">Hoje</button>`}
        </div>
      </div>

      <section class="nutri-hero" aria-labelledby="nutriHeroTitle">
        <img class="nutri-hero-bg" src="assets/brand/nutricao-hero.jpg" alt="" decoding="async">
        <div class="nutri-hero-in">
          <span class="nutri-brand">
            <img src="assets/brand/herafit-mark.svg" alt="" width="26" height="26">
            <span>HeraFit <b>·</b> Nutrição</span>
          </span>
          <h2 id="nutriHeroTitle">Comida de verdade,<br>meta no lugar.</h2>
          <p>Registre refeições em segundos e veja exatamente o que falta no seu dia.</p>
          <button type="button" class="btn btn-primary nutri-hero-cta" data-addmeal="${mealForNow()}">
            ${icon("plus")} Adicionar alimento
          </button>
        </div>
      </section>

      <div class="grid grid-3">
        <div class="card" style="grid-column:span 2">
          <div style="display:flex;align-items:center;gap:22px;flex-wrap:wrap">
            ${ring({
              size: 132,
              stroke: 11,
              value: totals.kcal,
              max: goals.kcal,
              color: over ? "var(--danger)" : "var(--accent)",
              label: over ? fmt(Math.abs(remaining)) : fmt(remaining),
              unit: over ? "kcal acima" : "kcal restantes",
            })}
            <div style="flex:1;min-width:190px">
              ${macroBar("Proteína", "var(--protein)", totals.p, goals.p)}
              ${macroBar("Carboidrato", "var(--carb)", totals.c, goals.c)}
              ${macroBar("Gordura", "var(--fat)", totals.f, goals.f)}
            </div>
          </div>
          <div class="divider"></div>
          <div class="small muted">Consumido: <b style="color:var(--text)">${fmt(totals.kcal)} kcal</b> · Meta: ${fmt(goals.kcal)} kcal · ${Math.round((totals.kcal / (goals.kcal || 1)) * 100)}%${
            burned ? ` · <span style="color:var(--ok)">${fmt(burned)} kcal gastas em esporte</span>` : ""
          }</div>
        </div>

        <div class="card">
          <div class="card-title">
            <h2>${icon("water")} Água</h2>
            <span class="pill water">${fmt1(d.water / 1000)} / ${fmt1(goals.water / 1000)} L</span>
          </div>
          <div class="water-cups">
            ${Array.from({ length: cupsTotal })
              .map((_, i) => `<button class="cup ${i < cupsFilled ? "full" : ""}" data-cup="${i}" aria-label="Copo ${i + 1} de 250 ml"></button>`)
              .join("")}
          </div>
          <div class="ps-note">Cada copo = 250 ml. Toque para ajustar.</div>
          <div class="row-actions" style="margin-top:12px">
            <button class="btn btn-sm btn-ghost" data-water="-250">− 250 ml</button>
            <button class="btn btn-sm btn-soft" data-water="250">+ 250 ml</button>
          </div>
        </div>
      </div>

      <div class="section-head">
        <h2>Refeições</h2>
        <span class="small muted">${items} ${items === 1 ? "item registrado" : "itens registrados"}</span>
      </div>

      <div class="grid grid-2">
        ${MEALS.map((m) => mealCard(m, d)).join("")}
      </div>
    `;
  }

  function mealCard(meal, d) {
    const entries = d.meals[meal.id] || [];
    const t = Store.mealTotals(entries);
    const macroLine = entries.length ? ` · ${entries.length} ${entries.length === 1 ? "item" : "itens"}` : "";
    return `<div class="card meal-card">
      <div class="meal-head">
        <img class="meal-thumb" src="${meal.img}" alt="" loading="lazy" decoding="async">
        <div class="meal-meta">
          <h3>${meal.name}</h3>
          <small><b>${fmt(t.kcal)} kcal</b>${macroLine}</small>
        </div>
        <button type="button" class="meal-add" data-addmeal="${meal.id}">
          ${icon("plus")}<span>Adicionar</span>
        </button>
      </div>
      ${
        entries.length
          ? `<div class="meal-items">${entries
              .map((e) => {
                const photo = foodPhoto(e.foodId || e.id);
                return `<div class="food-row">
                  ${photo ? `<span class="food-thumb sm"><img src="${photo}" alt="" loading="lazy" width="360" height="360"></span>` : ""}
                  <div class="food-name">${esc(e.name)}<small>${e.grams} g · P ${fmt1(e.p)}g · C ${fmt1(e.c)}g · G ${fmt1(e.f)}g</small></div>
                  <div class="food-kcal">${fmt(e.kcal)} kcal</div>
                  <button class="icon-btn-plain" data-delfood="${meal.id}|${e.id}" title="Remover" aria-label="Remover ${esc(e.name)}">${icon("trash")}</button>
                </div>`;
              })
              .join("")}</div>
            <button type="button" class="meal-add-row" data-addmeal="${meal.id}">
              ${icon("plus")} Adicionar alimento
            </button>`
          : `<button type="button" class="meal-empty" data-addmeal="${meal.id}">
              <span class="meal-empty-icon">${icon("utensils")}</span>
              <span class="meal-empty-text">
                <b>Nada registrado ainda</b>
                <span>${meal.id === "almoco" ? "Que tal um almoço equilibrado?" : "Adicione o primeiro item desta refeição."}</span>
              </span>
              <span class="meal-empty-cta">${icon("plus")} Adicionar</span>
            </button>`
      }
    </div>`;
  }

  /* ---------- Seletor de alimentos ---------- */
  function foodRow(food, showFav) {
    const meta = catMeta(food.cat);
    const fav = Store.isFavorite(food.id);
    const photo = foodPhoto(food);
    const badge = photo
      ? `<span class="food-thumb" style="--cat:${meta.color}"><img src="${photo}" alt="" loading="lazy" width="360" height="360"></span>`
      : `<span class="food-cat" style="background:${meta.color}22;color:${meta.color}">${meta.short}</span>`;
    return `<div class="food-item" data-food="${food.id}">
      ${badge}
      <span class="food-info">
        <span class="food-name-line">${esc(food.name)}${food.custom ? `<span class="tag">meu</span>` : ""}</span>
        <span class="food-macros">${food.kcal} kcal · P ${fmt1(food.p)} · C ${fmt1(food.c)} · G ${fmt1(food.f)} <span class="muted">/100g</span></span>
      </span>
      ${
        showFav
          ? `<button type="button" class="fav-btn ${fav ? "active" : ""}" data-fav="${food.id}" title="${fav ? "Remover dos favoritos" : "Favoritar"}">${icon("star")}</button>`
          : ""
      }
      <span class="food-plus">${icon("plus")}</span>
    </div>`;
  }

  function pickerBase() {
    if (pickerTab === "recent") return Store.recentFoods(40);
    if (pickerTab === "fav") return Store.state.favoriteFoods.map((id) => Store.findFood(id)).filter(Boolean);
    return FOODS.concat(Store.state.customFoods);
  }

  function pickerList(query) {
    const q = norm(query);
    let list = pickerBase().filter(
      (f) =>
        (selectedCat === "Todos" || f.cat === selectedCat) &&
        (!q || norm(f.name).includes(q) || norm(f.cat).includes(q))
    );
    const usage = Store.foodUsage();
    if (pickerSort === "calories") list = list.sort((a, b) => a.kcal - b.kcal);
    else if (pickerSort === "protein") list = list.sort((a, b) => b.p - a.p);
    else if (pickerSort === "name") list = list.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    else list = list.sort((a, b) => (usage[b.id] || 0) - (usage[a.id] || 0) || a.name.localeCompare(b.name, "pt-BR"));
    return list;
  }

  function openPicker(mealId) {
    const cats = ["Todos", "Proteínas", "Carboidratos", "Frutas", "Vegetais", "Laticínios", "Gorduras", "Bebidas", "Prontos", "Suplementos", "Meus alimentos"];
    const meal = MEALS.find((m) => m.id === mealId);
    selectedCat = "Todos";
    pickerTab = "search";
    pickerSort = "usage";

    openModal(
      `<div class="picker-hero">
        <img class="picker-hero-bg" src="${meal ? meal.img : "assets/brand/nutricao-hero.jpg"}" alt="" decoding="async">
        <div class="picker-hero-in">
          <span class="picker-brand">
            <img src="assets/brand/herafit-mark.svg" alt="" width="20" height="20">
            <span>HeraFit <b>·</b> Nutrição</span>
          </span>
          <h2>Adicionar alimento</h2>
          <p>${meal ? meal.name : ""} · ${isTodayLabel()}</p>
        </div>
        <button class="btn-icon picker-close" data-close aria-label="Fechar">${icon("x")}</button>
      </div>

      <div class="seg" id="foodTabs">
        <button type="button" class="seg-btn active" data-tab="search">Buscar</button>
        <button type="button" class="seg-btn" data-tab="recent">Recentes</button>
        <button type="button" class="seg-btn" data-tab="fav">Favoritos</button>
      </div>

      <div id="pickerSearch" style="margin-top:12px">
        <div class="picker-tools">
          <div class="search">${icon("search")}<input id="foodSearch" placeholder="Buscar alimento..." autocomplete="off" aria-label="Buscar alimento"></div>
          <select id="foodSort" class="picker-sort" aria-label="Ordenar por">
            <option value="usage">Mais usados</option>
            <option value="calories">Menos calorias</option>
            <option value="protein">Mais proteína</option>
            <option value="name">A–Z</option>
          </select>
        </div>
        <div class="chips" id="foodCats" style="margin-top:12px">
          ${cats.map((c) => `<button type="button" class="chip ${c === "Todos" ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
        </div>
      </div>

      <div class="picker-meta" id="pickerMeta" style="margin-top:12px"></div>
      <div id="foodResults" style="max-height:42vh;overflow:auto"></div>

      <div class="picker-foot">
        <button type="button" class="btn btn-ghost btn-sm" id="customFood">${icon("plus")} Novo alimento</button>
        <button type="button" class="btn btn-ghost btn-sm" id="copyYesterday">${icon("download")} Copiar de ontem</button>
      </div>`,
      (root) => {
        const search = root.querySelector("#foodSearch");
        const searchBlock = root.querySelector("#pickerSearch");
        const catsBox = root.querySelector("#foodCats");
        const metaEl = root.querySelector("#pickerMeta");
        const results = root.querySelector("#foodResults");

        const paint = () => {
          const list = pickerList(search.value);
          metaEl.textContent =
            pickerTab === "fav"
              ? `${list.length} ${list.length === 1 ? "favorito" : "favoritos"}`
              : pickerTab === "recent"
              ? `${list.length} alimentos usados nos últimos 30 dias`
              : `${list.length} alimentos · valores por 100 g`;
          results.innerHTML = list.length
            ? list.map((f) => foodRow(f, true)).join("")
            : `<div class="empty" style="padding:24px 12px">${icon(pickerTab === "fav" ? "star" : "search")}<b>${
                pickerTab === "fav" ? "Nenhum favorito ainda" : "Nada encontrado"
              }</b><p>${pickerTab === "fav" ? "Toque na estrela de um alimento para salvar aqui." : "Tente outro termo ou categoria."}</p></div>`;
          results.querySelectorAll(".food-item").forEach((item) => {
            const food = Store.findFood(item.getAttribute("data-food"));
            item.addEventListener("click", () => openQuantity(mealId, food));
            const favBtn = item.querySelector("[data-fav]");
            if (favBtn)
              favBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                Store.toggleFavorite(favBtn.getAttribute("data-fav"));
                paint();
              });
          });
        };

        root.querySelectorAll("[data-tab]").forEach((b) =>
          b.addEventListener("click", () => {
            pickerTab = b.getAttribute("data-tab");
            root.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("active", x === b));
            searchBlock.style.display = pickerTab === "search" ? "" : "none";
            paint();
          })
        );

        search.addEventListener("input", paint);
        root.querySelector("#foodSort").addEventListener("change", (e) => {
          pickerSort = e.target.value;
          paint();
        });
        catsBox.querySelectorAll("[data-cat]").forEach((c) =>
          c.addEventListener("click", () => {
            selectedCat = c.getAttribute("data-cat");
            catsBox.querySelectorAll("[data-cat]").forEach((x) => x.classList.toggle("active", x === c));
            paint();
          })
        );

        root.querySelector("#customFood").addEventListener("click", () => openCustomFood(mealId));
        root.querySelector("#copyYesterday").addEventListener("click", () => {
          const prev = Store.addDays(viewDate, -1);
          copyDayWithConfirm(prev, viewDate, () => {
            closeModal();
            renderRoute();
          });
        });

        paint();
      }
    );
  }

  function openQuantity(mealId, food) {
    if (!food) return;
    currentMeal = mealId;
    const goals = Store.goals();
    const totals = Store.dayTotals(viewDate);
    const start = food.serving || 100;
    const maxGrams = Math.max(600, Math.ceil(((food.serving || 100) * 4) / 50) * 50);

    openModal(
      `<div class="sheet-head">
        <div class="sheet-head-food">
          ${foodPhoto(food) ? `<span class="food-thumb lg"><img src="${foodPhoto(food)}" alt="" width="360" height="360"></span>` : ""}
          <div>
            <h2>${esc(food.name)}</h2>
            <p>${esc(food.cat)} · valores por 100 g</p>
          </div>
        </div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>

      <div class="qty-head">
        <label class="qty-value"><input type="number" id="qGrams" min="1" max="2000" step="5" value="${start}"><span>g</span></label>
        <button type="button" class="fav-btn ${Store.isFavorite(food.id) ? "active" : ""}" id="qFav" title="Favoritar">${icon("star")}</button>
      </div>

      <input type="range" class="range" id="qRange" min="5" max="${maxGrams}" step="5" value="${Math.min(start, maxGrams)}">

      <div class="chips" style="margin-top:12px" id="qQuick">
        ${[30, 50, 100, 150, 200].map((g) => `<button type="button" class="chip" data-g="${g}">${g} g</button>`).join("")}
        <button type="button" class="chip" data-g="${food.serving || 100}">porção (${food.serving || 100} g)</button>
      </div>

      <div class="field" style="margin-top:16px"><span>Refeição</span>
        <div class="chips" id="qMeals">
          ${MEALS.map((m) => `<button type="button" class="chip ${m.id === mealId ? "active" : ""}" data-meal="${m.id}">${m.name}</button>`).join("")}
        </div>
      </div>

      <div class="macro-cells" style="margin-top:16px">
        <div><span>Kcal</span><b id="qKcal">0</b></div>
        <div><span>Prot.</span><b id="qP">0</b></div>
        <div><span>Carb.</span><b id="qC">0</b></div>
        <div><span>Gord.</span><b id="qF">0</b></div>
      </div>

      <div class="qty-impact" id="qImpact"></div>

      <div class="ps-note" id="qPer">${food.kcal} kcal · P ${fmt1(food.p)} · C ${fmt1(food.c)} · G ${fmt1(food.f)} por 100 g</div>

      <div class="form-actions">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn" id="qAdd">${icon("check")} Adicionar</button>
      </div>`,
      (root) => {
        const grams = root.querySelector("#qGrams");
        const range = root.querySelector("#qRange");
        const impact = root.querySelector("#qImpact");

        const paint = () => {
          const g = Math.max(1, Number(grams.value) || 0);
          const f = g / 100;
          const kcal = Math.round(food.kcal * f);
          root.querySelector("#qKcal").textContent = fmt(kcal);
          root.querySelector("#qP").textContent = fmt1(food.p * f) + "g";
          root.querySelector("#qC").textContent = fmt1(food.c * f) + "g";
          root.querySelector("#qF").textContent = fmt1(food.f * f) + "g";
          range.value = Math.min(Number(range.max), g);

          const after = goals.kcal - totals.kcal - kcal;
          if (after < 0) {
            impact.className = "qty-impact warn";
            impact.innerHTML = `${icon("info")} Passa <b>${fmt(Math.abs(after))} kcal</b> da sua meta diária`;
          } else {
            impact.className = "qty-impact ok";
            impact.innerHTML = `${icon("check")} Restarão <b>${fmt(after)} kcal</b> na sua meta hoje`;
          }
        };

        grams.addEventListener("input", paint);
        range.addEventListener("input", () => {
          grams.value = range.value;
          paint();
        });
        root.querySelectorAll("#qQuick [data-g]").forEach((b) =>
          b.addEventListener("click", () => {
            grams.value = b.getAttribute("data-g");
            paint();
          })
        );
        root.querySelectorAll("#qMeals [data-meal]").forEach((b) =>
          b.addEventListener("click", () => {
            currentMeal = b.getAttribute("data-meal");
            root.querySelectorAll("#qMeals [data-meal]").forEach((x) => x.classList.toggle("active", x === b));
          })
        );
        root.querySelector("#qFav").addEventListener("click", (ev) => {
          ev.currentTarget.classList.toggle("active", Store.toggleFavorite(food.id));
        });

        paint();

        root.querySelector("#qAdd").addEventListener("click", () => {
          const g = Math.max(1, Number(grams.value) || 100);
          Store.addFood(viewDate, currentMeal, food, g);
          closeModal();
          renderRoute();
          toast("Alimento adicionado");
        });
      }
    );
  }

  function openCustomFood(mealId) {
    openModal(
      `<div class="sheet-head">
        <div><h2>Novo alimento</h2><p>Cadastre uma vez e reutilize depois.</p></div>
        <button class="btn-icon" data-close>${icon("x")}</button>
      </div>
      <label class="field"><span>Nome</span><input id="cfName" maxlength="48" placeholder="Ex.: Tapioca com ovo"></label>
      <div class="input-row" style="margin-top:12px">
        <label class="field"><span>Categoria</span>
          <select id="cfCat">
            ${["Meus alimentos", "Proteínas", "Carboidratos", "Frutas", "Vegetais", "Laticínios", "Gorduras", "Bebidas", "Prontos", "Suplementos"]
              .map((c) => `<option>${c}</option>`)
              .join("")}
          </select>
        </label>
        <label class="field"><span>Porção (g)</span><input type="number" id="cfServing" min="1" step="5" value="100"></label>
      </div>
      <div class="input-row three" style="margin-top:12px">
        <label class="field"><span>Kcal /100g</span><input type="number" id="cfKcal" min="0" step="1" value="0"></label>
        <label class="field"><span>Prot. (g)</span><input type="number" id="cfP" min="0" step="0.1" value="0"></label>
        <label class="field"><span>Carb. (g)</span><input type="number" id="cfC" min="0" step="0.1" value="0"></label>
      </div>
      <label class="field" style="margin-top:12px"><span>Gord. (g)</span><input type="number" id="cfF" min="0" step="0.1" value="0"></label>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" data-close>Cancelar</button>
        <button type="button" class="btn" id="cfSave">${icon("check")} Salvar e usar</button>
      </div>`,
      (root) => {
        root.querySelector("#cfSave").addEventListener("click", () => {
          const name = root.querySelector("#cfName").value.trim();
          if (!name) return toast("Dê um nome ao alimento");
          const food = Store.addCustomFood({
            name,
            cat: root.querySelector("#cfCat").value,
            serving: root.querySelector("#cfServing").value,
            kcal: root.querySelector("#cfKcal").value,
            p: root.querySelector("#cfP").value,
            c: root.querySelector("#cfC").value,
            f: root.querySelector("#cfF").value,
          });
          toast("Alimento criado");
          openQuantity(mealId, food);
        });
      }
    );
  }

  function countMeals(key) {
    const d = Store.state.days[key];
    if (!d) return 0;
    return MEALS.reduce((n, m) => n + ((d.meals && d.meals[m.id]) || []).length, 0);
  }

  function copyDayWithConfirm(fromKey, toKey, after) {
    const n = countMeals(fromKey);
    if (!n) {
      toast("Nada registrado em " + dateLabel(fromKey));
      return;
    }
    confirmModal({
      title: "Copiar refeições?",
      text: `${n} ${n === 1 ? "item" : "itens"} de ${dateLabel(fromKey)} serão adicionados em ${dateLabel(toKey)}.`,
      confirm: "Copiar",
      onConfirm: () => {
        const copied = Store.copyDay(fromKey, toKey);
        renderRoute();
        toast(`${copied} ${copied === 1 ? "item copiado" : "itens copiados"}`);
        if (after) after();
      },
    });
  }

  function isTodayLabel() {
    return viewDate === Store.dateKey(new Date()) ? "Hoje" : dateLabel(viewDate);
  }

  function mount() {
    document.querySelectorAll("[data-daynav]").forEach((b) =>
      b.addEventListener("click", () => {
        viewDate = Store.addDays(viewDate, Number(b.getAttribute("data-daynav")));
        renderRoute();
      })
    );
    const gt = document.getElementById("goToday");
    if (gt)
      gt.addEventListener("click", () => {
        viewDate = Store.dateKey(new Date());
        renderRoute();
      });

    document.querySelectorAll("[data-addmeal]").forEach((b) =>
      b.addEventListener("click", () => openPicker(b.getAttribute("data-addmeal")))
    );

    document.querySelectorAll("[data-delfood]").forEach((b) =>
      b.addEventListener("click", () => {
        const [mealId, entryId] = b.getAttribute("data-delfood").split("|");
        Store.removeFood(viewDate, mealId, entryId);
        renderRoute();
        toast("Item removido");
      })
    );

    document.querySelectorAll("[data-water]").forEach((b) =>
      b.addEventListener("click", () => {
        Store.addWater(viewDate, Number(b.getAttribute("data-water")));
        renderRoute();
      })
    );

    document.querySelectorAll("[data-cup]").forEach((c) =>
      c.addEventListener("click", () => {
        const idx = Number(c.getAttribute("data-cup"));
        const d = Store.day(viewDate);
        const filled = Math.floor(d.water / 250);
        const target = idx < filled ? idx * 250 : (idx + 1) * 250;
        Store.setWater(viewDate, target);
        renderRoute();
      })
    );

    const copyBtn = document.querySelector("[data-copyday]");
    if (copyBtn)
      copyBtn.addEventListener("click", () => copyDayWithConfirm(Store.addDays(viewDate, -1), viewDate));

    const clearBtn = document.querySelector("[data-clearday]");
    if (clearBtn)
      clearBtn.addEventListener("click", () => {
        confirmModal({
          title: "Limpar o dia?",
          text: "Todas as refeições e o registro de água deste dia serão apagados.",
          confirm: "Limpar dia",
          danger: true,
          onConfirm: () => {
            Store.clearDay(viewDate);
            renderRoute();
            toast("Dia limpo");
          },
        });
      });
  }

  return { render, mount };
})();
