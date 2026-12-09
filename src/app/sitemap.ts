import type { MetadataRoute } from "next";
import { getRequestOrigin } from "@/lib/request-origin";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl(await getRequestOrigin());
  return ["/", "/play", "/checkout", "/support", "/privacy", "/terms", "/refund"]
    .map((pathname) => ({ url: new URL(pathname, siteUrl).href }));
}
