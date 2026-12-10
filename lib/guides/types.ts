import type { Scholarship } from "@/lib/types";
import type { FaqItem } from "@/lib/seo/faq";

/**
 * A content block. Strings may contain inline links written as [text](href);
 * internal hrefs start with "/", external ones with "https://".
 */
export type Block =
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { tip: string }
  | { table: { head: string[]; rows: string[][] } };

export interface GuideSection {
  id: string; // anchor
  heading: string;
  blocks: Block[];
}

export interface Guide {
  slug: string;
  /** H1 on the page. */
  title: string;
  /** <title> without brand suffix, keep under ~60 chars. */
  metaTitle: string;
  description: string; // meta description, ~150 chars
  /** Main search phrase this page targets (docs/seo/content-plan.md). */
  keyword: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD: bump when facts are re-checked
  /** Two-sentence direct answer shown under the H1 (what AI engines quote). */
  summary: string;
  sections: GuideSection[];
  faqs: FaqItem[];
  /** Live listings embedded in the guide, filtered from data/*.json at build time. */
  listings?: { heading: string; filter: (s: Scholarship) => boolean; limit: number; moreHref: string; moreLabel: string };
  /** Show links to every indexed field-of-study hub. */
  showFields?: boolean;
  /** Hubs and guides to link at the end. */
  related: { href: string; label: string }[];
  /** Official sources the facts were checked against. */
  sources: { name: string; url: string }[];
}
