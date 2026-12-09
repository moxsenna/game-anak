import { headers } from "next/headers";

const HOST_AUTHORITY = /^(?:[a-z\d.-]+|\[[\da-f:.]+\])(?::\d+)?$/i;

export async function getRequestOrigin(): Promise<string | undefined> {
  const requestHeaders = await headers();
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.trim().toLowerCase();

  for (const value of [requestHeaders.get("x-forwarded-host"), requestHeaders.get("host")]) {
    const host = value?.trim();
    // Only accept one authority with an optional port. Reject paths, userinfo, and lists.
    if (!host || !HOST_AUTHORITY.test(host)) continue;

    try {
      const url = new URL(`https://${host}`);
      const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
      const protocol = forwardedProtocol === "http" || forwardedProtocol === "https"
        ? forwardedProtocol
        : local ? "http" : "https";
      return new URL(`${protocol}://${host}`).origin;
    } catch {
      // Fall through to Host if the forwarded host or port was invalid.
    }
  }
}
