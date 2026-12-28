const CACHE_NAME = "inventaire-mobile-v2";

const FICHIERS_A_CACHER = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./icon-192.png",
    "./icon-512.png"
];

self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(FICHIERS_A_CACHER);
        })
    );

    self.skipWaiting();
});

self.addEventListener("activate", function(event) {
    event.waitUntil(
        caches.keys().then(function(noms) {
            return Promise.all(
                noms
                    .filter(function(nom) {
                        return nom !== CACHE_NAME;
                    })
                    .map(function(nom) {
                        return caches.delete(nom);
                    })
            );
        })
    );

    self.clients.claim();
});

self.addEventListener("fetch", function(event) {
    const url = new URL(event.request.url);

    // Ne pas intercepter les requêtes vers d'autres serveurs
    if (url.origin !== self.location.origin) {
        return;
    }

    // Ne gérer que les requêtes GET
    if (event.request.method !== "GET") {
        return;
    }

    event.respondWith(
        fetch(event.request).catch(async function() {
            const reponseEnCache = await caches.match(event.request);

            if (reponseEnCache) {
                return reponseEnCache;
            }

            return new Response("Fichier indisponible hors connexion.", {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" }
            });
        })
    );
});