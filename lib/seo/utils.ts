import type { DegreeLevel, Scholarship } from "@/lib/types";

export const slugify = (s: string): string =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const countrySlug = (country: string) => slugify(country);

export const asList = (v: string | string[] | undefined | null): string[] =>
  !v ? [] : Array.isArray(v) ? v.filter(Boolean) : v.split(/\s*[;,|]\s*/).filter(Boolean);

export const listText = (v: string | string[] | undefined | null, fallback = "Not specified"): string => {
  const l = asList(v);
  return l.length ? l.join(", ") : fallback;
};

export const isRolling = (s: Pick<Scholarship, "deadline">) => !/^\d{4}-\d{2}-\d{2}$/.test(s.deadline);

/** "15 March 2027" style date, UTC-safe. */
export const formatDate = (iso: string): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const deadlineText = (s: Pick<Scholarship, "deadline">) =>
  isRolling(s) ? "Rolling (applications reviewed until filled)" : formatDate(s.deadline);

/** Degree levels a record counts toward, for hub pages. */
export const degreeKeys = (level: DegreeLevel): Array<"masters" | "phd"> =>
  level === "PhD" ? ["phd"] : level === "Master's" ? ["masters"] : ["masters", "phd"];

export const isFullyFunded = (s: Pick<Scholarship, "funding_type">) => /full/i.test(s.funding_type);

/** Truncate on a word boundary. */
export const clip = (text: string, max: number): string => {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[\s,;:.-]+$/, "")}…`;
};

/** Human text for host_country, which may be "Multiple" or "Unspecified". */
export const countryText = (c: string): string | null =>
  !c || /^unspecified$/i.test(c) ? null : /^multiple$/i.test(c) ? "multiple countries" : c;
