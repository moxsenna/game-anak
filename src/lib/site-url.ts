export function getSiteUrl(fallbackOrigin?: string): string {
  // Read the public variable at runtime instead of inlining it in the build.
  const env = process.env;
  for (const candidate of [env.BETTER_AUTH_URL, env.NEXT_PUBLIC_SITE_URL, fallbackOrigin]) {
    const value = candidate?.trim();
    if (!value) continue;

    try {
      const url = new URL(value);
      if (url.protocol === "http:" || url.protocol === "https:") return url.origin;
    } catch {
      // Try the next source if this one is malformed.
    }
  }

  return "http://localhost:3000";
}
