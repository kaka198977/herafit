/* ============================================================
   HeraFit — núcleo: roteador, componentes e utilitários
   ============================================================ */

const Views = {};

/* ---------- Ícones (stroke SVG) ---------- */
const ICONS = {
  home: '<path d="M3 10.7 12 3.2l9 7.5"/><path d="M5.2 9.6V21h13.6V9.6"/><path d="M9.6 21v-6h4.8v6"/>',
  dumbbell: '<path d="M6.8 7v10M17.2 7v10M3.5 9.5v5M20.5 9.5v5M6.8 12h10.4"/>',
  apple: '<path d="M12 8.2C9.6 5.6 5.8 6.6 5.3 10c-.6 4.1 2.2 9.2 4.3 9.2.9 0 1.6-.5 2.4-.5s1.5.5 2.4.5c2.1 0 4.9-5.1 4.3-9.2-.5-3.4-4.3-4.4-6.7-1.8Z"/><path d="M12 8.2c0-2.2 1.4-4 3.4-4.7"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-3.9 4.4-6 8-6s6.6 2.1 8 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  trash: '<path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13h9l1-13"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4-4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M7 4.5 19 12 7 19.5Z"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M9.5 2.5h5"/>',
  water: '<path d="M12 3s6 6.8 6 11.1a6 6 0 0 1-12 0C6 9.8 12 3 12 3Z"/>',
  flame: '<path d="M12 3s1 3 3 5 3 3.6 3 6.4A6 6 0 0 1 6 14.4C6 10 12 3 12 3Z"/>',
  camera: '<path d="M4 8.5h3l1.8-3h6.4l1.8 3h3V20H4Z"/><circle cx="12" cy="14" r="3.4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m14 6 4 4"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  scale: '<path d="M4 20h16"/><path d="M6 20V9l6-5 6 5v11"/><path d="M12 9v5"/>',
  download: '<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4 20h16"/>',
  upload: '<path d="M12 16V5"/><path d="m7.5 9.5 4.5-4.5 4.5 4.5"/><path d="M4 20h16"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.1"/><path d="M20 5v6h-6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 8h.01"/>',
  utensils: '<path d="M6 3v7a2.5 2.5 0 0 0 5 0V3M8.5 10v11"/><path d="M17 3c-1.7 1.5-2.5 3.6-2.5 6 0 1.6.9 2.7 2.5 2.7V21"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 5H5a3 3 0 0 0 3 5M16 5h3a3 3 0 0 1-3 5M12 13v5M8.5 21h7"/>',
  pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 3c3 3 3 15 0 18M3.2 12c3-3 14.6-3 17.6 0"/>',
  users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c.9-3.4 3.3-5.2 6.5-5.2s5.6 1.8 6.5 5.2"/><path d="M16 4.9a3.4 3.4 0 0 1 0 6.2M18.2 14.7c2 .7 3.3 2.4 3.7 5.3"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8Z"/>',
  lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
};

function icon(name, cls) {
  const body = ICONS[name] || "";
  return `<svg class="${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/* ---------- Formatação ---------- */
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MONTHS_LONG = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const WEEKDAY_FULL = { dom: "Domingo", seg: "Segunda", ter: "Terça", qua: "Quarta", qui: "Quinta", sex: "Sexta", sab: "Sábado" };

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmt(n) {
  return Math.round(Number(n) || 0).toLocaleString("pt-BR");
}

function fmt1(n) {
  const v = Number(n) || 0;
  return v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function dateLabel(key) {
  const d = Store.parseKey(key);
  const wd = WEEKDAYS[(d.getDay() + 6) % 7];
  return `${wd.short}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function longDate(key) {
  const d = Store.parseKey(key);
  return `${d.getDate()} de ${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;
}

function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}min`;
  if (m > 0) return `${m} min`;
  return `${s} s`;
}

function clockTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const mmss = `${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

function firstName() {
  return String(Store.state.profile.name || "Atleta").trim().split(/\s+/)[0] || "Atleta";
}

function goalLabel(goal) {
  return { cut: "Emagrecimento", bulk: "Ganho de massa", maintain: "Manutenção" }[goal] || "Manutenção";
}

function goalShort(goal) {
  return { cut: "Cutting", bulk: "Bulking", maintain: "Manter" }[goal] || "Manter";
}

/* ---------- Componentes ---------- */
function ring(opts) {
  const o = Object.assign({ value: 0, max: 1, size: 118, stroke: 10, color: "var(--accent)", label: "0", unit: "" }, opts);
  const pct = o.max > 0 ? Math.min(1, Math.max(0, o.value / o.max)) : 0;
  const r = (o.size - o.stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - pct);
  const ctr = o.size / 2;
  return `<div class="ring-wrap" style="width:${o.size}px;height:${o.size}px">
    <svg class="ring" width="${o.size}" height="${o.size}" viewBox="0 0 ${o.size} ${o.size}">
      <circle class="ring-bg" cx="${ctr}" cy="${ctr}" r="${r}" stroke-width="${o.stroke}"/>
      <circle class="ring-fg" cx="${ctr}" cy="${ctr}" r="${r}" stroke-width="${o.stroke}" stroke="${o.color}"
        style="stroke-dasharray:${c.toFixed(2)};stroke-dashoffset:${off.toFixed(2)};transform:rotate(-90deg);transform-origin:center"/>
    </svg>
    <div class="ring-center"><b>${o.label}</b><span>${o.unit}</span></div>
  </div>`;
}

function macroBar(name, color, value, goal, unit) {
  const pct = goal > 0 ? Math.min(100, (value / goal) * 100) : 0;
  return `<div class="macro">
    <div class="macro-head">
      <span class="m-name"><i style="background:${color}"></i>${name}</span>
      <span class="m-val"><b>${fmt(value)}</b> / ${fmt(goal)} ${unit || "g"}</span>
    </div>
    <div class="bar"><i style="width:${pct.toFixed(1)}%;background:${color}"></i></div>
  </div>`;
}

function emptyState(iconName, title, text, actionHtml) {
  return `<div class="empty">${icon(iconName)}<b>${esc(title)}</b><p>${esc(text)}</p>${actionHtml || ""}</div>`;
}

function bgImage(src, overlay) {
  const ov = overlay || "linear-gradient(95deg,rgba(5,9,13,.96) 0%,rgba(5,9,13,.70) 45%,rgba(5,9,13,.18) 100%)";
  return `background-image:${ov},url('${src}')`;
}

function avatarHTML(name, color) {  const initials = String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  return `<span class="avatar-badge" style="--av:${color || "#c9f538"}">${esc(initials || "?")}</span>`;
}

