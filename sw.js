const CACHE = "pulse-atlas-shell-baa83be9e95d4f2c7de3";
const INDEX_URL = new URL('./index.html', self.registration.scope).href;
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const PRECACHE = [
  "./apple-touch-icon.png",
  "./assets/AssetsPage-CnR3FQDW.js",
  "./assets/AssetsPage-DbF3K7gi.css",
  "./assets/CrossPage-DCxcgYQh.js",
  "./assets/CrossPage-iJAYzf5Q.css",
  "./assets/EmptyState.vue_vue_type_script_setup_true_lang-BImEF9yQ.js",
  "./assets/NotoSansSC-VF-CHQeNmSG.woff2",
  "./assets/OperationsPage-Bjt_aAzc.js",
  "./assets/OperationsPage-C7yiVV_C.css",
  "./assets/OverviewPage-ZMNK7RqM.css",
  "./assets/OverviewPage-aX1x9eNw.js",
  "./assets/PlatformTabs.vue_vue_type_script_setup_true_lang-CetEckbu.js",
  "./assets/SettingsPage-CQFgfcZB.js",
  "./assets/SettingsPage-CQtAs2Y0.css",
  "./assets/StudioPage-BFLdDKaH.css",
  "./assets/StudioPage-CbtOgzW4.js",
  "./assets/WorkbenchPage-C2KDi-jb.css",
  "./assets/WorkbenchPage-Dm9f-zL-.js",
  "./assets/index-BskhgSnU.css",
  "./assets/index-Win3t8s7.js",
  "./assets/ranking-CfWDK9Fs.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./icon.svg",
  "./index.html",
  "./manifest.webmanifest"
];
const ASSET_PATHS = new Set([
  "./assets/AssetsPage-CnR3FQDW.js",
  "./assets/AssetsPage-DbF3K7gi.css",
  "./assets/CrossPage-DCxcgYQh.js",
  "./assets/CrossPage-iJAYzf5Q.css",
  "./assets/EmptyState.vue_vue_type_script_setup_true_lang-BImEF9yQ.js",
  "./assets/NotoSansSC-VF-CHQeNmSG.woff2",
  "./assets/OperationsPage-Bjt_aAzc.js",
  "./assets/OperationsPage-C7yiVV_C.css",
  "./assets/OverviewPage-ZMNK7RqM.css",
  "./assets/OverviewPage-aX1x9eNw.js",
  "./assets/PlatformTabs.vue_vue_type_script_setup_true_lang-CetEckbu.js",
  "./assets/SettingsPage-CQFgfcZB.js",
  "./assets/SettingsPage-CQtAs2Y0.css",
  "./assets/StudioPage-BFLdDKaH.css",
  "./assets/StudioPage-CbtOgzW4.js",
  "./assets/WorkbenchPage-C2KDi-jb.css",
  "./assets/WorkbenchPage-Dm9f-zL-.js",
  "./assets/index-BskhgSnU.css",
  "./assets/index-Win3t8s7.js",
  "./assets/ranking-CfWDK9Fs.js"
].map(path => new URL(path, self.registration.scope).pathname));
const BYPASS_PATHS = /^\/(?:api|xhsapi|file)(?:\/|$)/;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('pulse-atlas-shell-') && key !== CACHE)
      .map(key => caches.delete(key)));
    // pulse-atlas-data-* belongs to the application's public mirror data,
    // not to this shell, and must survive every shell upgrade.
    await self.clients.claim();
  })());
});

async function cacheFirstAsset(request) {
  try {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
  } catch (_) {
    // A disabled/full Cache API must not prevent a network asset read.
  }
  const response = await fetch(request);
  if (response.ok) {
    try {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    } catch (_) {
      // The response remains usable even when it cannot be persisted.
    }
  }
  return response;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const localPath = url.pathname.startsWith(SCOPE_PATH)
    ? url.pathname.slice(SCOPE_PATH.length)
    : url.pathname;
  if (BYPASS_PATHS.test('/' + localPath.replace(/^\/+/, ''))) return;

  /* Navigation is network-first so a newly published shell is visible online;
     only a failed network request falls back to the precached index. */
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(req, { cache: 'no-store' });
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE)
            .then(cache => cache.put(INDEX_URL, copy))
            .catch(() => {});
        }
        return response;
      } catch (_) {
        try {
          return (await caches.match(INDEX_URL)) || Response.error();
        } catch (_) {
          return Response.error();
        }
      }
    })());
    return;
  }

  /* Vite fingerprints these files.  They can be served cache-first without
     serving a stale entry point; the index above remains network-first. */
  if (ASSET_PATHS.has(url.pathname)) {
    event.respondWith(cacheFirstAsset(req));
  }
});
