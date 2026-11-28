/* ============================================================
   Modo plateia (?demo=1) — vitrine sem persistência
   Ativado por querystring; ver também o <script> inline no index.html.
   Regras:
     1. nada do que a pessoa fizer é salvo;
     2. a tela abre com dados de exemplo;
     3. a IA avançada (que exige chave) fica indisponível.
   ============================================================ */

(function () {
  if (!window.HERAFIT_DEMO) return;

  const KEY = window.HERAFIT_STORAGE_KEY || "herafit.demo.v1";

  /* 1) bloqueia qualquer escrita no armazenamento do app */
  try {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === KEY || k === "herafit.state.v1" || k === "herafit.ai.v1") return;
      return original.call(this, k, v);
    };
  } catch (e) {
    /* sem storage: segue em memória */
  }

  /* 2) dados de exemplo para a vitrine nunca abrir vazia */
  try {
    const s = Store.state;
    if (!s.history || !s.history.length) Store.generateDemoData();
    const p = s.profile;
    if (!p.onboarded) {
      p.onboarded = true;
      if (!p.name || p.name === "Atleta") p.name = "Visitante";
    }
  } catch (e) {
    /* se falhar, o app abre com o estado inicial */
  }

  document.documentElement.classList.add("demo-mode");
  if (window.HERAFIT_PLATEIA) document.documentElement.classList.add("plateia-mode");

  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML =
      '<strong>Modo demonstração</strong>' +
      "<span>Explore à vontade: nada é salvo e os dados são fictícios.</span>";
    document.body.appendChild(bar);
  });
})();
