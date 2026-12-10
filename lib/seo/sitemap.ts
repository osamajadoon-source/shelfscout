/**
 * Segmented XML sitemaps. /sitemap.xml is an index pointing at /sitemaps/<segment>.xml.
 * Everything is derived from data/*.json at build time, so each daily data commit refreshes it.
 */
import { DEGREE_HUBS, FIELD_HUB_MIN, FUNDING_HUBS, getByField, getFields, getActiveScholarships, getAllScholarships, getByDegree, getByFunding, getCountries, getByCountry, isExpired } from "@/lib/data";
import type { Scholarship } from "@/lib/types";
import { absoluteUrl } from "./config";
import { GUIDES, guidePath } from "@/lib/guides";
import { isIndexable } from "./quality";

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly";
  priority?: number;
}

export const SITEMAP_SEGMENTS = ["pages", "scholarships-phd", "scholarships-masters", "scholarships-masters-phd", "archive"] as const;
export type SitemapSegment = (typeof SITEMAP_SEGMENTS)[number];

const newest = (list: Scholarship[]) => list.reduce<string | undefined>((m, s) => (!m || s.date_added > m ? s.date_added : m), undefined);
const page = (s: Scholarship, expired: boolean): SitemapEntry => ({
  loc: absoluteUrl(`/scholarships/${s.slug}`),
  lastmod: s.date_added,
  changefreq: expired ? "monthly" : "weekly",
  priority: expired ? 0.3 : 0.8,
});

export function sitemapEntries(segment: SitemapSegment): SitemapEntry[] {
  const active = getActiveScholarships();
  const indexable = active.filter(isIndexable);
  switch (segment) {
    case "pages": {
      const out: SitemapEntry[] = [{ loc: absoluteUrl("/"), lastmod: newest(active), changefreq: "daily", priority: 1 }];
      out.push({ loc: absoluteUrl("/contact"), changefreq: "monthly", priority: 0.6 });
      out.push({ loc: absoluteUrl("/license"), changefreq: "monthly", priority: 0.3 });
      out.push({ loc: absoluteUrl("/guides"), lastmod: GUIDES.reduce((m, g) => (g.updated > m ? g.updated : m), ""), changefreq: "weekly", priority: 0.8 });
      for (const g of GUIDES) out.push({ loc: absoluteUrl(guidePath(g)), lastmod: g.updated, changefreq: "monthly", priority: 0.8 });
      for (const d of Object.keys(DEGREE_HUBS) as Array<keyof typeof DEGREE_HUBS>) {
        const items = getByDegree(d);
        if (items.length) out.push({ loc: absoluteUrl(`/degree/${d}`), lastmod: newest(items), changefreq: "daily", priority: 0.9 });
      }
      for (const f of Object.keys(FUNDING_HUBS)) {
        const items = getByFunding(f);
        if (items.length) out.push({ loc: absoluteUrl(`/funding/${f}`), lastmod: newest(items), changefreq: "daily", priority: 0.9 });
      }
      for (const f of getFields()) {
        if (f.count >= FIELD_HUB_MIN) out.push({ loc: absoluteUrl(`/field/${f.slug}`), lastmod: newest(getByField(f.slug)), changefreq: "daily", priority: 0.8 });
      }
      for (const c of getCountries()) {
        if (c.count > 0) out.push({ loc: absoluteUrl(`/country/${c.slug}`), lastmod: newest(getByCountry(c.slug)), changefreq: "daily", priority: 0.7 });
      }
      return out;
    }
    case "scholarships-phd":
      return indexable.filter((s) => s.degree_level === "PhD").map((s) => page(s, false));
    case "scholarships-masters":
      return indexable.filter((s) => s.degree_level === "Master's").map((s) => page(s, false));
    case "scholarships-masters-phd":
      return indexable.filter((s) => s.degree_level === "Master's / PhD").map((s) => page(s, false));
    case "archive":
      return getAllScholarships().filter((s) => isExpired(s) && isIndexable(s)).map((s) => page(s, true));
  }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function urlsetXml(entries: SitemapEntry[]): string {
  const rows = entries
    .map(
      (e) =>
        `  <url><loc>${esc(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}${e.changefreq ? `<changefreq>${e.changefreq}</changefreq>` : ""}${e.priority != null ? `<priority>${e.priority.toFixed(1)}</priority>` : ""}</url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}

export function sitemapIndexXml(): string {
  const rows = SITEMAP_SEGMENTS.map((seg) => {
    const entries = sitemapEntries(seg);
    const lastmod = entries.reduce<string | undefined>((m, e) => (e.lastmod && (!m || e.lastmod > m) ? e.lastmod : m), undefined);
    return `  <sitemap><loc>${absoluteUrl(`/sitemaps/${seg}.xml`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</sitemap>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</sitemapindex>\n`;
}

export const xmlResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
