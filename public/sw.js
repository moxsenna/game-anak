const CACHE_NAME = "logika-anak-v14";
// Written by src/lib/offline-pack.ts. It survives a new release, so families do not download everything again.
const MEDIA_CACHE = "logika-media-v1";
const ACCESS_URL = "/offline-access";
// Families with full access open the game from their device. The server is asked for a newer page after this time.
const PAGE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const STORYBOOK_ICON_DIR = "/icons/game/storybook/";
const NARRATION_DIR = "/audio/narration/";
// The story drawings are many. Each one is stored when it is first shown.
const STORY_ART_DIR = "/images/story/";
const ILLUSTRATED_WORLDS = ["balance", "pattern", "target", "maze", "sorting", "story"];
const GAME_WORLDS = [...ILLUSTRATED_WORLDS, "detective", "shapes", "machine", "trains", "garden", "stars"];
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
  "/icons/game/ui.svg",
  "/icons/game/story.svg",
  "/audio/aku-kiko-yuk-kita-main.mp3",
  "/audio/hampir-yuk-coba-lagi.mp3",
  "/audio/win/kamu-hebat.mp3",
  "/audio/win/luar-biasa.mp3",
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

// Paid clips are stored later by src/lib/offline-pack.ts, so free players do not download them.
const FREE_NARRATION = /(?:-(?:[1-5]|panduan-\d+)(?:-usia\d)?|\/umur)\.mp3$/;

async function listNarration() {
  const manifest = await fetch(NARRATION_DIR + "manifest.json", { cache: "reload" })
    .then((response) => response.ok ? response.json() : {})
    .catch(() => ({}));
  return Object.keys(manifest ?? {}).filter((url) => url.startsWith(NARRATION_DIR));
}

const STATIC_ASSET = /\b(?:src|href)="(\/_next\/static\/[^"]+)"/g;

/** Stores a page only after its JS and CSS, so that a stored page always works offline. */
async function savePage(cache, pathname, response) {
  const html = await response.clone().text();
  await Promise.all([...html.matchAll(STATIC_ASSET)].map(async ([, url]) => {
    if (await cache.match(url)) return;
    const asset = await fetch(url, { credentials: "omit" });
    if (!asset.ok) throw new Error("Unavailable static asset");
    await cache.put(url, asset);
  }));
  await cache.put(pathname, response);
}

async function hasFullAccess() {
  try {
    return Boolean(await (await caches.open(MEDIA_CACHE)).match(ACCESS_URL));
  } catch {
    return false;
  }
}

function isRecent(response) {
  // The difference is absolute because the clock of a device can be wrong.
  return Math.abs(Date.now() - Date.parse(response.headers.get("date") ?? "")) < PAGE_MAX_AGE_MS;
}

/** The data that Next.js loads when a child moves between the map and a world. `_rsc` in the URL tells the variants apart. */
async function openGameData(event) {
  const { request } = event;
  if (!await hasFullAccess()) return fetch(request);
  const cache = await caches.open(CACHE_NAME).catch(() => undefined);
  const saved = await cache?.match(request).catch(() => undefined);
  if (saved && isRecent(saved)) return saved;
  const network = fetch(request);
  const saving = network.then(async (response) => {
    if (response.status === 404) await cache?.delete(request);
    else if (response.ok && !response.redirected) await cache?.put(request, response.clone());
  }).catch(() => undefined);
  event.waitUntil(saving);
  return saved ?? network;
}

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

    // The optional icon list must not prevent the game pages from being cached.
    const manifest = await fetch(STORYBOOK_ICON_DIR + "manifest.json", { cache: "reload" })
      .then((response) => response.ok ? response.json() : [])
      .catch(() => []);
    const storybookIcons = Array.isArray(manifest)
      ? manifest.filter((file) => typeof file === "string")
      : [];
    const narrationClips = (await listNarration()).filter((url) => FREE_NARRATION.test(url));
    const urls = [...PRECACHE_URLS, ...narrationClips, ...storybookIcons.map((file) => STORYBOOK_ICON_DIR + file)];
    const results = await Promise.allSettled(urls.map(async (url) => {
      const response = await fetch(url, { cache: "reload", credentials: "omit" });
      const playRoute = PLAY_ROUTES.has(url);
      if (playRoute && url.startsWith("/play/") && response.status === 404 && !response.redirected) {
        // Unpublished worlds do not need an offline page.
        await cache.delete(url);
        return;
      }
      if (!response.ok || response.redirected) {
        if (playRoute) throw new Error(`Unavailable offline page: ${url}`);
        return;
      }
      if (playRoute) {
        const html = await response.clone().text();
        // First visits offline still need the JS and CSS referenced by the HTML.
        const assets = [...html.matchAll(STATIC_ASSET)];
        const ready = await Promise.all(assets.map((match) => precacheChunk(match[1])));
        if (ready.includes(false)) throw new Error(`Unavailable offline assets for: ${url}`);
      }
      await cache.put(url, response);
    }));
    if (results.some((result, index) => result.status === "rejected" && PLAY_ROUTES.has(urls[index]))) {
      // Keep the previous worker and its cache active until the replacement is ready.
      throw new Error("Offline pages could not be prepared");
    }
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

  const isGamePage = PLAY_ROUTES.has(url.pathname);
  if (request.mode === "navigate") {
    const cachePromise = caches.open(CACHE_NAME).catch(() => undefined);
    const savedPage = isGamePage
      ? hasFullAccess().then(async (allowed) => allowed ? (await cachePromise)?.match(url.pathname) : undefined).catch(() => undefined)
      : Promise.resolve();
    const network = savedPage.then((page) => page && isRecent(page) ? undefined : fetch(request));
    event.waitUntil(network.then(async (response) => {
      if (!response || !isGamePage) return;
      const copy = response.clone();
      const cache = await cachePromise;
      if (response.status === 404) {
        await cache?.delete(url.pathname);
      } else if (cache && response.ok && !response.redirected) {
        await savePage(cache, url.pathname, copy);
      }
    }).catch(() => undefined));
    async function findOfflineResponse() {
      const cache = await cachePromise;
      return await cache?.match(url.pathname) || await cache?.match("/offline");
    }
    event.respondWith(savedPage.then((page) => page ?? network.then(async (response) => {
      if (response.status < 500 || !isGamePage) return response;
      return await findOfflineResponse().catch(() => undefined) || response;
    }, async () => await findOfflineResponse().catch(() => undefined) || Response.error())));
    return;
  }

  if (isGamePage && request.headers.get("rsc")) {
    event.respondWith(openGameData(event));
    return;
  }

  // The download for offline play compares files with the server, so it must not get a stored copy.
  if (request.cache === "no-cache") return;

  // Immutable content-hashed Next.js chunks and versioned game assets use cache-first without redundant refetching.
  if (url.pathname.startsWith("/_next/static/") || GAME_ASSET_SET.has(url.pathname) ||
      (url.pathname.startsWith(NARRATION_DIR) && url.pathname.endsWith(".mp3")) ||
      (url.pathname.startsWith(STORY_ART_DIR) && url.pathname.endsWith(".webp")) ||
      (url.pathname.startsWith(STORYBOOK_ICON_DIR) && url.pathname.endsWith(".webp"))) {
    event.respondWith((async () => {
      if (url.pathname.startsWith(NARRATION_DIR) || url.pathname.startsWith(STORY_ART_DIR)) {
        const downloaded = await caches.open(MEDIA_CACHE).then((media) => media.match(request)).catch(() => undefined);
        if (downloaded) return downloaded;
      }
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
