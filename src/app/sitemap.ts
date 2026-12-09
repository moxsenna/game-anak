import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/play", "/checkout", "/support", "/privacy", "/terms", "/refund"]
    .map((pathname) => ({ url: new URL(pathname, SITE_URL).href }));
}
