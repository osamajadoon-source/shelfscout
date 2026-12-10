import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDES, guidePath } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo/metadata";
import { guidesIndexGraph } from "@/lib/seo/jsonld";

const description =
  "Practical, fact-checked guides to winning funded Master's and PhD places: Erasmus Mundus, funded PhDs, country guides, motivation letters and references.";

export const metadata = pageMetadata({ title: "Scholarship guides for Master's and PhD applicants", description, path: "/guides" });

export default function GuidesIndex() {
  return (
    <>
      <JsonLd data={guidesIndexGraph(GUIDES.map((g) => ({ title: g.title, path: guidePath(g) })), description)} />
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Guides" }]} />
      <h1 className="text-3xl font-bold">Scholarship guides</h1>
      <p className="mt-3 max-w-3xl text-slate-700">{description} Each guide links to the open scholarships it covers.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug} className="rounded-xl border border-slate-200 bg-white p-5 hover:border-brand-600">
            <h2 className="text-lg font-semibold">
              <Link href={guidePath(g)} className="hover:text-brand-700 hover:underline">{g.title}</Link>
            </h2>
            <p className="mt-2 text-sm text-slate-600">{g.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
