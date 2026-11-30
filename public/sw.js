// Service worker: o site funciona sem internet depois da primeira visita.
// Estratégia: rede primeiro (para receber sempre a versão nova) e, sem rede, a cópia guardada.
// A API (/api/) nunca é guardada.
const CACHE = "mestre-cg-v21";
const ESSENCIAL = [
  "./", "css/style.css", "manifest.webmanifest",
  "js/icones.js", "js/data.js", "js/data2.js", "js/contexto-1.js", "js/contexto-2.js", "js/contexto-3.js",
  "js/factos.js", "js/portugues.js", "js/bandeiras.js", "js/gravuras.js", "js/conquistas.js", "js/mapa-nomes.js", "js/mapa-sub.js", "js/mapa.js", "js/jogos-geo.js", "js/jogos-dados.js", "js/jogos.js", "js/jogos-dia.js", "js/admin.js", "js/app.js", "img/icone-192.png",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ESSENCIAL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(chaves => Promise.all(chaves.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const pedido = e.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (url.pathname.includes("/api/")) return;
  const fontes = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !fontes) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (fontes) {
      const guardado = await cache.match(pedido);
      if (guardado) return guardado;
    }
    try {
      const resposta = await fetch(pedido);
      if (resposta.ok && (resposta.type === "basic" || resposta.type === "cors")) cache.put(pedido, resposta.clone());
      return resposta;
    } catch (erro) {
      const guardado = await cache.match(pedido, { ignoreSearch: pedido.mode === "navigate" });
      if (guardado) return guardado;
      if (pedido.mode === "navigate") return (await cache.match("./")) || Response.error();
      // Imagem (ex.: uma bandeira) que ainda não foi guardada: imagem vazia em vez de erro.
      if (pedido.destination === "image") return new Response('<svg xmlns="http://www.w3.org/2000/svg"/>', { headers: { "content-type": "image/svg+xml" } });
      throw erro;
    }
  })());
});
