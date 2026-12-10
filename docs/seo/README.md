# SEO and AI-search layer

| Concern | File |
|---|---|
| Site constants, 10 source portals | `lib/seo/config.ts` |
| `<title>`, description, canonical, Open Graph, Twitter, robots | `lib/seo/metadata.ts` |
| JSON-LD (WebSite+SearchAction, Organization, Dataset, WebPage, MonetaryGrant, EducationalOccupationalProgram, BreadcrumbList, FAQPage, CollectionPage/ItemList) | `lib/seo/jsonld.ts`, `components/seo/JsonLd.tsx` |
| Visible FAQ text (same text as FAQPage schema) | `lib/seo/faq.ts` |
| Segmented sitemaps: `/sitemap.xml` index → `/sitemaps/{pages,scholarships-phd,scholarships-masters,scholarships-masters-phd,archive}.xml` | `lib/seo/sitemap.ts`, `app/sitemap.xml/`, `app/sitemaps/[segment]/` |
| `/robots.txt` (search + AI crawlers allowed) | `app/robots.ts` |
| `/llms.txt`, `/llms-full.txt` | `lib/seo/llms.ts`, `app/llms*.txt/` |
| Editorial guides (`/guides`, `/guides/[slug]`), Article JSON-LD | `lib/guides/*`, `app/guides/`, `guidePageGraph` in `lib/seo/jsonld.ts` |
| Listing index rule (index only with enough real detail) | `lib/seo/quality.ts` |
| Field-of-study hubs `/field/[slug]` (indexed at 3+ listings) | `app/field/`, `getFields` in `lib/data.ts` |
| Keyword and content plan | `docs/seo/content-plan.md` |
| Search Console report + sitemap submit | `scripts/gsc-monitor.mjs`, `.github/workflows/seo-monitor.yml` |
| Domain, DNS TXT, OAuth/service account steps | `docs/seo/search-console-setup.md` |

All of it is generated at build time from `data/*.json`, so the daily data commit refreshes sitemaps and llms files on deploy. Don't add static `public/sitemap.xml` or `public/llms.txt`; they would shadow these routes.

## Using it in pages

```tsx
// app/layout.tsx
import { rootMetadata } from "@/lib/seo/metadata";
export const metadata = rootMetadata;

// app/page.tsx
<JsonLd data={homePageGraph(getActiveScholarships())} />

// app/scholarships/[slug]/page.tsx
export async function generateMetadata({ params }) { const s = getScholarshipBySlug((await params).slug)!; return scholarshipMetadata(s); }
const faqs = scholarshipFaqs(s);
<JsonLd data={scholarshipPageGraph(s, faqs)} />
<section aria-labelledby="faq"><h2 id="faq">Frequently asked questions</h2>{faqs.map(f => <details key={f.question}><summary><h3>{f.question}</h3></summary><p>{f.answer}</p></details>)}</section>

// hub pages
export const generateMetadata = async ({ params }) => hubMetadata({ kind: "country", slug, title: `Scholarships in ${name}`, count });
<JsonLd data={hubPageGraph({ name, description, path: `/country/${slug}`, items, crumbs: [{ name: "Home", path: "/" }, { name, path: `/country/${slug}` }] })} />
```

## Page-template rules (on-page / GEO)

- One `<h1>` per page (scholarship title, or hub H1). Summary card = `<dl>` with Host country, Institution, Degree level, Funding, Eligible nationalities, Deadline, Source portal, Date indexed. That table is what AI engines quote.
- First paragraph answers "what is it, who funds it, who can apply, when is the deadline" in two sentences.
- Render the FAQ visibly; schema must match visible text.
- "Apply on Official Source" link: `rel="noopener"` (not nofollow; it's a citation) and name the source in the link text.
- Related scholarships block (same degree/country) + links to the degree, country and funding hubs on every scholarship page.
- Expired pages: keep 200 status, show the banner, link to related open listings.

## Notes

- Google no longer shows FAQ rich results for most sites (since 2023) and has no rich result for Grant/Program types. They're kept because AI engines and Bing use them, and they cost nothing.
- Hubs with 0 active listings are `noindex` and dropped from the sitemap.
