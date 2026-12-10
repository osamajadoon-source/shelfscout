import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GuideBlock } from "@/components/GuideBody";
import { ScholarshipGrid } from "@/components/ScholarshipCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { FIELD_HUB_MIN, getActiveScholarships, getFields } from "@/lib/data";
import { detailScore } from "@/lib/seo/quality";
import { GUIDES, getGuide, guidePath } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo/metadata";
import { guidePageGraph } from "@/lib/seo/jsonld";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  return pageMetadata({
    title: g.metaTitle,
    description: g.description,
    path: guidePath(g),
    type: "article",
    publishedTime: g.published,
    modifiedTime: g.updated,
  });
}

export default async function GuidePage({ params }: Props) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  // Listings with the most real detail first.
  const all = g.listings ? getActiveScholarships().filter(g.listings.filter).sort((a, b) => detailScore(b) - detailScore(a)) : [];
  const fields = g.showFields ? getFields().filter((f) => f.count >= FIELD_HUB_MIN) : [];
  const listed = all.slice(0, g.listings?.limit ?? 0);
  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd data={guidePageGraph({ ...g, path: guidePath(g) })} />
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Guides", href: "/guides" }, { name: g.title }]} />
      <h1 className="text-3xl font-bold">{g.title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        Updated <time dateTime={g.updated}>{g.updated}</time> · By the ShelfScout team
      </p>
      <p className="mt-4 text-lg text-slate-800">{g.summary}</p>

      <nav aria-labelledby="toc-h" className="mt-6 rounded-lg border border-slate-200 bg-white p-4 text-sm">
        <h2 id="toc-h" className="font-semibold">On this page</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          {g.sections.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} className="text-brand-700 hover:underline">{s.heading}</a></li>
          ))}
          {g.listings && <li><a href="#listings" className="text-brand-700 hover:underline">{g.listings.heading}</a></li>}
          {g.faqs.length > 0 && <li><a href="#faq" className="text-brand-700 hover:underline">Frequently asked questions</a></li>}
        </ol>
      </nav>

      <div className="mt-8 space-y-10 leading-relaxed text-slate-700">
        {g.sections.map((s) => (
          <section key={s.id} aria-labelledby={s.id}>
            <h2 id={s.id} className="mb-3 scroll-mt-4 text-2xl font-semibold text-slate-900">{s.heading}</h2>
            <div className="space-y-4">
              {s.blocks.map((b, i) => <GuideBlock key={i} block={b} />)}
            </div>
          </section>
        ))}
      </div>

      {g.listings && (
        <section aria-labelledby="listings" className="mt-12">
          <h2 id="listings" className="mb-1 scroll-mt-4 text-2xl font-semibold">{g.listings.heading}</h2>
          <p className="mb-4 text-sm text-slate-500">{all.length} open right now, updated daily. Confirm details on the official source.</p>
          <ScholarshipGrid items={listed} headingLevel="h3" />
          {all.length > listed.length && (
            <p className="mt-4"><Link href={g.listings.moreHref} className="font-medium text-brand-700 hover:underline">{g.listings.moreLabel} →</Link></p>
          )}
        </section>
      )}

      {fields.length > 0 && (
        <nav aria-labelledby="fields-h" className="mt-8">
          <h2 id="fields-h" className="mb-3 text-lg font-semibold">Browse by field of study</h2>
          <ul className="flex flex-wrap gap-2">
            {fields.map((f) => (
              <li key={f.slug}>
                <Link href={`/field/${f.slug}`} className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm hover:border-brand-600">{f.name} ({f.count})</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {g.faqs.length > 0 && (
        <section aria-labelledby="faq" className="mt-12">
          <h2 id="faq" className="mb-3 scroll-mt-4 text-2xl font-semibold">Frequently asked questions</h2>
          <div className="space-y-3">
            {g.faqs.map((f) => (
              <details key={f.question} className="rounded-lg border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer"><h3 className="inline font-medium">{f.question}</h3></summary>
                <p className="mt-2 text-slate-700">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {g.sources.length > 0 && (
        <section aria-labelledby="sources-h" className="mt-12 text-sm text-slate-600">
          <h2 id="sources-h" className="mb-2 font-semibold text-slate-900">Official sources</h2>
          <ul className="list-disc space-y-1 pl-5">
            {g.sources.map((s) => (
              <li key={s.url}><a href={s.url} rel="noopener" className="text-brand-700 hover:underline">{s.name}</a></li>
            ))}
          </ul>
          <p className="mt-2">Rules and amounts can change each year. Always check the official source before applying.</p>
        </section>
      )}

      <nav aria-labelledby="related-h" className="mt-12">
        <h2 id="related-h" className="mb-3 text-lg font-semibold">Keep reading</h2>
        <ul className="flex flex-wrap gap-2">
          {[...g.related, { href: "/guides", label: "All guides" }].map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm hover:border-brand-600">{r.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
