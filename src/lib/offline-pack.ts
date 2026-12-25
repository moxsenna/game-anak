/**
 * Downloads every sound and drawing for offline play. The page does the work, because browsers stop a service worker
 * that is busy for minutes. `public/sw.js` serves the files and must use the same cache name and keys.
 */

/** File to its content fingerprint and size in bytes. Made by scripts/generate-offline-pack.mjs. */
export type OfflinePack = Record<string, [version: string, bytes: number]>;

export interface OfflinePackState {
  status: "unknown" | "unsupported" | "idle" | "saving" | "ready" | "failed";
  savedBytes: number;
  totalBytes: number;
  /** Only when the download failed. */
  reason?: "storage" | "connection";
}

type Scope = "narration" | "all";

export const MEDIA_CACHE = "logika-media-v1";
const PACK_URL = "/offline-pack.json";
/** Which version of each file is stored. */
const RECORD_URL = "/offline-pack-saved";
/** Tells the service worker that this device may open the game pages from its own storage first. */
const ACCESS_URL = "/offline-access";
const CHOICE_KEY = "logika_offline_pack_v1";
const PARALLEL = 6;
const RECORD_EVERY = 40;
const MAX_FAILURES_IN_A_ROW = 4;
const PAGES_WAIT_MS = 60_000;
/** A phone network can leave a request open forever. */
const FILE_WAIT_MS = 30_000;
const FIRST_RETRY_MS = 5_000;
const LAST_RETRY_MS = 60_000;

const UNKNOWN: OfflinePackState = { status: "unknown", savedBytes: 0, totalBytes: 0 };
let state = UNKNOWN;
let running: Promise<void> | null = null;
let scope: Scope = "narration";
let stop = new AbortController();
let listensForConnection = false;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let retryWait = FIRST_RETRY_MS;
const listeners = new Set<() => void>();

export const getOfflinePackState = () => state;
export const getServerOfflinePackState = () => UNKNOWN;
export function subscribeOfflinePack(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const savedPercent = ({ savedBytes, totalBytes }: OfflinePackState) =>
  totalBytes ? Math.floor((savedBytes / totalBytes) * 100) : 0;

function show(next: OfflinePackState) {
  // The screen only shows whole percents, so it does not have to draw every file.
  if (next.status === state.status && next.reason === state.reason && next.totalBytes === state.totalBytes &&
      savedPercent(next) === savedPercent(state)) return;
  state = next;
  listeners.forEach((listener) => listener());
}

const isSupported = () => process.env.NODE_ENV === "production" && "serviceWorker" in navigator && "caches" in window;

function readChoice(): "on" | "off" | null {
  try {
    const choice = window.localStorage.getItem(CHOICE_KEY);
    return choice === "on" || choice === "off" ? choice : null;
  } catch {
    return null;
  }
}

function saveChoice(choice: "on" | "off") {
  try {
    window.localStorage.setItem(CHOICE_KEY, choice);
  } catch {
    // The download still works. It only does not continue by itself next time.
  }
}

async function readJson<T>(cache: Cache, url: string): Promise<T | undefined> {
  try {
    return await (await cache.match(url))?.json() as T | undefined;
  } catch {
    return undefined;
  }
}

const writeJson = (cache: Cache, url: string, value: unknown) => cache.put(url, Response.json(value));

async function loadPack(cache: Cache): Promise<OfflinePack> {
  try {
    const response = await fetch(PACK_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error("Offline pack unavailable");
    const copy = response.clone();
    const pack = await response.json() as OfflinePack;
    await cache.put(PACK_URL, copy);
    return pack;
  } catch (error) {
    const saved = await readJson<OfflinePack>(cache, PACK_URL);
    if (saved) return saved;
    throw error;
  }
}

function measure(pack: OfflinePack, record: Record<string, string>) {
  let savedBytes = 0;
  let totalBytes = 0;
  for (const [url, [version, bytes]] of Object.entries(pack)) {
    totalBytes += bytes;
    if (record[url] === version) savedBytes += bytes;
  }
  return { savedBytes, totalBytes };
}

const isWanted = (url: string) => scope === "all" || (url.startsWith("/audio/narration/") && !url.includes("/story-card-"));

/** An active worker has stored the pages and scripts of the game. Without them the downloaded files are of no use. */
async function waitForPages() {
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration?.active && !registration?.installing && !registration?.waiting) {
    // A lost connection ends the installation, and the browser does not repeat it on an open page.
    await navigator.serviceWorker.register("/sw.js");
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Game pages are not stored yet")), PAGES_WAIT_MS);
  });
  try {
    await Promise.race([navigator.serviceWorker.ready, limit]);
  } finally {
    clearTimeout(timer);
  }
}

