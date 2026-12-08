# ShelfScout architecture

ShelfScout (https://useshelfscout.com) is a statically generated Next.js 16 (App Router) + Tailwind CSS 4 site.
All content comes from JSON files in `data/`, committed to the repo. A daily GitHub Actions scan rewrites
those files and commits to `main`, which triggers a fresh Vercel deploy. No database, no runtime API.

## Workstreams and file ownership

| Workstream | Owns |
|---|---|
| A. Web app | `app/` pages (except SEO routes below), `components/` (except `components/seo/`), `lib/data.ts`, `lib/dates.ts`, `lib/types.ts`, `data/schema.json`, seed data |
| B. Daily scanner | `scripts/daily_scan.*`, `scripts/sources/*`, `.github/workflows/daily-scholarships.yml`, writes `data/scholarships.json`, `data/archive.json`, `data/scan-report.json` |
| C. SEO / GEO | `lib/seo/*`, `components/seo/*`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`, Search Console + Lighthouse checks |

`lib/seo/metadata.ts` and `components/seo/JsonLd.tsx` start as stubs from workstream A; workstream C replaces them, keeping the signatures.

## File tree

```
.
├── app/
│   ├── layout.tsx                 # shell, header/footer, base metadata
│   ├── globals.css                # Tailwind 4 + brand theme
│   ├── page.tsx                   # /  hero search, quick-filter pills, Added Today, country links, explorer
│   ├── search/page.tsx            # /search?q=&degree=&funding=&country=&discipline=  (noindex)
│   ├── scholarships/[slug]/page.tsx   # detail: at-a-glance table, summary, Apply CTA, FAQ, related, expired banner
│   ├── degree/[level]/page.tsx    # /degree/phd, /degree/masters
│   ├── funding/[type]/page.tsx    # /funding/fully-funded | partial | stipend-tuition
│   ├── country/[country]/page.tsx # /country/<slug>
│   ├── not-found.tsx
│   ├── sitemap.ts, robots.ts, llms.txt/, llms-full.txt/   # workstream C
├── components/
│   ├── Explorer.tsx               # client search + filter pills (only client component)
│   ├── ScholarshipCard.tsx, DeadlineBadge.tsx, Breadcrumbs.tsx, HubPage.tsx, SiteHeader.tsx, SiteFooter.tsx
│   └── seo/JsonLd.tsx             # workstream C
├── lib/
│   ├── types.ts                   # Scholarship type (mirrors data/schema.json)
│   ├── data.ts                    # loaders, hub definitions, related, filters
│   ├── dates.ts                   # pure helpers safe for client code
│   └── seo/                       # workstream C
├── data/
│   ├── schema.json                # JSON Schema for one record (source of truth)
│   ├── scholarships.json          # active records, newest first
│   ├── archive.json               # expired records (pages stay live)
│   └── scan-report.json           # scanner run stats (workstream B)
├── scripts/
│   ├── seed.mjs                   # seed data + reference id/slug implementation
│   └── daily_scan.*               # workstream B
└── .github/workflows/daily-scholarships.yml   # workstream B, 02:00 UTC + workflow_dispatch
```

## Data contract

See `data/schema.json`. Key rules:
- `id` = SHA-256 hex of `normalize(title) + "|" + normalize(institution || source_url)`.
- `slug` is unique across both files and never changes once published.
- `deadline` is `YYYY-MM-DD` or `Rolling`. A record past its deadline is treated as expired by the site even before the scanner archives it.
- `eligible_nationalities`, `discipline` are free-text strings; `host_country`/`institution` may be `Unspecified` (excluded from country hubs) and `host_country` may be `Multiple`.

## Rendering and freshness

Every page is pre-rendered at build time (`generateStaticParams`, `dynamicParams = false`). Deadline countdown badges are
computed at build time, so the daily data commit keeps them accurate. Expired scholarships keep their URL and show an
"Expired, view current cycle" banner instead of returning 404. Country hubs stay live once created.

## Deploy

Connect the repo to Vercel (framework preset: Next.js, no env vars needed) and point `useshelfscout.com` at it.
Each push to `main` (including the scanner's daily commit) redeploys.
