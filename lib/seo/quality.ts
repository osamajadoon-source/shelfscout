/**
 * "Index only if there is enough real detail." Google left most near-identical listing pages as
 * "Crawled - currently not indexed", so a listing page is indexable only when its own facts make it
 * distinct. Thin pages stay live and linked (noindex, follow) and leave the sitemap; they become
 * indexable automatically once the scanner finds more facts (e.g. scanner/enrich.py).
 */
import type { Scholarship } from "@/lib/types";

export const INDEX_MIN_SCORE = 3;

const known = (v: string | undefined, ...unknown: string[]) => !!v && !unknown.includes(v);

export function detailScore(s: Scholarship): number {
  let score = 0;
  if (s.about && s.about.length >= 80) score += 2; // programme's own description
  if (s.deadline !== "Rolling") score += 1;
  if (known(s.discipline, "Unspecified", "Any discipline")) score += 1;
  if (known(s.host_country, "Unspecified", "Multiple") || (s.host_countries?.length ?? 0) > 0) score += 1;
  if (known(s.institution, "Unspecified", "Erasmus Mundus consortium")) score += 1;
  if (s.duration_months) score += 1;
  if (known(s.eligible_nationalities, "All nationalities")) score += 1;
  return score;
}

export const isIndexable = (s: Scholarship) => detailScore(s) >= INDEX_MIN_SCORE;
