import { SITEMAP_SEGMENTS, type SitemapSegment, sitemapEntries, urlsetXml, xmlResponse } from "@/lib/seo/sitemap";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Served as /sitemaps/pages.xml, /sitemaps/scholarships-phd.xml, ... */
export function generateStaticParams() {
  return SITEMAP_SEGMENTS.map((s) => ({ segment: `${s}.xml` }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ segment: string }> }) {
  const { segment } = await ctx.params;
  const seg = segment.replace(/\.xml$/, "") as SitemapSegment;
  if (!SITEMAP_SEGMENTS.includes(seg)) return new Response("Not found", { status: 404 });
  return xmlResponse(urlsetXml(sitemapEntries(seg)));
}
