import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL, TWITTER_HANDLE, absoluteUrl } from "./config";
import type { Scholarship } from "@/lib/types";
import { isExpired } from "@/lib/data";
import { clip, countryText, deadlineText, isRolling } from "./utils";
import { isIndexable } from "./quality";

interface PageMetaInput {
  title: string; // without the brand suffix
  description: string;
  path: string; // canonical path, e.g. "/degree/phd"
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}

/** Root layout metadata: `export const metadata = rootMetadata;` in app/layout.tsx. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/", types: { "text/plain": [{ url: "/llms.txt", title: "llms.txt" }] } },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: "/",
    title: `${SITE_NAME}: ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: { card: "summary_large_image", site: TWITTER_HANDLE, creator: TWITTER_HANDLE },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export function pageMetadata(p: PageMetaInput): Metadata {
  const description = clip(p.description, 158);
  const images = [{ url: p.image || DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: p.title }];
  return {
    title: p.title,
    description,
    alternates: { canonical: absoluteUrl(p.path) },
    openGraph: {
      type: p.type || "website",
      url: absoluteUrl(p.path),
      title: p.title,
      description,
      siteName: SITE_NAME,
      images,
      ...(p.type === "article" ? { publishedTime: p.publishedTime, modifiedTime: p.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: p.title, description, images: images.map((i) => i.url) },
    robots: p.noindex ? { index: false, follow: true } : undefined,
  };
}

/** generateMetadata for /scholarships/[slug]. Indexable only with enough real detail (lib/seo/quality.ts). */
export function scholarshipMetadata(s: Scholarship): Metadata {
  const where = countryText(s.host_country);
  const deadline = isRolling(s) ? "Rolling deadline" : `Deadline ${deadlineText(s)}`;
  const prefix = isExpired(s) ? "Expired: " : "";
  const tail = where && where !== "multiple countries" ? ` (${s.degree_level}, ${where})` : ` (${s.degree_level})`;
  const name = s.acronym && !s.title.toLowerCase().includes(s.acronym.toLowerCase()) ? `${s.title} (${s.acronym})` : s.title;
  const full = `${prefix}${name}${tail}`;
  return pageMetadata({
    // Keep under ~60 chars: drop the (degree, country) tail before truncating the name itself.
    title: full.length <= 60 ? full : clip(`${prefix}${s.title}`, 60),
    description: s.about
      ? `${s.funding_type} ${s.degree_level}${s.duration_months ? `, ${s.duration_months} months` : ""}. ${s.about}`
      : `${s.funding_type} ${s.degree_level} scholarship at ${s.institution}${where ? `, ${where}` : ""}. ${deadline}. ${s.summary}`,
    path: `/scholarships/${s.slug}`,
    type: "article",
    publishedTime: s.date_added,
    noindex: !isIndexable(s),
  });
}

export interface HubMetaInput {
  kind: "degree" | "funding" | "country" | "field";
  slug: string;
  title: string; // e.g. "PhD Scholarships" or "Scholarships in Germany"
  description?: string;
  count: number; // active listings on the hub
  noindex?: boolean; // force noindex (e.g. a field hub with too few listings)
}

const year = () => new Date().getUTCFullYear();
/** Academic cycle label, e.g. "2026–2027". */
export const cycle = () => `${year()}–${year() + 1}`;

/** Path for a hub page; matches the app's routes. */
export const hubPath = (h: Pick<HubMetaInput, "kind" | "slug">) => `/${h.kind}/${h.slug}`;

/**
 * generateMetadata for /degree/[level], /funding/[type], /country/[country].
 * Adds the cycle year to the title when missing (long-tail intent), and noindexes empty hubs so thin
 * pages don't dilute the site until they have listings.
 */
export function hubMetadata(h: HubMetaInput): Metadata {
  // Use the page's own title; add the cycle year only if the page didn't include a year.
  const title = /\b20\d\d\b/.test(h.title) ? h.title : `${h.title} ${cycle()}`;
  const description =
    h.description ||
    `Browse ${h.count} open ${h.title.toLowerCase()} for Master's and PhD study, checked daily across 10 official portals. See funding, eligibility and deadlines, then apply on the official source.`;
  return pageMetadata({ title, description, path: hubPath(h), noindex: h.noindex || h.count === 0 });
}
