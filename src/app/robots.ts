import type { MetadataRoute } from "next";
import { getRequestOrigin } from "@/lib/request-origin";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = getSiteUrl(await getRequestOrigin());
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/payment/return", "/reset-password"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
