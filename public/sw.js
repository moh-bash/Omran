/* Service Worker for تجميع — منصة مراقبة الجودة (Offline-ready Next.js App Router) */
const PAGE_CACHE = 'tajmee-pages-v2';
const ASSET_CACHE = 'tajmee-assets-v2';
const CORE_ROUTES = ['/', '/issues', '/topics', '/tools', '/settings', '/offline'];
const CORE_ASSETS = [
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const pageCache = await caches.open(PAGE_CACHE);
      const assetCache = await caches.open(ASSET_CACHE);
      await Promise.allSettled([
        ...CORE_ROUTES.map((url) => pageCache.add(url)),
        ...CORE_ASSETS.map((url) => assetCache.add(url)),
      ]);
      // Only wait for user confirmation when upgrading an existing SW;
      // first-time installs activate automatically.
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== PAGE_CACHE && key !== ASSET_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function precacheUrls(urls) {
  if (!Array.isArray(urls)) return 0;
  const pageCache = await caches.open(PAGE_CACHE);
  const assetCache = await caches.open(ASSET_CACHE);
  let cachedCount = 0;

  await Promise.allSettled(
    urls.map(async (rawUrl) => {
      if (typeof rawUrl !== 'string' || !rawUrl.startsWith('/')) return;
      if (rawUrl === '/version.json') return;
      const isAsset =
        rawUrl.startsWith('/assets/') ||
        rawUrl.startsWith('/_next/static/') ||
        /\.(?:png|jpe?g|webp|svg|ico|woff2?|css|js)(\?|$)/i.test(rawUrl);

      const targetCache = isAsset ? assetCache : pageCache;
      try {
        const res = await fetch(rawUrl, { credentials: 'same-origin', cache: 'no-cache' });
        if (res && res.ok) {
          await targetCache.put(rawUrl, res.clone());
          cachedCount += 1;
        }
      } catch {
        // Ignore individual network failures during background precache
      }
    })
  );

  return cachedCount;
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'PRECACHE_ROUTES') {
    event.waitUntil(
      (async () => {
        const added = await precacheUrls(data.urls || []);
        const pageCache = await caches.open(PAGE_CACHE);
        const assetCache = await caches.open(ASSET_CACHE);
        const [pages, assets] = await Promise.all([pageCache.keys(), assetCache.keys()]);
        const totalCached = pages.length + assets.length;
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({ ok: true, added, totalCached });
        }
      })()
    );
  }

  if (data.type === 'GET_CACHE_COUNT') {
    event.waitUntil(
      (async () => {
        const pageCache = await caches.open(PAGE_CACHE);
        const assetCache = await caches.open(ASSET_CACHE);
        const [pages, assets] = await Promise.all([pageCache.keys(), assetCache.keys()]);
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({
            ok: true,
            pagesCount: pages.length,
            assetsCount: assets.length,
            totalCached: pages.length + assets.length,
          });
        }
      })()
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    if (
      url.hostname === 'fonts.googleapis.com' ||
      url.hostname === 'fonts.gstatic.com'
    ) {
      event.respondWith(
        caches.open(ASSET_CACHE).then(async (cache) => {
          const cached = await cache.match(req);
          if (cached) return cached;
          try {
            const res = await fetch(req);
            if (res.ok) cache.put(req, res.clone());
            return res;
          } catch {
            return cached || Response.error();
          }
        })
      );
    }
    return;
  }

  // Never cache API routes, HMR internals, or version checks
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('__nextjs_') ||
    url.pathname === '/version.json'
  ) {
    return;
  }

  // HTML page navigations: Network-First, fall back to cached page, then /offline
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGE_CACHE);
        try {
          const networkRes = await fetch(req);
          if (networkRes && networkRes.ok) {
            cache.put(url.pathname, networkRes.clone());
          }
          return networkRes;
        } catch {
          const cached =
            (await cache.match(req)) ||
            (await cache.match(url.pathname)) ||
            (await cache.match('/offline')) ||
            (await cache.match('/'));
          return (
            cached ||
            new Response('<h1>أنت غير متصل بالإنترنت</h1>', {
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
              status: 503,
            })
          );
        }
      })()
    );
    return;
  }

  // Static Next.js assets, photos, icons: Cache-First with background refresh
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/assets/') ||
    /\.(?:png|jpe?g|webp|svg|ico|woff2?|css|js)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) {
          fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone());
            })
            .catch(() => {});
          return cached;
        }
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            cache.put(req, res.clone());
          }
          return res;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Next.js RSC data requests: Network-First with cache fallback so client navigation works offline
  if (url.searchParams.has('_rsc') || req.headers.get('RSC') === '1') {
    event.respondWith(
      caches.open(PAGE_CACHE).then(async (cache) => {
        try {
          const res = await fetch(req);
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return (await cache.match(req)) || Response.error();
        }
      })
    );
  }
});
