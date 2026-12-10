/**
 * /llms.txt (concise index, per llmstxt.org) and /llms-full.txt (every active listing as
 * clean Markdown facts). Rebuilt on every deploy from data/*.json.
 */
import { DEGREE_HUBS, FUNDING_HUBS, getActiveScholarships, getAllScholarships, getCountries, isExpired } from "@/lib/data";
import type { Scholarship } from "@/lib/types";
import { SITE_DESCRIPTION, SITE_NAME, SOURCE_PORTALS, absoluteUrl } from "./config";
import { countryText, deadlineText, listText } from "./utils";
import { GUIDES, guidePath } from "@/lib/guides";

const link = (s: Scholarship) => absoluteUrl(`/scholarships/${s.slug}`);
const nearestDeadlineFirst = (a: Scholarship, b: Scholarship) =>
  (a.deadline === "Rolling" ? "9999" : a.deadline).localeCompare(b.deadline === "Rolling" ? "9999" : b.deadline);

const factLine = (s: Scholarship) =>
  `${s.degree_level}; ${s.funding_type}; ${countryText(s.host_country) ?? "location not specified"}; deadline ${deadlineText(s)}`;

export function buildLlmsTxt(): string {
  const active = getActiveScholarships();
  const updated = active[0]?.date_added ?? new Date().toISOString().slice(0, 10);
  const newest = active.slice(0, 25);
  const closing = active.filter((s) => s.deadline !== "Rolling").sort(nearestDeadlineFirst).slice(0, 15);
  const countries = getCountries().filter((c) => c.count > 0 && c.slug !== "multiple").slice(0, 30);

  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `Last updated: ${updated}. Active listings: ${active.length}. Each listing links to its official source; ShelfScout does not run or process applications. Facts (funding type, deadline, eligibility) are taken from the source listing on the date indexed and should be confirmed on the official page.`,
    "",
    `Sources scanned daily: ${SOURCE_PORTALS.map((p) => `[${p.name}](${p.url})`).join(", ")}.`,
    "",
    "## Directories",
    "",
    ...Object.entries(DEGREE_HUBS).map(([k, v]) => `- [${v.heading}](${absoluteUrl(`/degree/${k}`)}): all open ${v.label} listings, newest first`),
    ...Object.entries(FUNDING_HUBS).map(([k, v]) => `- [${v.heading}](${absoluteUrl(`/funding/${k}`)}): listings with funding type "${v.label}"`),
    "",
    "## Guides",
    "",
    ...GUIDES.map((g) => `- [${g.title}](${absoluteUrl(guidePath(g))}): ${g.summary}`),
    "",
    "## By country",
    "",
    ...countries.map((c) => `- [Scholarships in ${c.name}](${absoluteUrl(`/country/${c.slug}`)}): ${c.count} open`),
    "",
    "## Newest scholarships",
    "",
    ...newest.map((s) => `- [${s.title}](${link(s)}): ${factLine(s)}`),
    "",
    "## Closing soon",
    "",
    ...closing.map((s) => `- [${s.title}](${link(s)}): ${factLine(s)}`),
    "",
    "## Optional",
    "",
    `- [Full feed as Markdown](${absoluteUrl("/llms-full.txt")}): every active listing with eligibility, funding, deadline and source URL`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  ].join("\n");
}

const entry = (s: Scholarship) =>
  [
    `### ${s.title}`,
    "",
    `- URL: ${link(s)}`,
    `- Degree level: ${s.degree_level}`,
    `- Host country: ${countryText(s.host_country) ?? "Not specified"}`,
    `- Host institution: ${s.institution}`,
    `- Funding type: ${s.funding_type}`,
    `- Eligible nationalities: ${listText(s.eligible_nationalities)}`,
    `- Discipline: ${listText(s.discipline)}`,
    `- Application deadline: ${deadlineText(s)}`,
    `- Status: ${isExpired(s) ? "Expired" : "Open"}`,
    `- Official source: ${s.source_name}, ${s.source_url}`,
    ...(s.also_listed_on?.length ? [`- Also listed on: ${s.also_listed_on.map((o) => `${o.source_name} (${o.source_url})`).join("; ")}`] : []),
    `- Date indexed: ${s.date_added}`,
    "",
    s.summary,
    "",
  ].join("\n");

export function buildLlmsFullTxt(): string {
  const active = getActiveScholarships();
  const expiredCount = getAllScholarships().filter((s) => isExpired(s)).length;
  return [
    `# ${SITE_NAME}: full scholarship feed`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `Generated: ${active[0]?.date_added ?? ""}. ${active.length} open listings below, newest first (${expiredCount} expired listings are archived on the site and omitted here).`,
    "",
    "## Open scholarships",
    "",
    ...active.map(entry),
  ].join("\n");
}

export const textResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
