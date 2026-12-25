import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";

const worker = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
const manifestUrl = "/icons/game/storybook/manifest.json";
const chunkUrl = "/_next/static/game.js";
const origin = "https://logiko.example";

type NavigationRequest = { url: string; method: "GET"; mode: "navigate" | "cors"; headers?: Headers; cache?: string };
type WorkerEvent = {
  request?: NavigationRequest;
  waitUntil: (work: Promise<unknown>) => void;
  respondWith: (response: Promise<Response>) => void;
};

function setupWorker(fetch: (request: string | NavigationRequest) => Promise<Response>) {
  const put = vi.fn();
  /** What src/lib/offline-pack.ts stored: the downloaded files and the mark of full access. */
  const media = vi.fn<(url: unknown) => Promise<Response | undefined>>(async () => undefined);
  const match = vi.fn<(url: string) => Promise<Response | undefined>>();
  const remove = vi.fn();
  const deleteCache = vi.fn();
  const skipWaiting = vi.fn();
  const listeners = new Map<string, (event: WorkerEvent) => void>();

  runInNewContext(worker, {
    self: {
      location: { origin },
      addEventListener: (type: string, listener: (event: WorkerEvent) => void) => listeners.set(type, listener),
      skipWaiting,
    },
    caches: {
      open: async (name: string) => name === "logika-media-v1" ? { match: media } : { put, match, delete: remove },
      delete: deleteCache,
    },
    fetch,
    Response,
    URL,
  });

  function dispatch(type: string, request?: NavigationRequest) {
    const waitUntil = vi.fn<WorkerEvent["waitUntil"]>();
    const respondWith = vi.fn<WorkerEvent["respondWith"]>();
    listeners.get(type)?.({ request, waitUntil, respondWith });
    return { work: waitUntil.mock.calls[0]?.[0], response: respondWith.mock.calls[0]?.[0] };
  }

  return { dispatch, put, match, media, remove, deleteCache, skipWaiting };
}

function installWorker(loadManifest: () => Promise<Response>, unavailable?: string, unpublished?: string) {
  const harness = setupWorker(async (url) => {
    if (url === manifestUrl) return loadManifest();
    if (url === unavailable) return new Response(null, { status: 503 });
    if (url === unpublished) return new Response(null, { status: 404 });
    if (url === "/play") return new Response(`<script src="${chunkUrl}"></script>`);
    return new Response();
  });
  return { ...harness, installation: harness.dispatch("install").work };
}

it.each([
  ["the request fails", () => Promise.reject(new Error("Connection lost"))],
  ["the response is unavailable", async () => new Response(null, { status: 503 })],
  ["the response is invalid JSON", async () => new Response("<html>")],
  ["the response is not a list", async () => Response.json({ icons: [] })],
])("prepares offline gameplay when the icon manifest cannot be used because %s", async (_, loadManifest) => {
  const { put, skipWaiting, installation } = installWorker(loadManifest);
  await installation;

  for (const url of ["/play", "/play/machine", "/offline", chunkUrl]) {
    expect(put).toHaveBeenCalledWith(url, expect.any(Response));
  }
  expect(skipWaiting).toHaveBeenCalledOnce();
});

it("precaches Storybook icons when the manifest is available", async () => {
  const { put, installation } = installWorker(async () => Response.json(["home.webp"]));
  await installation;

  expect(put).toHaveBeenCalledWith("/icons/game/storybook/home.webp", expect.any(Response));
});

it.each(["/offline", "/play/machine", chunkUrl])("blocks activation when required offline resource %s is unavailable", async (url) => {
  const { installation, skipWaiting, deleteCache } = installWorker(async () => Response.json([]), url);

  await expect(installation).rejects.toThrow("Offline pages could not be prepared");
  expect(skipWaiting).not.toHaveBeenCalled();
  expect(deleteCache).not.toHaveBeenCalled();
});

it("can activate when a world is unpublished", async () => {
  const world = "/play/machine";
  const { installation, skipWaiting, remove } = installWorker(async () => Response.json([]), undefined, world);

  await installation;
  expect(remove).toHaveBeenCalledWith(world);
  expect(skipWaiting).toHaveBeenCalledOnce();
});

it.each(["/play", "/offline", null])("handles a navigation 503 with cached page %s", async (cachedUrl) => {
  const unavailable = new Response("Server unavailable", { status: 503 });
  const cached = new Response("Offline game");
  const { dispatch, match, put } = setupWorker(async () => unavailable);
  match.mockImplementation(async (url) => url === cachedUrl ? cached : undefined);

  const { work, response } = dispatch("fetch", { url: origin + "/play", mode: "navigate", method: "GET" });
  await work;

  await expect(response).resolves.toBe(cachedUrl ? cached : unavailable);
  expect(put).not.toHaveBeenCalled();
});

