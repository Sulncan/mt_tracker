/* MT Operation Dashboard - service worker: always try the network first, use the last saved copy when offline */
const C = 'mt-ops-v4.1.1';
const KEEP = /\.(js|html|webmanifest|png)$|\/$/;
const key = u => { const x = new URL(u); return x.origin + x.pathname; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mt-ops') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const k = key(r.url); if (!KEEP.test(k) || k.includes('/raw/')) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); e.waitUntil(caches.open(C).then(s => s.put(k, c))); } return res; }).catch(() => caches.open(C).then(s => s.match(k)).then(m => m || Response.error())));
});
