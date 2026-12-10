/**
 * JSON-LD builders. Each returns a plain object; render with <JsonLd data={...} />.
 * Combine several nodes on one page with graph([...]).
 */
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, SOURCE_PORTALS, absoluteUrl } from "./config";
import type { FaqItem } from "./faq";
import type { Scholarship } from "@/lib/types";
import { isExpired } from "@/lib/data";
import { asList, isRolling } from "./utils";

type Node = Record<string, unknown>;
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

export const graph = (nodes: Node[]) => ({
  "@context": "https://schema.org",
  "@graph": nodes.map(({ "@context": _c, ...n }) => n),
});

export const organizationLd = (): Node => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: absoluteUrl("/icon.png"),
  description: SITE_DESCRIPTION,
});

/** WebSite + SearchAction (sitelinks search box). Search lives at /search?q=. */
export const websiteLd = (): Node => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": SITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": ORG_ID },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

export const breadcrumbLd = (items: Array<{ name: string; path: string }>): Node => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: absoluteUrl(it.path),
  })),
});

export const faqLd = (faqs: FaqItem[]): Node => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
});

const realCountry = (s: Scholarship) => !/^(multiple|unspecified)$/i.test(s.host_country);

const credential = (s: Scholarship) =>
  s.degree_level === "PhD" ? "Doctoral degree" : s.degree_level === "Master's" ? "Master's degree" : "Master's or Doctoral degree";

/** MonetaryGrant for the award itself. */
export const grantLd = (s: Scholarship): Node => {
  const url = absoluteUrl(`/scholarships/${s.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "MonetaryGrant",
    "@id": `${url}#grant`,
    name: s.title,
    description: s.summary,
    url,
    sameAs: [s.source_url, ...(s.also_listed_on ?? []).map((o) => o.source_url)],
    funder: { "@type": "Organization", name: s.institution },
    fundedItem: { "@id": `${url}#program` },
    ...(realCountry(s) ? { areaServed: { "@type": "Country", name: s.host_country } } : {}),
    keywords: [s.degree_level, s.funding_type, ...asList(s.discipline)].filter(Boolean).join(", "),
    ...(isRolling(s) ? {} : { validThrough: s.deadline }),
  };
};

/** EducationalOccupationalProgram for the funded degree/position. */
export const programLd = (s: Scholarship): Node => {
  const url = absoluteUrl(`/scholarships/${s.slug}`);
  const nat = asList(s.eligible_nationalities).filter((n) => !/^all( nationalities)?$/i.test(n));
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalProgram",
    "@id": `${url}#program`,
    name: s.title,
    description: s.summary,
    url,
    provider: {
      "@type": "Organization",
      name: s.institution,
      ...(realCountry(s) ? { address: { "@type": "PostalAddress", addressCountry: s.host_country } } : {}),
    },
    educationalCredentialAwarded: credential(s),
    educationalProgramMode: "full-time",
    ...(asList(s.discipline).length ? { about: asList(s.discipline).map((d) => ({ "@type": "Thing", name: d })) } : {}),
    ...(isRolling(s) ? {} : { applicationDeadline: s.deadline }),
    ...(nat.length ? { eligibleRegion: nat.map((n) => ({ "@type": "Place", name: n })) } : {}),
    financialAidEligible: s.funding_type,
    offers: {
      "@type": "Offer",
      category: s.funding_type,
      url: s.source_url,
      ...(isRolling(s) ? {} : { validThrough: s.deadline }),
      availability: isExpired(s) ? "https://schema.org/Discontinued" : "https://schema.org/InStock",
    },
  };
};

/** WebPage wrapper that cites the original source (helps AI engines attribute facts). */
export const scholarshipPageLd = (s: Scholarship): Node => {
  const url = absoluteUrl(`/scholarships/${s.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url,
    url,
    name: s.title,
    description: s.summary,
    datePublished: s.date_added,
    isPartOf: { "@id": SITE_ID },
    publisher: { "@id": ORG_ID },
    mainEntity: { "@id": `${url}#grant` },
    citation: { "@type": "CreativeWork", name: `${s.title} on ${s.source_name}`, url: s.source_url },
    inLanguage: "en",
  };
};

