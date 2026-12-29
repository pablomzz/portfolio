/* This is sw.js when site.json says "offline": false. It takes the worker of offline-worker.js away, from each browser that comes back.
   A browser asks for sw.js at a visit, so this file has to stay on the site: somebody can come back after a year. It answers for no file. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("portfolio-guide ")) await caches.delete(k);
  await self.registration.unregister();
})()));
