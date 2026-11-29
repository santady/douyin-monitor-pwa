const CACHE = "pulse-atlas-shell-c1ed607e90ac6aad2e1d";
const INDEX_URL = new URL('./index.html', self.registration.scope).href;
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const PRECACHE = [
  "./apple-touch-icon.png",
  "./assets/AssetsPage-CY4JEEGa.js",
  "./assets/AssetsPage-DbF3K7gi.css",
  "./assets/CrossPage-iJAYzf5Q.css",
  "./assets/CrossPage-icAOmB3t.js",
  "./assets/EmptyState.vue_vue_type_script_setup_true_lang-2omRpzq8.js",
  "./assets/NotoSansSC-VF-CHQeNmSG.woff2",
  "./assets/OperationsPage-C7yiVV_C.css",
  "./assets/OperationsPage-cLGKs8hA.js",
  "./assets/OverviewPage-1GhyWeJI.js",
  "./assets/OverviewPage-ZMNK7RqM.css",
  "./assets/PlatformTabs.vue_vue_type_script_setup_true_lang-BO9SaSRQ.js",
  "./assets/SettingsPage-CQtAs2Y0.css",
  "./assets/SettingsPage-D4EYC5a4.js",
  "./assets/StudioPage-CUVnRB3z.js",
  "./assets/StudioPage-vyizsdDr.css",
  "./assets/WorkbenchPage-BZDpwgq_.js",
  "./assets/WorkbenchPage-J3C3ph7H.css",
  "./assets/index-B6D4z4_1.js",
  "./assets/index-r19sv-qG.css",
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
  "./assets/AssetsPage-CY4JEEGa.js",
  "./assets/AssetsPage-DbF3K7gi.css",
  "./assets/CrossPage-iJAYzf5Q.css",
  "./assets/CrossPage-icAOmB3t.js",
  "./assets/EmptyState.vue_vue_type_script_setup_true_lang-2omRpzq8.js",
  "./assets/NotoSansSC-VF-CHQeNmSG.woff2",
  "./assets/OperationsPage-C7yiVV_C.css",
  "./assets/OperationsPage-cLGKs8hA.js",
  "./assets/OverviewPage-1GhyWeJI.js",
  "./assets/OverviewPage-ZMNK7RqM.css",
  "./assets/PlatformTabs.vue_vue_type_script_setup_true_lang-BO9SaSRQ.js",
  "./assets/SettingsPage-CQtAs2Y0.css",
  "./assets/SettingsPage-D4EYC5a4.js",
  "./assets/StudioPage-CUVnRB3z.js",
  "./assets/StudioPage-vyizsdDr.css",
  "./assets/WorkbenchPage-BZDpwgq_.js",
  "./assets/WorkbenchPage-J3C3ph7H.css",
  "./assets/index-B6D4z4_1.js",
  "./assets/index-r19sv-qG.css",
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
    // pulse-atlas-data-v2 belongs to the application's public mirror data,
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
