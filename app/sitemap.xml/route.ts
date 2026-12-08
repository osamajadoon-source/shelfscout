import { sitemapIndexXml, xmlResponse } from "@/lib/seo/sitemap";

export const dynamic = "force-static";

export function GET() {
  return xmlResponse(sitemapIndexXml());
}
