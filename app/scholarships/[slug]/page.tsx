import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DeadlineBadge, formatDate } from "@/components/DeadlineBadge";
import { ScholarshipGrid } from "@/components/ScholarshipCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { scholarshipMetadata } from "@/lib/seo/metadata";
import { scholarshipPageGraph } from "@/lib/seo/jsonld";
import { scholarshipFaqs } from "@/lib/seo/faq";
import { FUNDING_HUBS, getAllScholarships, getCountries, getRelated, getScholarshipBySlug, isExpired, slugify } from "@/lib/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllScholarships().map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getScholarshipBySlug((await params).slug);
  return s ? scholarshipMetadata(s) : {};
}

const linkCls = "text-brand-700 hover:underline";

export default async function ScholarshipPage({ params }: Props) {
  const s = getScholarshipBySlug((await params).slug);
  if (!s) notFound();
  const expired = isExpired(s);
  const related = getRelated(s);
  const faqs = scholarshipFaqs(s);
  const countrySlug = slugify(s.host_country);
  const hasCountryHub = getCountries().some((c) => c.slug === countrySlug);
  const degreeHub = s.degree_level === "PhD" ? "phd" : "masters";
  const degreeLabel = s.degree_level === "PhD" ? "PhD" : "Master's";
  const fundingHub = Object.entries(FUNDING_HUBS).find(([, v]) => v.label === s.funding_type)?.[0];
  const deadlineText = s.deadline === "Rolling" ? "Rolling (no fixed deadline)" : formatDate(s.deadline);

  const facts: [string, React.ReactNode][] = [
    ["Host country", hasCountryHub ? <Link className={linkCls} href={`/country/${countrySlug}`}>{s.host_country}</Link>
      : s.host_country === "Multiple" && s.host_countries?.length ? (
        <>Multiple, including{" "}{s.host_countries.map((c, i) => (
          <span key={c}>{i > 0 && ", "}<Link className={linkCls} href={`/country/${slugify(c)}`}>{c}</Link></span>
        ))}</>
      ) : s.host_country],
    ["Host institution", s.institution],
    ["Degree level", <Link key="dl" className={linkCls} href={`/degree/${degreeHub}`}>{s.degree_level}</Link>],
    ["Funding coverage", fundingHub ? <Link key="f" className={linkCls} href={`/funding/${fundingHub}`}>{s.funding_type}</Link> : s.funding_type],
    ["Eligible nationalities", s.eligible_nationalities],
    ["Discipline", s.discipline],
    ["Application deadline", <span key="d" className="inline-flex flex-wrap items-center gap-2">{deadlineText} <DeadlineBadge deadline={s.deadline} expired={expired} /></span>],
    ["Source portal", <a key="s" className={linkCls} href={s.source_url} rel="noopener" target="_blank">{s.source_name}</a>],
    ["Date indexed", formatDate(s.date_added)],
  ];

  return (
    <article>
      <JsonLd data={scholarshipPageGraph(s, faqs)} />
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: degreeLabel, href: `/degree/${degreeHub}` }, { name: s.title }]} />

      {expired && (
        <div role="status" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <p className="font-semibold">Expired: this application cycle has closed.</p>
          <p className="mt-1 text-sm">
            Many scholarships reopen every year.{" "}
            <a href={s.source_url} rel="noopener" target="_blank" className="font-medium underline">View the current cycle on {s.source_name}</a>{" "}
            or browse <Link href={`/degree/${degreeHub}`} className="font-medium underline">active {degreeLabel} scholarships</Link>.
          </p>
        </div>
      )}

      <header>
        <h1 className="text-3xl font-bold leading-tight">{s.title}</h1>
        <p className="mt-2 text-slate-600">{s.institution} · {s.host_country}</p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <section aria-labelledby="summary-h">
            <h2 id="summary-h" className="text-xl font-semibold">Summary</h2>
            <p className="mt-2 text-lg leading-relaxed text-slate-800">{s.summary}</p>
          </section>

          <a
            href={s.source_url}
            rel="noopener"
            target="_blank"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-brand-700"
          >
            {expired ? `View current cycle on ${s.source_name}` : `Apply on official source (${s.source_name})`} <span aria-hidden="true">↗</span>
          </a>
          <p className="mt-2 text-xs text-slate-500">Opens in a new tab. Always confirm details on the official page.</p>

          <section aria-labelledby="faq-h" className="mt-10">
            <h2 id="faq-h" className="text-xl font-semibold">Frequently asked questions</h2>
            <div className="mt-3 space-y-3">
              {faqs.map((f) => (
                <details key={f.question} open className="group rounded-lg border border-slate-200 bg-white p-4">
                  <summary className="cursor-pointer list-none font-semibold marker:hidden">
                    <h3 className="inline">{f.question}</h3>
                  </summary>
                  <p className="mt-2 text-slate-700">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {s.also_listed_on?.length ? (
            <section aria-labelledby="sources-h" className="mt-10">
              <h2 id="sources-h" className="text-xl font-semibold">Also listed on</h2>
              <ul className="mt-2 list-disc pl-5">
                {s.also_listed_on.map((o) => (
                  <li key={o.source_url}><a href={o.source_url} rel="noopener" target="_blank" className={linkCls}>{o.source_name}</a></li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside aria-labelledby="facts-h" className="order-first lg:order-last lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 id="facts-h" className="mb-3 text-lg font-semibold">At a glance</h2>
            <dl className="text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 border-t border-slate-100 py-2 first:border-0">
                  <dt className="font-medium text-slate-500">{k}</dt>
                  <dd className="text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-h" className="mt-12">
          <h2 id="related-h" className="mb-4 text-xl font-semibold">Related scholarships</h2>
          <ScholarshipGrid items={related} />
        </section>
      )}
    </article>
  );
}
