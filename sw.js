// Fiş Hesaplama — service worker (1.8). Önbellek adı her yayında değişir; eski önbellekler silinir.
var ONBELLEK = 'fis-v1.8-202612182123';
var DOSYALAR = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(ONBELLEK).then(function (c) { return c.addAll(DOSYALAR.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== ONBELLEK; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.search) return; // Google tablo ve sorgulu istekler dokunulmadan geçer
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html')) {
    // Sayfa: önce ağ (tarayıcı HTTP önbelleği atlanır), ağ yoksa önbellek
    e.respondWith(fetch(u.href, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
      if (r && r.ok) { var kopya = r.clone(); caches.open(ONBELLEK).then(function (c) { c.put('index.html', kopya); }); }
      return r;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  // Diğer dosyalar (simgeler, A3 form resimleri): önbellek, yoksa ağdan alınıp önbelleğe yazılır
  e.respondWith(caches.match(e.request).then(function (r) {
    return r || fetch(e.request).then(function (y) { if (y && y.ok) { var k = y.clone(); caches.open(ONBELLEK).then(function (c) { c.put(e.request, k); }); } return y; });
  }));
});
