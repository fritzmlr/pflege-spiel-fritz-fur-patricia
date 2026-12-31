/* Offline-Modus. Nach jeder Änderung am Spiel die VERSION um 1 erhöhen. */
const VERSION = 13;
const LAGER = 'pet-fritz-' + VERSION;
const DATEIEN = ['./', 'index.html', 'stil.css', 'inhalte.js', 'manifest.webmanifest', 'schrift/grandstander.woff2', 'icons/fritz-180.png', 'icons/fritz-192.png', 'icons/fritz-512.png',
  ...['kern', 'ton', 'fritz', 'bilder', 'oberflaeche', 'raeume', 'spiele', 'spiele2', 'start'].map(n => `js/${n}.js`)];
importScripts('inhalte.js?v=' + VERSION);
const EXTRA = [...Object.keys(INHALT.stimme).map(n => `audio/${n}.mp3`), ...INHALT.fotos.map(f => f.datei)];
const frisch = u => new Request(u, { cache: 'reload' }), geprueft = u => new Request(u, { cache: 'no-cache' }); // Stimmen und Fotos: nur neu laden, wenn sie sich geändert haben
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(LAGER); await c.addAll(DATEIEN.map(frisch));
  await Promise.all(EXTRA.map(u => c.add(geprueft(u)).catch(() => {}))); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('pet-fritz-') && k !== LAGER) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(LAGER), r = await c.match(e.request, { ignoreSearch: true }); if (r) return r;
    try { const n = await fetch(e.request); if (n.ok) c.put(e.request, n.clone()); return n; } catch (x) { return e.request.mode === 'navigate' ? c.match('index.html') : Response.error(); }
  })());
});
