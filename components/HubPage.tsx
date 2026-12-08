import Link from "next/link";
import type { Scholarship } from "@/lib/types";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { ScholarshipGrid } from "./ScholarshipCard";
import { JsonLd } from "./seo/JsonLd";
import { hubPageGraph } from "@/lib/seo/jsonld";

export function HubPage({
  heading, intro, items, crumbs, siblings, path,
}: {
  heading: string;
  path: string;
  intro: string;
  items: Scholarship[];
  crumbs: Crumb[];
  siblings: { href: string; label: string }[];
}) {
  const latest = items[0]?.date_added;
  return (
    <>
      <JsonLd
        data={hubPageGraph({
          name: heading,
          description: intro,
          path,
          items,
          crumbs: crumbs.map((c) => ({ name: c.name, path: c.href ?? path })),
        })}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-3xl font-bold">{heading}</h1>
      <p className="mt-3 max-w-3xl text-slate-700">{intro}</p>
      <p className="mt-2 text-sm text-slate-500">
        {items.length} active listing{items.length === 1 ? "" : "s"}{latest ? ` · updated ${latest}` : ""}
      </p>
      <section className="mt-8" aria-label="Scholarships">
        <ScholarshipGrid items={items} headingLevel="h2" />
      </section>
      {siblings.length > 0 && (
        <nav aria-labelledby="explore-h" className="mt-12">
          <h2 id="explore-h" className="mb-3 text-lg font-semibold">Explore more</h2>
          <ul className="flex flex-wrap gap-2">
            {siblings.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm hover:border-brand-600">{s.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