it("honors a 404 and removes the old page instead of serving it", async () => {
  const gone = new Response(null, { status: 404 });
  const { dispatch, match, remove } = setupWorker(async () => gone);
  match.mockResolvedValue(new Response("Old world"));

  const { work, response } = dispatch("fetch", { url: origin + "/play/machine", mode: "navigate", method: "GET" });
  await work;

  await expect(response).resolves.toBe(gone);
  expect(remove).toHaveBeenCalledWith("/play/machine");
  expect(match).not.toHaveBeenCalled();
});

it("precaches free instructions and leaves paid ones to the download", async () => {
  const clip = "/audio/narration/balance-1.mp3";
  const guide = "/audio/narration/balance-panduan-2.mp3";
  const young = "/audio/narration/balance-1-usia5.mp3";
  const paid = "/audio/narration/balance-15-usia9.mp3";
  const harness = setupWorker(async (url) => url === "/audio/narration/manifest.json"
    ? Response.json({ [clip]: "Halo", [guide]: "Halo", [young]: "Halo", [paid]: "Halo" })
    : new Response());
  await harness.dispatch("install").work;

  expect(harness.put).toHaveBeenCalledWith(clip, expect.any(Response));
  expect(harness.put).toHaveBeenCalledWith(guide, expect.any(Response));
  expect(harness.put).toHaveBeenCalledWith(young, expect.any(Response));
  expect(harness.put).not.toHaveBeenCalledWith(paid, expect.any(Response));
});

const DAY = 24 * 60 * 60 * 1000;
const savedPage = (text: string, age: number) => new Response(text, { headers: { date: new Date(Date.now() - age).toUTCString() } });
const openPage = { url: origin + "/play/machine", mode: "navigate", method: "GET" } as const;

function setupPaidWorker(fetch: Parameters<typeof setupWorker>[0]) {
  const harness = setupWorker(fetch);
  harness.media.mockImplementation(async (url) => url === "/offline-access" ? new Response("1") : undefined);
  return harness;
}

it("opens a recent page without the server for families with full access", async () => {
  const request = vi.fn(async () => new Response("New"));
  const { dispatch, match, put } = setupPaidWorker(request);
  match.mockResolvedValue(savedPage("Saved", DAY / 2));

  const { work, response } = dispatch("fetch", openPage);
  await work;
  expect(await (await response)?.text()).toBe("Saved");
  expect(request).not.toHaveBeenCalled();
  expect(put).not.toHaveBeenCalled();
});

it("shows an old page at once and stores the new one with its assets", async () => {
  const { dispatch, match, put } = setupPaidWorker(async (url) =>
    new Response(typeof url === "string" ? "code" : `<script src="${chunkUrl}"></script>`));
  match.mockImplementation(async (url) => url === "/play/machine" ? savedPage("Saved", DAY * 2) : undefined);

  const { work, response } = dispatch("fetch", openPage);
  expect(await (await response)?.text()).toBe("Saved");
  await work;
  expect(put.mock.calls.map(([url]) => url)).toEqual([chunkUrl, "/play/machine"]);
});

it("keeps the old page when an asset of the new one is missing", async () => {
  const { dispatch, match, put } = setupPaidWorker(async (url) => typeof url === "string"
    ? new Response(null, { status: 503 }) : new Response(`<script src="${chunkUrl}"></script>`));
  match.mockImplementation(async (url) => url === "/play/machine" ? savedPage("Saved", DAY * 2) : undefined);

  await dispatch("fetch", openPage).work;
  expect(put).not.toHaveBeenCalled();
});

it.each([true, false])("answers world data from the device only with full access (%s)", async (paid) => {
  const request = vi.fn(async () => new Response("New"));
  const { dispatch, match } = (paid ? setupPaidWorker : setupWorker)(request);
  match.mockResolvedValue(savedPage("Saved", 0));

  const { response } = dispatch("fetch", { url: origin + "/play/machine?_rsc=abc", mode: "cors", method: "GET", headers: new Headers({ rsc: "1" }) });
  expect(await (await response)?.text()).toBe(paid ? "Saved" : "New");
  expect(request).toHaveBeenCalledTimes(paid ? 0 : 1);
});

it("plays downloaded files from the device, except for the download itself", async () => {
  const request = vi.fn(async () => new Response("New"));
  const { dispatch, media } = setupWorker(request);
  media.mockResolvedValue(new Response("Saved"));
  const clip = { url: origin + "/audio/narration/balance-15.mp3", mode: "cors", method: "GET" } as const;

  expect(await (await dispatch("fetch", clip).response)?.text()).toBe("Saved");
  expect(dispatch("fetch", { ...clip, cache: "no-cache" }).response).toBeUndefined();
  expect(request).not.toHaveBeenCalled();
});
