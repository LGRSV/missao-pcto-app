// Missão PC-TO — service worker: offline + notificações.
const CACHE = "pctoapp-v32-cfc8b7";
const ARQUIVOS = ["./", "index.html", "c/i", "aula.html", "estilo.css", "fontes/barlow-400.woff2", "fontes/barlow-500.woff2", "fontes/barlow-600.woff2", "js/personagens.js", "c/be5f98d3458564b004a5c06db3a8b45b",
  "js/app.js", "js/engine.js", "js/estado.js", "js/nuvem.js", "js/conta.js", "js/cofre.js", "c/cfc8b7053ddfdf4dc52939855ae62e6b", "c/f8abed3cea38ed0290d51d7343042aa6", "c/8ff1d327388a1b62a60f812ace3a59a9", "c/33fec584fd785ceb8c7c5cb45c053431",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith("pctoapp-")).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Som: o Safari pede em pedaços (Range). Guarda o arquivo inteiro e devolve só o pedaço.
async function som(req) {
  const c = await caches.open(CACHE); let r = await c.match(req.url);
  if (!r) { r = await fetch(req.url); if (!r.ok) return r; await c.put(req.url, r.clone()); }
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") || ""); if (!m) return r;
  const b = await r.arrayBuffer(), i = +m[1], f = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(i, f + 1), { status: 206, headers: { "Content-Type": "audio/mp4", "Accept-Ranges": "bytes",
    "Content-Range": `bytes ${i}-${f}/${b.byteLength}`, "Content-Length": String(f - i + 1) } });
}
// Rede primeiro (para pegar atualizações); se estiver offline, usa o cache.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (/\/c\/[0-9a-f]{32}$/.test(e.request.url) || e.request.url.includes(".m4a")) return e.respondWith(som(e.request));
  e.respondWith(fetch(e.request).then((r) => {
    const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))));
});
// Envio pela nuvem: chega mesmo com o app fechado.
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch { d = { titulo: "Missão PC-TO", corpo: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Missão PC-TO",
    { body: d.corpo || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: d.id || "pcto", data: { abrir: d.abrir || "#hoje" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const alvo = new URL("./" + (e.notification.data?.abrir || "#hoje"), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { c.navigate(alvo); return c.focus(); }
    return self.clients.openWindow(alvo);
  }));
});
