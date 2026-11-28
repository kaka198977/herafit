/* ============================================================
   HeraFit — Service Worker (offline / PWA)
   ============================================================ */

const CACHE = "herafit-v20";
const NETWORK_FIRST = /\.(?:js|css|html|json|webmanifest)$/;
const CORE = [
  "./index.html",
  "./plateia.html",
  "./manifest.webmanifest",
  "./styles/main.css",
  "./js/demo.js",
  "./js/ai-publica.js",
  "./js/qrcode.js",
  "./js/app.js",
  "./js/charts.js",
  "./js/coach.js",
  "./js/ai.js",
  "./js/data.js",
  "./js/exphotos.js",
  "./js/foodphotos.js",
  "./js/store.js",
  "./js/views/agenda.js",
  "./js/views/biblioteca.js",
  "./js/views/coach.js",
  "./js/views/competicoes.js",
  "./js/views/dashboard.js",
  "./js/views/dietas.js",
  "./js/views/esportes.js",
  "./js/views/onboarding.js",
  "./js/views/perfil.js",
  "./js/views/progresso.js",
  "./js/views/sessao.js",
  "./js/views/treinos.js",
  "./assets/ex/abdominal-cabo.jpg",
  "./assets/ex/abdominal-supra.jpg",
  "./assets/ex/afundo.jpg",
  "./assets/ex/agachamento-livre.jpg",
  "./assets/ex/agachamento-peso-corporal.jpg",
  "./assets/ex/barra-fixa.jpg",
  "./assets/ex/bike.jpg",
  "./assets/ex/burpee.jpg",
  "./assets/ex/cadeira-extensora.jpg",
  "./assets/ex/cadeira-flexora.jpg",
  "./assets/ex/corda.jpg",
  "./assets/ex/crossover.jpg",
  "./assets/ex/crucifixo-maquina.jpg",
  "./assets/ex/desenvolvimento-halteres.jpg",
  "./assets/ex/desenvolvimento-militar.jpg",
  "./assets/ex/eleicao-lateral.jpg",
  "./assets/ex/elevacao-frontal.jpg",
  "./assets/ex/elevacao-pelvica.jpg",
  "./assets/ex/elevacao-pernas.jpg",
  "./assets/ex/eliptico.jpg",
  "./assets/ex/escada.jpg",
  "./assets/ex/esteira.jpg",
  "./assets/ex/face-pull.jpg",
  "./assets/ex/flexao.jpg",
  "./assets/ex/flexao-fechada.jpg",
  "./assets/ex/flexao-inclinada.jpg",
  "./assets/ex/flexao-pike.jpg",
  "./assets/ex/gluteo-4-apoios.jpg",
  "./assets/ex/gluteo-cabo.jpg",
  "./assets/ex/hip-thrust.jpg",
  "./assets/ex/kettlebell-swing.jpg",
  "./assets/ex/leg-press.jpg",
  "./assets/ex/mergulho-banco.jpg",
  "./assets/ex/mountain-climber.jpg",
  "./assets/ex/panturrilha-degrau.jpg",
  "./assets/ex/panturrilha-em-pe.jpg",
  "./assets/ex/panturrilha-sentado.jpg",
  "./assets/ex/passada-sem-carga.jpg",
  "./assets/ex/prancha.jpg",
  "./assets/ex/prancha-lateral.jpg",
  "./assets/ex/pulldown.jpg",
  "./assets/ex/puxada-frontal.jpg",
  "./assets/ex/remada-baixa.jpg",
  "./assets/ex/remada-curvada.jpg",
  "./assets/ex/remada-invertida.jpg",
  "./assets/ex/remada-unilateral.jpg",
  "./assets/ex/rosca-alternada.jpg",
  "./assets/ex/rosca-direta.jpg",
  "./assets/ex/rosca-martelo.jpg",
  "./assets/ex/rosca-scott.jpg",
  "./assets/ex/russian-twist.jpg",
  "./assets/ex/stiff.jpg",
  "./assets/ex/supino-inclinado-halteres.jpg",
  "./assets/ex/supino-reto-barra.jpg",
  "./assets/ex/supino-reto-halteres.jpg",
  "./assets/ex/triceps-corda.jpg",
  "./assets/ex/triceps-pulley.jpg",
  "./assets/ex/triceps-testa.jpg",
  "./assets/food/abacate.jpg",
  "./assets/food/abacaxi.jpg",
  "./assets/food/abobrinha.jpg",
  "./assets/food/acai.jpg",
  "./assets/food/acucar.jpg",
  "./assets/food/agua-coco.jpg",
  "./assets/food/albumina.jpg",
  "./assets/food/alface.jpg",
  "./assets/food/amendoas.jpg",
  "./assets/food/amendoim.jpg",
  "./assets/food/arroz-branco.jpg",
  "./assets/food/arroz-integral.jpg",
  "./assets/food/atum.jpg",
  "./assets/food/aveia.jpg",
  "./assets/food/azeite.jpg",
  "./assets/food/banana.jpg",
  "./assets/food/barra-cereal.jpg",
  "./assets/food/batata.jpg",
  "./assets/food/batata-doce.jpg",
  "./assets/food/beterraba.jpg",
  "./assets/food/biscoito.jpg",
  "./assets/food/brocolis.jpg",
  "./assets/food/cafe.jpg",
  "./assets/food/camarao.jpg",
  "./assets/food/carne-moida.jpg",
  "./assets/food/carne-patinho.jpg",
  "./assets/food/castanha-para.jpg",
  "./assets/food/cenoura.jpg",
  "./assets/food/cerveja.jpg",
  "./assets/food/chocolate.jpg",
  "./assets/food/clara.jpg",
  "./assets/food/couve.jpg",
  "./assets/food/coxinha.jpg",
  "./assets/food/cuscuz.jpg",
  "./assets/food/feijao-carioca.jpg",
  "./assets/food/feijao-preto.jpg",
  "./assets/food/frango-coxa.jpg",
  "./assets/food/frango-peito.jpg",
  "./assets/food/grao-bico.jpg",
  "./assets/food/hamburguer.jpg",
  "./assets/food/iogurte-grego.jpg",
  "./assets/food/iogurte-natural.jpg",
  "./assets/food/laranja.jpg",
  "./assets/food/leite-desnatado.jpg",
  "./assets/food/leite-integral.jpg",
  "./assets/food/lentilha.jpg",
  "./assets/food/maca.jpg",
  "./assets/food/macarrao.jpg",
  "./assets/food/mamao.jpg",
  "./assets/food/mandioca.jpg",
  "./assets/food/manga.jpg",
  "./assets/food/manteiga.jpg",
  "./assets/food/mel.jpg",
  "./assets/food/melancia.jpg",
  "./assets/food/morango.jpg",
  "./assets/food/mussarela.jpg",
  "./assets/food/ovo.jpg",
  "./assets/food/pao-frances.jpg",
  "./assets/food/pao-integral.jpg",
  "./assets/food/pao-queijo.jpg",
  "./assets/food/pasta-amendoim.jpg",
  "./assets/food/pepino.jpg",
  "./assets/food/pizza.jpg",
  "./assets/food/queijo-minas.jpg",
  "./assets/food/quinoa.jpg",
  "./assets/food/refrigerante.jpg",
  "./assets/food/requeijao.jpg",
  "./assets/food/salmao.jpg",
  "./assets/food/sardinha.jpg",
  "./assets/food/suco-laranja.jpg",
  "./assets/food/sushi.jpg",
  "./assets/food/tapioca.jpg",
  "./assets/food/tilapia.jpg",
  "./assets/food/tofu.jpg",
  "./assets/food/tomate.jpg",
  "./assets/food/uva.jpg",
  "./assets/food/whey.jpg",
  "./assets/icons/icon-180.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/brand/herafit-mark.svg",
  "./assets/brand/herafit-logo.png",
  "./assets/brand/nutricao-hero.jpg",
  "./assets/brand/og-cover.jpg",
  "./assets/img/comp-banner.jpg",
  "./assets/img/g-abdomen.jpg",
  "./assets/img/g-biceps.jpg",
  "./assets/img/g-cardio.jpg",
  "./assets/img/g-costas.jpg",
  "./assets/img/g-funcional.jpg",
  "./assets/img/g-gluteos.jpg",
  "./assets/img/g-ombros.jpg",
  "./assets/img/g-panturrilha.jpg",
  "./assets/img/g-peito.jpg",
  "./assets/img/g-pernas.jpg",
  "./assets/img/g-triceps.jpg",
  "./assets/img/hero-gym.jpg",
  "./assets/img/m-almoco.jpg",
  "./assets/img/m-cafe.jpg",
  "./assets/img/m-janta.jpg",
  "./assets/img/m-lanche.jpg",
  "./assets/img/q-areia.jpg",
  "./assets/img/q-basquete.jpg",
  "./assets/img/q-society.jpg",
  "./assets/img/q-tenis.jpg",
  "./assets/img/s-basquete.jpg",
  "./assets/img/s-beachtennis.jpg",
  "./assets/img/s-corrida.jpg",
  "./assets/img/s-futebol.jpg",
  "./assets/img/s-natacao.jpg",
  "./assets/img/s-tenis.jpg",
  "./assets/img/s-volei.jpg",
  "./assets/img/workout-a.jpg",
  "./assets/img/workout-b.jpg",
  "./assets/img/workout-c.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function putInCache(request, response) {
  if (!response || !response.ok) return;
  const copy = response.clone();
  caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          putInCache("./index.html", response);
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Código e estilos: rede primeiro para refletir atualizações, cache como fallback offline.
  if (NETWORK_FIRST.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          putInCache(request, response);
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Imagens e ícones: cache primeiro, com revalidação em segundo plano.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        putInCache(request, response);
        return response;
      });
      return cached || network.catch(() => cached);
    })
  );
});