/** Everything a /scholarships/[slug] page needs, as one @graph. */
export const scholarshipPageGraph = (s: Scholarship, faqs: FaqItem[]) =>
  graph([
    scholarshipPageLd(s),
    grantLd(s),
    programLd(s),
    breadcrumbLd([
      { name: "Home", path: "/" },
      { name: s.degree_level === "PhD" ? "PhD Scholarships" : "Master's Scholarships", path: s.degree_level === "PhD" ? "/degree/phd" : "/degree/masters" },
      { name: s.title, path: `/scholarships/${s.slug}` },
    ]),
    faqLd(faqs),
  ]);

/** Hub page: CollectionPage + ItemList of the listed scholarships + breadcrumbs. */
export const hubPageGraph = (opts: { name: string; description: string; path: string; items: Scholarship[]; crumbs: Array<{ name: string; path: string }> }) =>
  graph([
    {
      "@type": "CollectionPage",
      "@id": absoluteUrl(opts.path),
      url: absoluteUrl(opts.path),
      name: opts.name,
      description: opts.description,
      isPartOf: { "@id": SITE_ID },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: opts.items.length,
        itemListElement: opts.items.slice(0, 50).map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: absoluteUrl(`/scholarships/${s.slug}`),
          name: s.title,
        })),
      },
    },
    breadcrumbLd(opts.crumbs),
  ]);

/** Homepage: Organization + WebSite(SearchAction) + DataCatalog describing the daily feed. */
export const homePageGraph = (latest: Scholarship[]) =>
  graph([
    organizationLd(),
    websiteLd(),
    {
      "@type": "Dataset",
      "@id": `${SITE_URL}/#dataset`,
      name: "ShelfScout daily Master's and PhD scholarship feed",
      description: `Scholarships collected daily from ${SOURCE_PORTALS.length} portals: ${SOURCE_PORTALS.map((p) => p.name).join(", ")}.`,
      url: SITE_URL,
      creator: { "@id": ORG_ID },
      isAccessibleForFree: true,
      license: absoluteUrl("/license"),
      dateModified: latest[0]?.date_added,
      isBasedOn: SOURCE_PORTALS.map((p) => p.url),
      distribution: [
        { "@type": "DataDownload", encodingFormat: "text/plain", contentUrl: absoluteUrl("/llms-full.txt") },
      ],
    },
  ]);

/** Guide article: Article + BreadcrumbList + FAQPage (FAQ text is rendered visibly on the page). */
export const guidePageGraph = (g: { title: string; description: string; path: string; published: string; updated: string; faqs: FaqItem[]; keyword: string }) =>
  graph([
    {
      "@type": "Article",
      "@id": `${absoluteUrl(g.path)}#article`,
      headline: g.title,
      description: g.description,
      url: absoluteUrl(g.path),
      mainEntityOfPage: absoluteUrl(g.path),
      datePublished: g.published,
      dateModified: g.updated,
      inLanguage: "en",
      keywords: g.keyword,
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      isPartOf: { "@id": SITE_ID },
      image: absoluteUrl("/og-default.png"),
    },
    breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Guides", path: "/guides" },
      { name: g.title, path: g.path },
    ]),
    ...(g.faqs.length ? [faqLd(g.faqs)] : []),
  ]);

/** /guides index: CollectionPage listing every guide. */
export const guidesIndexGraph = (guides: Array<{ title: string; path: string }>, description: string) =>
  graph([
    {
      "@type": "CollectionPage",
      "@id": absoluteUrl("/guides"),
      url: absoluteUrl("/guides"),
      name: "Scholarship guides",
      description,
      isPartOf: { "@id": SITE_ID },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: guides.length,
        itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(g.path), name: g.title })),
      },
    },
    breadcrumbLd([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }]),
  ]);
