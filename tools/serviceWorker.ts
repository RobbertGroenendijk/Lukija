/**
 * The service worker of the built app. It saves the app and all texts on the
 * device, in the background, so that everything can be opened without internet.
 *
 * A new version waits until all open pages are closed. Until then, they keep
 * using the files of the version they were opened with.
 */
export function serviceWorker(version: string, files: string[]): string {
  return `const CACHE = 'lukija-${version}';
const FILES = ${JSON.stringify(['./', ...files.filter((f) => f !== 'index.html')])};
// File names in assets/ change along with their contents, so an earlier download can be reused.
const keepsContents = (url) => new URL(url, self.location).pathname.includes('/assets/');

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const queue = [...FILES];
    const worker = async () => {
      for (let file = queue.shift(); file; file = queue.shift()) {
        const saved = keepsContents(file) && (await caches.match(file));
        if (saved) await cache.put(file, saved);
        else await cache.add(new Request(file, { cache: keepsContents(file) ? 'default' : 'reload' }));
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('lukija-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Wiktionary and machine translation are not ours to store.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request.mode === 'navigate' ? './' : request, { ignoreVary: true });
    return saved ?? fetch(request);
  })());
});
`;
}
