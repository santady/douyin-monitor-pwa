const CACHE = "pulse-atlas-shell-dcf2cb21b4f39c643ed7";
const INDEX_URL = new URL('./index.html', self.registration.scope).href;
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const PRECACHE = [
  "./apple-touch-icon.png",
  "./assets/AssetsPage-Rn_HmaE4.js",
  "./assets/AssetsPage-SKTb-W4K.css",
  "./assets/CrossPage-CvFX8xuz.css",
  "./assets/CrossPage-EfVHLz54.js",
  "./assets/EmptyState.vue_vue_type_script_setup_true_lang-XWfi4aIY.js",
  "./assets/NotoSansSC-VF-CHQeNmSG.woff2",
  "./assets/OperationsPage-B6rXajW8.js",
  "./assets/OperationsPage-DOGbdnrK.css",
  "./assets/OverviewPage-BHfxeAf5.css",
  "./assets/OverviewPage-DrVC0CUF.js",
  "./assets/PlatformTabs.vue_vue_type_script_setup_true_lang-CATUSZPr.js",
  "./assets/SelectMenu-BmxfitY6.css",
  "./assets/SelectMenu-Ca__32zA.js",
  "./assets/SettingsPage-CQtAs2Y0.css",
  "./assets/SettingsPage-DG8Ji6cz.js",
  "./assets/StudioPage-CykMigHA.js",
  "./assets/StudioPage-DjijD8xV.css",
  "./assets/WorkbenchPage-BDAgnlZs.css",
  "./assets/WorkbenchPage-CsiLGsgW.js",
  "./assets/index-MJI4FBkk.js",
  "./assets/index-tcYAK8V2.css",
  "./assets/ranking-HlS-SUmY.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-192.png",
  "./icon-maskable-512.png",
  "./icon.svg",
  "./index.html",
  "./manifest.webmanifest"
];
const ASSET_PATHS = new Set([
  "./assets/AssetsPage-Rn_HmaE4.js",
  "./assets/AssetsPage-SKTb-W4K.css",
  "./assets/CrossPage-CvFX8xuz.css",
  "./assets/CrossPage-EfVHLz54.js",
  "./assets/EmptyState.vue_vue_type_script_setup_true_lang-XWfi4aIY.js",
  "./assets/NotoSansSC-VF-CHQeNmSG.woff2",
  "./assets/OperationsPage-B6rXajW8.js",
  "./assets/OperationsPage-DOGbdnrK.css",
  "./assets/OverviewPage-BHfxeAf5.css",
  "./assets/OverviewPage-DrVC0CUF.js",
  "./assets/PlatformTabs.vue_vue_type_script_setup_true_lang-CATUSZPr.js",
  "./assets/SelectMenu-BmxfitY6.css",
  "./assets/SelectMenu-Ca__32zA.js",
  "./assets/SettingsPage-CQtAs2Y0.css",
  "./assets/SettingsPage-DG8Ji6cz.js",
  "./assets/StudioPage-CykMigHA.js",
  "./assets/StudioPage-DjijD8xV.css",
  "./assets/WorkbenchPage-BDAgnlZs.css",
  "./assets/WorkbenchPage-CsiLGsgW.js",
  "./assets/index-MJI4FBkk.js",
  "./assets/index-tcYAK8V2.css",
  "./assets/ranking-HlS-SUmY.js"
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
