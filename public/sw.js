const CACHE_NAME = "logika-anak-v8";
const ILLUSTRATED_WORLDS = ["balance", "pattern", "target", "maze", "sorting", "story"];
const GAME_WORLDS = [...ILLUSTRATED_WORLDS, "detective", "shapes", "machine", "trains", "rainbow", "stars"];
const PLAY_ROUTES = new Set([
  "/play",
  ...GAME_WORLDS.map((world) => "/play/" + world),
  "/offline",
]);
const KIKO_DIR = "/mascots/kiko/";
const GAME_ASSETS = [
  "/images/logiko-logo.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon.svg",
  ...ILLUSTRATED_WORLDS.map((world) => "/icons/worlds/" + world + ".webp"),
  ...["ui", "nature-weather", "animal", "food-fruit", "object-vehicle"].map((category) => "/icons/game/" + category + ".svg"),
  "/audio/aku-kiko-yuk-kita-main.mp3",
  "/audio/hampir-yuk-coba-lagi.mp3",
  "/audio/win/kamu-hebat.mp3",
  "/audio/win/luar-biasa.mp3",
  "/audio/win/terus-semangat.mp3",
  "/audio/win/stiker-baru.mp3",
  "/audio/win/bab-selesai.mp3",
  "/audio/bgm/main.mp3",
  "/audio/bgm/pattern.mp3",
  "/audio/bgm/balance.mp3",
  KIKO_DIR + "kiko-menyapa.gif",
  ...["menyapa", "berpikir", "kaget", "merayakan"].map((pose) => KIKO_DIR + "kiko-" + pose + ".webp"),
];
const GAME_ASSET_SET = new Set(GAME_ASSETS);
const PRECACHE_URLS = [...PLAY_ROUTES, ...GAME_ASSETS];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const chunks = new Map();
    function precacheChunk(url) {
      if (!chunks.has(url)) {
        // Attach the rejection handler immediately while the other HTML requests finish.
        chunks.set(url, fetch(url, { cache: "reload", credentials: "omit" })
          .then((response) => {
            if (!response.ok) throw new Error("Unavailable static asset");
            return cache.put(url, response);
          })
          .then(() => true, () => false));
      }
      return chunks.get(url);
    }

    await Promise.allSettled(PRECACHE_URLS.map(async (url) => {
      const response = await fetch(url, { cache: "reload", credentials: "omit" });
      if (!response.ok || response.redirected) return;
      if (PLAY_ROUTES.has(url)) {
        const html = await response.clone().text();
        // First visits offline still need the JS and CSS referenced by the HTML.
        const assets = [...html.matchAll(/\b(?:src|href)="(\/_next\/static\/[^"]+)"/g)];
        const ready = await Promise.all(assets.map((match) => precacheChunk(match[1])));
        if (ready.includes(false)) return;
      }
      await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith("logika-anak-") && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    const cachePromise = caches.open(CACHE_NAME);
    const network = fetch(request);
    event.waitUntil(network.then(async (response) => {
      if (!PLAY_ROUTES.has(url.pathname)) return;
      if (response.status === 404) {
        await (await cachePromise).delete(url.pathname);
      } else if (response.ok && !response.redirected) {
        const copy = response.clone();
        await (await cachePromise).put(url.pathname, copy);
      }
    }).catch(() => undefined));
    event.respondWith(network.catch(async () => {
      const cache = await cachePromise;
      return await cache.match(url.pathname) || await cache.match("/offline") || Response.error();
    }));
    return;
  }

  // Immutable content-hashed Next.js chunks and versioned game assets use cache-first without redundant refetching.
  if (url.pathname.startsWith("/_next/static/") || GAME_ASSET_SET.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME).catch(() => undefined);
      const cached = await cache?.match(request).catch(() => undefined);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status !== 206) {
          await cache?.put(request, response.clone()).catch(() => undefined);
        }
        return response;
      } catch {
        return Response.error();
      }
    })());
  }
});
