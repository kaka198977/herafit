/* ============================================================
   IA da versão da plateia (plateia.html)

   A chave NÃO fica no repositório: o site é público, então qualquer
   chave gravada aqui fica visível para quem abrir o site (e o GitHub
   bloqueia o push de chaves reais pela "push protection").

   Como usar a IA avançada, sem publicar credencial:

   1. abra o site e vá em Coach IA → IA avançada;
   2. cole a chave (fica só no localStorage daquele navegador/celular);
   3. use uma chave de teste, com limite de uso, e revogue depois.

   Sem chave, o Coach continua funcionando no modo local (18 intenções,
   offline, com ações diretas) — que é o que a plateia vê por padrão.
   ============================================================ */

window.HERAFIT_AI = {
  provider: "gemini",
  model: "gemini-3-flash-preview",
  key: "",
};
