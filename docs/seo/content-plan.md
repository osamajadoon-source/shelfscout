# Keyword and content plan (Dec 2026)

Goal: more Google and AI-search traffic from people who are ready to apply. Free tools only.

## Where we can win

- **Inventory**: ~213 active listings, ~199 of them Erasmus Mundus joint Master's (from the official catalogue), plus a few PhD and UK/France scholarships. Pages that match what we actually list will rank and convert; generic "scholarships" pages won't.
- **Competition**: head terms ("scholarships", "fully funded scholarships") belong to big sites with years of links. We target long-tail, high-intent searches where a specific, fact-checked page can rank within months.
- **Our edge**: daily-updated listings embedded in every guide, official sources cited, and clean structured data that AI answers can quote.

## Keyword clusters (priority order)

| # | Cluster | Example searches (target page) | Page type | Status |
|---|---|---|---|---|
| 1 | Erasmus Mundus | erasmus mundus scholarship 2027, erasmus mundus eligibility, erasmus mundus amount per month, erasmus mundus deadline | `/guides/erasmus-mundus-scholarship` | Built |
| 2 | Erasmus Mundus by field | erasmus mundus data science / public health / engineering / environmental masters | Discipline hubs `/discipline/[slug]` (only fields with 5+ listings) | Next |
| 3 | Country study guides | scholarships in france for international students, eiffel scholarship 2027, scholarships in belgium/italy/uk for international students | `/guides/scholarships-in-<country>` linked both ways with `/country/<slug>` | France built; UK, Belgium, Italy next |
| 4 | Funded PhD | how to apply for fully funded phd, funded phd positions europe, phd scholarships for international students | `/guides/how-to-apply-for-fully-funded-phd` + `/degree/phd` | Built |
| 5 | Application help | scholarship motivation letter, recommendation letter for scholarship, scholarship application timeline | 3 guides; these also feed the paid `/contact` help | Built |
| 6 | Nationality | scholarships for pakistani / nigerian / indian / bangladeshi students 2027 | Guides per nationality that list programmes open to all nationalities plus country-specific schemes | Later (needs careful per-country facts) |
| 7 | Deadline-driven | scholarships closing in january 2027, scholarships deadline march 2027 | Monthly "closing soon" page built from data | Later |

## Rules for every new page

1. Answer the search in the first two sentences (the `summary` field).
2. Check every number against an official source and list that source on the page. Set `updated` when re-checked.
3. Embed live listings that match the page, and link to the matching hub. The hub links back automatically (`guidesForPath`).
4. At least ~700 words of real help, or don't publish. No near-duplicate pages per keyword.
5. One H1, a table where comparison helps, a visible FAQ (it is also the FAQPage JSON-LD).

## How to add a guide

Add an object to `lib/guides/content.ts` and put it in `GUIDES`. The route, sitemap, llms.txt, footer, `/guides` index, JSON-LD and hub back-links pick it up at build time.

## Measuring (free)

- Search Console (daily `seo-monitor.yml`): watch impressions per guide URL after 2–6 weeks, then queries at positions 8–20 to improve.
- Bing Webmaster Tools (free): import from Search Console; its Keyword Research tool gives free search volumes.
- Google autocomplete, "People also ask" and Google Trends to pick the next topics and FAQ questions.
- Re-check facts on every guide each August–September, when new scholarship rounds open.
