// Offline support without a build plugin. Requests go to the network first,
// so users always get the latest deploy; every successful same-origin GET is
// cached, and the cache answers when the network is unavailable.
const CACHE = 'boba-v1';

// The app's own modules and styles. scripts/build.ts fills this in, so that
// every page opens offline, including those not visited yet.
const FILES = [];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  // 'reload' skips the browser's HTTP cache, which may hold an older deploy.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// A page's first load happens before this worker can intercept anything, so
// the page sends the URLs it loaded, such as its data, to be cached here (see
// main.ts).
self.addEventListener('message', (event) => {
  if (!Array.isArray(event.data)) return;
  const urls = [self.registration.scope, ...event.data].filter((url) =>
    url.startsWith(self.location.origin)
  );
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.allSettled(urls.map((url) => cache.add(url))))
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin))
    return;
  // The page asked for the server's own answer, not one from a cache.
  if (request.cache === 'no-store') return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          );
        }
        return response;
      })
      .catch(async () => {
        // Match on the URL alone: the cached copy may have been requested
        // with different headers (e.g. by cache.add above).
        const cached = await caches.match(request, { ignoreVary: true });
        if (cached) return cached;
        // Any route of the single-page app is served by the app shell.
        if (request.mode === 'navigate') {
          const shell = await caches.match(self.registration.scope);
          if (shell) return shell;
        }
        return Response.error();
      })
  );
});
