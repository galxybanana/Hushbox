var V = 'hushbox-v1', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url);
  var fonts = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  var covers = r.destination === 'image' && /(^|\.)(coverartarchive\.org|archive\.org|audius\.co)$/.test(u.hostname);
  if (r.mode === 'navigate' && u.origin === location.origin) {
    e.respondWith(fetch(r).then(function (res) { var c = res.clone(); caches.open(V).then(function (ca) { ca.put('index.html', c); }); return res; }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  if (u.origin === location.origin || fonts || covers) {
    e.respondWith(caches.match(r).then(function (hit) {
      var net = fetch(r).then(function (res) { if (res && (res.ok || res.type === 'opaque')) { var c = res.clone(); caches.open(V).then(function (ca) { ca.put(r, c); }); } return res; }).catch(function () { return hit; });
      return hit || net;
    }));
  }
});
