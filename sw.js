/* MenuDirecto QR · Service Worker
   - Precarga la "carcasa" de la app para abrir al instante y funcionar con mala señal.
   - Estrategia "stale-while-revalidate": sirve lo guardado y se actualiza en segundo plano,
     así los cambios en config-menu.js llegan a los clientes en su siguiente visita.
   - Sube VERSION cuando cambies archivos del código para forzar la actualización completa. */
const VERSION = 'v1';
const CACHE = 'menudirecto-' + VERSION;
const SHELL = [
  './', 'index.html', 'config-menu.js', 'manifest.json', 'css/styles.css',
  'js/util.js', 'js/store.js', 'js/qr.js', 'js/ui-menu.js', 'js/ui-cart.js', 'js/ui-owner.js', 'js/app.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('menudirecto-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.hostname === 'wa.me' || url.hostname.endsWith('whatsapp.com')) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
      const network = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
        return res;
      }).catch(() => null);
      if (cached) { event.waitUntil(network); return cached; }
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    })
  );
});