async function download(signal: AbortSignal) {
  const cache = await caches.open(MEDIA_CACHE);
  const pack = await loadPack(cache);
  const record = await readJson<Record<string, string>>(cache, RECORD_URL) ?? {};
  const progress = measure(pack, record);
  let failuresInARow = 0;
  let unrecorded = 0;
  let problem: OfflinePackState["reason"];

  for (const url of Object.keys(record)) {
    if (pack[url]) continue;
    await cache.delete(url);
    delete record[url];
    unrecorded += 1;
  }

  const missing = Object.keys(pack).filter((url) => record[url] !== pack[url][0]);
  // Read the scope for each file: a parent can ask for everything while the voices are still coming in.
  const next = () => {
    const index = missing.findIndex(isWanted);
    return index < 0 ? undefined : missing.splice(index, 1)[0];
  };

  async function saveNext() {
    for (let url = next(); url && !problem && !signal.aborted; url = next()) {
      let response: Response;
      const file = new AbortController();
      const cancel = () => file.abort();
      signal.addEventListener("abort", cancel);
      const limit = setTimeout(cancel, FILE_WAIT_MS);
      const settle = () => {
        clearTimeout(limit);
        signal.removeEventListener("abort", cancel);
      };
      try {
        // "no-cache" also tells the service worker not to answer with the stored version.
        response = await fetch(url, { cache: "no-cache", credentials: "omit", signal: file.signal });
        if (!response.ok) throw new Error("File unavailable");
      } catch {
        settle();
        if (++failuresInARow >= MAX_FAILURES_IN_A_ROW || !navigator.onLine) problem ??= "connection";
        continue;
      }
      try {
        await cache.put(url, response);
      } catch (error) {
        if (error instanceof DOMException && error.name === "QuotaExceededError") problem = "storage";
        else if (++failuresInARow >= MAX_FAILURES_IN_A_ROW) problem ??= "connection";
        continue;
      } finally {
        settle();
      }
      if (signal.aborted) return;
      failuresInARow = 0;
      retryWait = FIRST_RETRY_MS;
      record[url] = pack[url][0];
      progress.savedBytes += pack[url][1];
      show({ status: scope === "all" ? "saving" : "idle", ...progress });
      if (++unrecorded >= RECORD_EVERY) {
        unrecorded = 0;
        await writeJson(cache, RECORD_URL, record).catch(() => { problem = "storage"; });
      }
    }
  }

  if (missing.length || state.status !== "ready") show({ status: scope === "all" ? "saving" : "idle", ...progress });
  await Promise.all(Array.from({ length: PARALLEL }, saveNext));
  if (signal.aborted) return;
  if (unrecorded) await writeJson(cache, RECORD_URL, record).catch(() => { problem = "storage"; });

  if (progress.savedBytes === progress.totalBytes && !problem) {
    await waitForPages();
    show({ status: "ready", ...progress });
  } else if (scope === "all") show({ status: "failed", reason: problem ?? "connection", ...progress });
  else show({ status: "idle", ...progress });
}

function run(wanted: Scope): Promise<void> {
  if (wanted === "all" && scope !== "all") {
    scope = "all";
    if (running && state.totalBytes) show({ ...state, status: "saving" });
  }
  running ??= (async () => {
    const { signal } = stop;
    const work = async () => {
      const started = scope;
      await download(signal);
      // The parent asked for everything while the last voices were being stored.
      if (started !== scope && state.status !== "ready" && !signal.aborted) await download(signal);
    };
    try {
      // Two open tabs must not download the same files twice.
      if (navigator.locks) await navigator.locks.request(MEDIA_CACHE, { signal }, work);
      else await work();
    } catch {
      if (!signal.aborted && scope === "all") show({ ...state, status: "failed", reason: "connection" });
    } finally {
      running = null;
      if (state.status === "failed" && state.reason === "connection" && navigator.onLine && !signal.aborted) {
        clearTimeout(retryTimer);
        retryTimer = setTimeout(continueWhenOnline, retryWait);
        retryWait = Math.min(retryWait * 2, LAST_RETRY_MS);
      }
    }
  })();
  return running;
}

function continueWhenOnline() {
  if (readChoice() === "on" && state.status !== "ready") void run("all");
}

/** Called whenever the hub opens. Continues an unfinished download and picks up new files after a release. */
export async function openOfflinePack(isPaid: boolean) {
  if (!isSupported()) return show({ ...UNKNOWN, status: "unsupported" });
  try {
    const cache = await caches.open(MEDIA_CACHE);
    if (!isPaid) {
      await cache.delete(ACCESS_URL);
      return;
    }
    await cache.put(ACCESS_URL, new Response("1"));
    const choice = readChoice();
    if (choice === "off") {
      const pack = await loadPack(cache);
      return show({ status: "idle", ...measure(pack, await readJson<Record<string, string>>(cache, RECORD_URL) ?? {}) });
    }
    if (!listensForConnection) {
      listensForConnection = true;
      window.addEventListener("online", continueWhenOnline);
    }
    // The voices of the levels are always kept for full access. The rest waits for the parent.
    await run(choice === "on" ? "all" : "narration");
  } catch {
    // Without storage the game keeps working online.
  }
}

export async function saveOfflinePack() {
  saveChoice("on");
  show({ ...state, status: "saving", reason: undefined });
  // Asks the browser not to clear the game when the device runs low on space.
  void navigator.storage?.persist?.().catch(() => false);
  await run("all");
}

export async function removeOfflinePack() {
  saveChoice("off");
  stop.abort();
  await running;
  stop = new AbortController();
  scope = "narration";
  await caches.delete(MEDIA_CACHE);
  await openOfflinePack(true);
}
