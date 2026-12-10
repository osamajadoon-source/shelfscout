import { GUIDES } from "./content";
import type { Guide } from "./types";

export type { Guide, Block, GuideSection } from "./types";
export { GUIDES };

export const guidePath = (g: Pick<Guide, "slug">) => `/guides/${g.slug}`;
export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

/** Guides that point at a hub (via `related` or their listings link), for linking back from that hub. */
export const guidesForPath = (path: string) =>
  GUIDES.filter((g) => g.listings?.moreHref === path || g.related.some((r) => r.href === path));