/* ---------- Toast / Modal ---------- */
function toast(message) {
  const root = document.getElementById("toastRoot");
  if (!root) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity .2s, transform .2s";
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

let lastFocused = null;

function openModal(html, onMount) {
  const root = document.getElementById("modalRoot");
  lastFocused = document.activeElement;
  root.innerHTML = `<div class="modal-backdrop"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const backdrop = root.firstElementChild;
  backdrop.addEventListener("mousedown", (e) => {
    if (e.target === backdrop) closeModal();
  });
  root.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
  backdrop.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const items = Array.from(
      backdrop.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  document.body.style.overflow = "hidden";
  if (typeof onMount === "function") onMount(backdrop);
  const focusable = backdrop.querySelector("input:not([type=hidden]),select,textarea");
  if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 60);
  return backdrop;
}

function closeModal() {
  const root = document.getElementById("modalRoot");
  if (root) root.innerHTML = "";
  document.body.style.overflow = "";
  if (lastFocused && document.contains(lastFocused) && typeof lastFocused.focus === "function") {
    try {
      lastFocused.focus({ preventScroll: true });
    } catch (e) {
      /* ignore */
    }
  }
  lastFocused = null;
}

function confirmModal(opts) {
  const o = Object.assign({ title: "Confirmar", text: "", confirm: "Confirmar", cancel: "Cancelar", danger: false }, opts);
  openModal(
    `<div class="sheet-head">
      <div><h2>${esc(o.title)}</h2><p>${esc(o.text)}</p></div>
      <button class="btn-icon" data-close aria-label="Fechar">${icon("x")}</button>
    </div>
    <div class="form-actions">
      <button class="btn btn-ghost" data-close>${esc(o.cancel)}</button>
      <button class="btn ${o.danger ? "btn-danger" : ""}" id="confirmYes">${esc(o.confirm)}</button>
    </div>`,
    (root) => {
      root.querySelector("#confirmYes").addEventListener("click", () => {
        closeModal();
        if (typeof o.onConfirm === "function") o.onConfirm();
      });
    }
  );
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function openCsvExport() {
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
    <div class="ps-note">Arquivo separado por ponto e vírgula, UTF-8 com BOM.</div>`,
    (root) => {
      root.querySelectorAll("[data-csv]").forEach((b) =>
        b.addEventListener("click", () => {
          const type = b.getAttribute("data-csv");
          const csv = Store.exportCSV(type);
          if (!csv) return toast("Nada para exportar");
          downloadFile(`herafit-${type}-${Store.dateKey(new Date())}.csv`, "\ufeff" + csv, "text/csv;charset=utf-8");
          toast("CSV exportado");
        })
      );
    }
  );
}

/* ---------- Navegação ---------- */
const NAV_ITEMS = {
  dashboard: { label: "Início", icon: "home" },
  treinos: { label: "Treinos", icon: "dumbbell" },
  coach: { label: "Coach IA", icon: "spark" },
  esportes: { label: "Esportes", icon: "ball" },
  dietas: { label: "Dietas", icon: "apple" },
  agenda: { label: "Agenda", icon: "calendar" },
  progresso: { label: "Progresso", icon: "chart" },
  competicoes: { label: "Liga", icon: "trophy" },
  biblioteca: { label: "Biblioteca", icon: "book" },
  perfil: { label: "Perfil", icon: "user" },
};

