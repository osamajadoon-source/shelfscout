import activeJson from "@/data/scholarships.json";
import archiveJson from "@/data/archive.json";
import type { DegreeLevel, FundingType, Scholarship } from "./types";
import { daysUntil, slugify, todayISO } from "./dates";
import type { ExplorerItem } from "@/components/Explorer";

export { daysUntil, slugify, todayISO };

export const SITE_URL = "https://useshelfscout.com";

const active = activeJson as Scholarship[];
const archived = archiveJson as Scholarship[];

export function isExpired(s: Scholarship, today = todayISO()): boolean {
  return s.status === "expired" || (s.deadline !== "Rolling" && s.deadline < today);
}

const byNewest = (a: Scholarship, b: Scholarship) =>
  b.date_added.localeCompare(a.date_added) || a.title.localeCompare(b.title);

/** Active (not past deadline) scholarships, newest first. */
export function getActiveScholarships(): Scholarship[] {
  return active.filter((s) => !isExpired(s)).sort(byNewest);
}

/** Every record with a page: active + archived (expired pages stay live). */
export function getAllScholarships(): Scholarship[] {
  const seen = new Set<string>();
  return [...active, ...archived].filter((s) => (seen.has(s.slug) ? false : (seen.add(s.slug), true))).sort(byNewest);
}

export function getScholarshipBySlug(slug: string): Scholarship | undefined {
  return getAllScholarships().find((s) => s.slug === slug);
}

/** Most recent date_added among active records (the "Added Today" feed). */
export function getLatestBatch(): { date: string | null; items: Scholarship[] } {
  const list = getActiveScholarships();
  const date = list[0]?.date_added ?? null;
  return { date, items: list.filter((s) => s.date_added === date) };
}

export function matchesDegree(s: Scholarship, level: "phd" | "masters"): boolean {
  const want: DegreeLevel = level === "phd" ? "PhD" : "Master's";
  return s.degree_level === want || s.degree_level === "Master's / PhD";
}

// ---- Hub definitions (programmatic SEO) ----
export const DEGREE_HUBS = {
  phd: { label: "PhD", heading: "PhD Scholarships & Funded Doctoral Positions" },
  masters: { label: "Master's", heading: "Master's Scholarships" },
} as const;
export type DegreeHub = keyof typeof DEGREE_HUBS;

export const FUNDING_HUBS: Record<string, { label: FundingType; heading: string }> = {
  "fully-funded": { label: "Fully Funded", heading: "Fully Funded Master's & PhD Scholarships" },
  partial: { label: "Partial", heading: "Partial Master's & PhD Scholarships" },
  "stipend-tuition": { label: "Stipend + Tuition", heading: "Stipend + Tuition Scholarships" },
};

export const getByDegree = (level: DegreeHub) => getActiveScholarships().filter((s) => matchesDegree(s, level));
export const getByFunding = (slug: string) =>
  getActiveScholarships().filter((s) => s.funding_type === FUNDING_HUBS[slug]?.label);

/** Named host countries of a record: its single host_country, or for "Multiple" the known study countries. */
export function hostCountriesOf(s: Scholarship): string[] {
  if (s.host_country === "Unspecified") return [];
  if (s.host_country === "Multiple") return s.host_countries ?? [];
  return [s.host_country];
}

/** Countries with at least one record (active or archived), for /country/[slug]. */
export function getCountries(): { slug: string; name: string; count: number }[] {
  const map = new Map<string, { name: string; count: number }>();
  for (const s of getAllScholarships()) {
    for (const name of hostCountriesOf(s)) {
      const slug = slugify(name);
      const cur = map.get(slug) ?? { name, count: 0 };
      if (!isExpired(s)) cur.count++;
      map.set(slug, cur);
    }
  }
  return [...map.entries()].map(([slug, v]) => ({ slug, ...v })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const getByCountry = (slug: string) =>
  getActiveScholarships().filter((s) => hostCountriesOf(s).some((c) => slugify(c) === slug));

/** Field-of-study hubs (/field/[slug]) from the discipline field. Indexed once they have FIELD_HUB_MIN listings. */
export const FIELD_HUB_MIN = 3;
const knownField = (d: string) => d !== "Unspecified" && d !== "Any discipline";
export function getFields(): { slug: string; name: string; count: number }[] {
  const map = new Map<string, { name: string; count: number }>();
  for (const s of getAllScholarships()) {
    if (!knownField(s.discipline)) continue;
    const slug = slugify(s.discipline);
    const cur = map.get(slug) ?? { name: s.discipline, count: 0 };
    if (!isExpired(s)) cur.count++;
    map.set(slug, cur);
  }
  return [...map.entries()].map(([slug, v]) => ({ slug, ...v })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
export const getByField = (slug: string) => getActiveScholarships().filter((s) => knownField(s.discipline) && slugify(s.discipline) === slug);

export const getDisciplines = () => [...new Set(getActiveScholarships().map((s) => s.discipline))].sort();

const mix = (str: string) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** Related scholarships for internal linking: same degree, then country, then discipline. */
export function getRelated(s: Scholarship, n = 4): Scholarship[] {
  const score = (o: Scholarship) =>
    (o.degree_level === s.degree_level ? 2 : 0) +
    (o.host_country === s.host_country && !["Multiple", "Unspecified"].includes(s.host_country) ? 2 : 0) +
    (knownField(s.discipline) && o.discipline === s.discipline ? 3 : 0) +
    (o.source_name === s.source_name ? 1 : 0);
  return getActiveScholarships()
    .filter((o) => o.slug !== s.slug)
    .map((o) => [o, score(o)] as const)
    // Ties broken by a per-page hash so pages in the same field don't all show the same four.
    .sort((a, b) => b[1] - a[1] || mix(a[0].slug + s.slug) - mix(b[0].slug + s.slug))
    .slice(0, n)
    .map(([o]) => o);
}


/** Slim records for the client-side search/filter UI. */
export const toExplorerItems = (list: Scholarship[]): ExplorerItem[] =>
  list.map(({ id, slug, title, institution, host_country, degree_level, funding_type, discipline, deadline, date_added, source_name }) => ({
    id, slug, title, institution, host_country, degree_level, funding_type, discipline, deadline, date_added, source_name,
  }));
