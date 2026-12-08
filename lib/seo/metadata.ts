// STUB owned by the SEO/GEO workstream. Replace freely; keep these signatures.
import type { Metadata } from "next";
import type { Scholarship } from "@/lib/types";
import { SITE_URL } from "@/lib/data";

export function scholarshipMetadata(s: Scholarship): Metadata {
  const path = `/scholarships/${s.slug}`;
  return {
    title: `${s.title} (${s.degree_level}, ${s.host_country})`,
    description: s.summary.slice(0, 155),
    alternates: { canonical: path },
    openGraph: { title: s.title, description: s.summary, url: `${SITE_URL}${path}`, type: "article" },
  };
}

export function hubMetadata(h: { kind: "degree" | "funding" | "country"; slug: string; title: string; description: string; count: number }): Metadata {
  const path = `/${h.kind}/${h.slug}`;
  return {
    title: h.title,
    description: h.description,
    alternates: { canonical: path },
    openGraph: { title: h.title, description: h.description, url: `${SITE_URL}${path}` },
  };
}