const SIDE_ROUTES = ["dashboard", "treinos", "coach", "esportes", "dietas", "agenda", "progresso", "competicoes", "biblioteca", "perfil"];
const BOTTOM_ROUTES = ["dashboard", "treinos", "esportes", "dietas", "competicoes", "perfil"];

const ROUTES = ["dashboard", "treinos", "sessao", "dietas", "esportes", "competicoes", "progresso", "biblioteca", "agenda", "coach", "perfil"];

function navIcon(route) {
  const item = NAV_ITEMS[route] || { label: route, icon: "info" };
  return item;
}

function renderNav() {
  const active = currentRoute();
  const mark = (r) => (r === active || (active === "sessao" && r === "treinos") ? "active" : "");

  const link = (r) => {
    const it = navIcon(r);
    return `<a href="#/${r}" class="${mark(r)}" ${mark(r) ? 'aria-current="page"' : ""}>${icon(it.icon)}<span>${it.label}</span></a>`;
  };

  document.getElementById("sideNav").innerHTML = SIDE_ROUTES.map(link).join("");
  document.getElementById("bottomNav").innerHTML = BOTTOM_ROUTES.map(link).join("");

  const p = Store.state.profile;
  const initials = String(p.name || "A")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  const sb = document.getElementById("sideProfile");
  sb.innerHTML = `<span class="avatar">${esc(initials || "A")}</span>
    <span class="mp-main"><span class="mp-name">${esc(p.name || "Atleta")}</span>
    <span class="mp-goal">${goalLabel(p.goal)}</span></span>`;

  const streak = Store.streak();
  const ms = document.getElementById("mobileStreak");
  ms.innerHTML = `${icon("flame")}<span>${streak} ${streak === 1 ? "dia" : "dias"}</span>`;
}

function currentRoute() {
  const h = (location.hash || "").replace(/^#\/?/, "").split("?")[0];
  return ROUTES.includes(h) ? h : "dashboard";
}

function go(route) {
  if (location.hash === "#/" + route) renderRoute();
  else location.hash = "#/" + route;
}

let cleanups = [];
let lastRoute = null;

function addCleanup(fn) {
  cleanups.push(fn);
}

function renderRoute() {
  cleanups.forEach((fn) => {
    try { fn(); } catch (e) { /* ignore */ }
  });
  cleanups = [];

  const route = currentRoute();

  if (route !== lastRoute) {
    closeModal();
    lastRoute = route;
  }

  if (route === "sessao" && !Store.session()) {
    location.hash = "#/treinos";
    return;
  }

  const view = Views[route];
  const viewEl = document.getElementById("view");
  if (!view) {
    viewEl.innerHTML = emptyState("info", "Em construção", "Esta tela ainda não existe.");
    return;
  }

  viewEl.innerHTML = view.render();
  viewEl.setAttribute("data-route", route);
  renderNav();
  window.scrollTo(0, 0);

  const navLabel = NAV_ITEMS[route];
  const label = navLabel ? navLabel.label : route === "sessao" ? "Treino" : "HeraFit";
  document.title = `${label} · HeraFit`;

  const fab = document.getElementById("coachFab");
  if (fab) fab.classList.toggle("is-hidden", route === "coach" || route === "sessao");

  try {
    if (typeof view.mount === "function") view.mount(viewEl);
  } catch (e) {
    console.error("Erro ao montar a tela:", e);
    viewEl.insertAdjacentHTML("afterbegin", `<div class="card" style="border-color:rgba(255,93,93,.4)"><b>Erro ao carregar esta tela.</b><div class="small muted">${esc(e.message)}</div></div>`);
  }
  if (typeof view.afterRender === "function") view.afterRender(viewEl);
}

/* ---------- Init ---------- */
document.addEventListener("click", (e) => {
  const navEl = e.target.closest("[data-nav]");
  if (navEl) {
    e.preventDefault();
    go(navEl.getAttribute("data-nav"));
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.querySelector(".onboarding")) closeModal();
});

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  window.__installPrompt = e;
});

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (!/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register("sw.js").catch((err) => console.warn("Service worker:", err));
}

document.addEventListener("DOMContentLoaded", () => {
  Store.load();
  window.addEventListener("hashchange", renderRoute);
  renderRoute();

  const fab = document.getElementById("coachFab");
  if (fab) fab.addEventListener("click", () => go("coach"));

  if (typeof Onboarding !== "undefined") {
    try {
      Onboarding.start();
    } catch (e) {
      console.error("Onboarding:", e);
    }
  }
  registerServiceWorker();
});
