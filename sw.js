/* UP GO.LOCO – deluje tudi brez povezave (zadnja shranjena različica); vedno najprej poskusi svežo */
const C = 'ugl-gh-v1'; const CORE = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html')))); });

// push obvestila (novo taxi naročilo, naročilo hrane) – pridejo tudi, ko aplikacija ni odprta
self.addEventListener('push', e => { let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(String(d.title || 'UP GO.LOCO').slice(0, 80), { body: String(d.body || '').slice(0, 200), tag: String(d.tag || 'ugl'), renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: typeof d.url === 'string' && /^#[a-z0-9-]*$/.test(d.url) ? d.url : '#home' } })); });
self.addEventListener('notificationclick', e => { e.notification.close(); const h = (e.notification.data && e.notification.data.url) || '#home';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) { if (c.url.startsWith(self.registration.scope)) { c.focus(); return c.navigate ? c.navigate(self.registration.scope + h) : null; } } return self.clients.openWindow(self.registration.scope + h); })); });
