// Service worker minimal : l'appli s'ouvre même avec une connexion lente ou coupée.
// Quand tu modifies le site, change VERSION (v1 -> v2) pour forcer la mise à jour.
const VERSION = "v1";
const CACHE = "images-pdf-" + VERSION;
const FICHIERS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// Installation : on garde une copie des fichiers de l'appli
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)));
  self.skipWaiting();
});

// Activation : on supprime les anciennes copies
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Chaque requête : internet d'abord (toujours la dernière version), sinon la copie gardée.
// Les envois vers n8n (POST) et les polices Google ne sont jamais touchés.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;

  e.respondWith(
    fetch(req)
      .then((rep) => {
        if (rep.ok) {
          const copie = rep.clone();
          caches.open(CACHE).then((c) => c.put(req, copie));
        }
        return rep;
      })
      .catch(() => caches.match(req))
  );
});
