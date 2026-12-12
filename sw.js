const CACHE = 'findmyself-v3';
const PRECACHE = [
  '/', '/index.html', '/manifest.webmanifest',
  '/favicon.ico', '/favicon-16.png', '/favicon-32.png',
  '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png',
  '/mbti.html', '/iq.html', '/eq.html', '/love.html', '/career.html',
  '/stress.html', '/attachment.html', '/procrastination.html',
  '/social-anxiety.html', '/perfectionism.html', '/happiness.html',
  '/decision.html', '/waste.html', '/office.html',
  '/procrastination-late.html', '/foodie.html', '/sleep.html',
  '/awkward.html', '/phone.html', '/luck.html', '/inner-kid.html', '/guide.html',
  '/procrastination-zoo.html', '/love-brain.html', '/social-phobia.html', '/indecision.html', '/night-owl.html', '/money-style.html', '/people-pleaser.html', '/control-freak.html', '/gossip-radar.html', '/direction-blind.html', '/jealousy.html', '/emo-index.html', '/spotlight.html', '/zen-mode.html', '/grind-king.html', '/lie-flat.html', '/chatterbox.html', '/clean-freak.html', '/collector.html', '/binge-watch.html'
];
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
      const network = fetch(e.request).then((res) => {
        if (res && res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(() => null);
      if (cached) {
        e.waitUntil(network.catch(() => {}));
        return cached;
      }
      const res = await network;
      if (res) return res;
      if (e.request.mode === 'navigate') {
        const home = await cache.match('/index.html');
        if (home) return home;
      }
      return new Response('目前離線', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    })
  );
});
