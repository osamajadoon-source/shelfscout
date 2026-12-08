// Pure helpers, safe to import from client components (no data import).
export const todayISO = () => new Date().toISOString().slice(0, 10);

/** Whole days from today until the deadline; null for Rolling. */
export function daysUntil(deadline: string, today = todayISO()): number | null {
  if (deadline === "Rolling") return null;
  return Math.round((Date.parse(deadline) - Date.parse(today)) / 86_400_000);
}

export function slugify(s: string): string {
  return s.replace(/['’]/g, "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
