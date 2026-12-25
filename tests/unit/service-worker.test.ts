import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";

const worker = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
const manifestUrl = "/icons/game/storybook/manifest.json";
const chunkUrl = "/_next/static/game.js";
const origin = "https://logiko.example";

type NavigationRequest = { url: string; method: "GET"; mode: "navigate" };
type WorkerEvent = {
  data?: unknown;
  request?: NavigationRequest;
  waitUntil: (work: Promise<unknown>) => void;
  respondWith: (response: Promise<Response>) => void;
};

function setupWorker(fetch: (request: string | NavigationRequest) => Promise<Response>) {
  const put = vi.fn();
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
    caches: { open: async () => ({ put, match, delete: remove }), delete: deleteCache },
    fetch,
    Response,
    URL,
  });

  function dispatch(type: string, request?: NavigationRequest, data?: unknown) {
    const waitUntil = vi.fn<WorkerEvent["waitUntil"]>();
    const respondWith = vi.fn<WorkerEvent["respondWith"]>();
    listeners.get(type)?.({ request, data, waitUntil, respondWith });
    return { work: waitUntil.mock.calls[0][0], response: respondWith.mock.calls[0]?.[0] };
  }

  return { dispatch, put, match, remove, deleteCache, skipWaiting };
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

it("precaches free instructions and saves paid ones on request", async () => {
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

  await harness.dispatch("message", undefined, { type: "save-narration" }).work;
  expect(harness.put).toHaveBeenCalledWith(paid, expect.any(Response));
});
