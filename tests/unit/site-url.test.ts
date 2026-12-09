import { headers } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getSiteUrl } from "@/lib/site-url";

vi.mock("next/headers", () => ({ headers: vi.fn() }));

beforeEach(() => {
  vi.stubEnv("BETTER_AUTH_URL", undefined);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  vi.mocked(headers).mockResolvedValue(new Headers());
});

afterEach(() => vi.unstubAllEnvs());

describe("getSiteUrl", () => {
  it("prefers Better Auth and normalizes the URL to its origin", () => {
    vi.stubEnv("BETTER_AUTH_URL", "  https://logiko.id/app/  ");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://public.example");

    expect(getSiteUrl("https://request.example")).toBe("https://logiko.id");
  });

  it.each(["", "  ", "invalid", "javascript:alert(1)", "ftp://example.com"])(
    "uses the public URL when the Better Auth value is %j",
    (value) => {
      vi.stubEnv("BETTER_AUTH_URL", value);
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", " https://public.example/landing/ ");

      expect(getSiteUrl("https://request.example")).toBe("https://public.example");
    },
  );

  it("uses the supplied origin when there is no valid environment URL", () => {
    expect(getSiteUrl("https://request.example:8443/path/")).toBe("https://request.example:8443");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "ftp://public.example");
    expect(getSiteUrl("http://request.example:8080/path/")).toBe("http://request.example:8080");
  });

  it("uses localhost when all sources are absent or invalid", () => {
    expect(getSiteUrl()).toBe("http://localhost:3000");
    expect(getSiteUrl("javascript:alert(1)")).toBe("http://localhost:3000");
  });
});

describe("crawler routes", () => {
  async function expectOrigin(origin: string) {
    expect((await robots()).sitemap).toBe(`${origin}/sitemap.xml`);
    const entries = await sitemap();
    expect(entries[0]?.url).toBe(`${origin}/`);
    expect(new Set(entries.map(({ url }) => new URL(url).origin))).toEqual(new Set([origin]));
  }

  it("reads environment changes after import on subsequent requests", async () => {
    vi.mocked(headers).mockResolvedValue(new Headers({ host: "request.example" }));
    vi.stubEnv("BETTER_AUTH_URL", "https://first.example");
    await expectOrigin("https://first.example");

    vi.stubEnv("BETTER_AUTH_URL", "malformed");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://second.example/site/");
    await expectOrigin("https://second.example");

    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    await expectOrigin("https://request.example");
  });

  it("uses a valid forwarded host and protocol for the current request", async () => {
    vi.mocked(headers).mockResolvedValue(new Headers({
      host: "internal.example",
      "x-forwarded-host": "www.logiko.example:8443",
      "x-forwarded-proto": "https",
    }));
    await expectOrigin("https://www.logiko.example:8443");

    vi.mocked(headers).mockResolvedValue(new Headers({
      host: "localhost:4000",
      "x-forwarded-proto": "http",
    }));
    await expectOrigin("http://localhost:4000");
  });

  it.each([
    "valid.example@elsewhere.example",
    "valid.example/path",
    "valid.example:99999",
    "first.example, second.example",
  ])("falls back to Host for an invalid forwarded host (%s)", async (forwardedHost) => {
    vi.mocked(headers).mockResolvedValue(new Headers({
      host: "www.logiko.example",
      "x-forwarded-host": forwardedHost,
      "x-forwarded-proto": "ftp",
    }));
    await expectOrigin("https://www.logiko.example");
  });

  it("falls back to localhost when no usable host is available", async () => {
    await expectOrigin("http://localhost:3000");
  });
});
