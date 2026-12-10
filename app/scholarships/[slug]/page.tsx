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
import { FIELD_HUB_MIN, FUNDING_HUBS, getAllScholarships, getCountries, getFields, getRelated, getScholarshipBySlug, isExpired, slugify } from "@/lib/data";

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
  const isErasmus = s.source_name === "Erasmus Mundus Catalogue";
  const deadlineText = s.deadline !== "Rolling" ? formatDate(s.deadline) : isErasmus ? "Not published in the catalogue" : "Rolling (no fixed deadline)";
  const field = getFields().find((f) => f.slug === slugify(s.discipline) && f.count >= FIELD_HUB_MIN);
  let sourceHost = "";
  try { sourceHost = new URL(s.source_url).hostname.replace(/^www\./, ""); } catch {}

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
    ["Field of study", field ? <Link key="fd" className={linkCls} href={`/field/${field.slug}`}>{s.discipline}</Link> : s.discipline],
    ...(s.duration_months ? [["Programme length", `${s.duration_months} months (${s.ects} ECTS)`] as [string, React.ReactNode]] : []),
    ["Application deadline", <span key="d" className="inline-flex flex-wrap items-center gap-2">{deadlineText} <DeadlineBadge deadline={s.deadline} expired={expired} /></span>],
    ["Source portal", <a key="s" className={linkCls} href={s.source_url} rel="noopener" target="_blank">{s.source_name}</a>],
    ...(s.project_url ? [["EU project record", <a key="p" className={linkCls} href={s.project_url} rel="noopener" target="_blank">Erasmus+ project page</a>] as [string, React.ReactNode]] : []),
    ["Date indexed", formatDate(s.date_added)],
  ];

  const steps: React.ReactNode[] = isErasmus
    ? [
        <>Open the <a className={linkCls} href={s.source_url} rel="noopener" target="_blank">{s.acronym ?? "programme"} website{sourceHost ? ` (${sourceHost})` : ""}</a> and find its admission or &quot;how to apply&quot; page for the next intake.</>,
        <>Note the scholarship deadline. Most Erasmus Mundus programmes close between about October and February for a September start.</>,
        <>Check the entry requirements: the Bachelor&apos;s field it accepts{s.discipline !== "Unspecified" ? ` (this one is in ${s.discipline})` : ""}, grades, and the English test it takes.</>,
        <>Prepare a tailored <Link className={linkCls} href="/guides/scholarship-motivation-letter">motivation letter</Link>, two <Link className={linkCls} href="/guides/scholarship-recommendation-letter">recommendation letters</Link>, your CV, transcripts and passport.</>,
        <>Submit on the programme&apos;s own portal and ask to be considered for the Erasmus Mundus scholarship. See the full <Link className={linkCls} href="/guides/erasmus-mundus-scholarship">Erasmus Mundus guide</Link>.</>,
      ]
    : [
        <>Read the full call on <a className={linkCls} href={s.source_url} rel="noopener" target="_blank">{s.source_name}</a> and the funder&apos;s own page{s.deadline !== "Rolling" && !expired ? `, and plan to submit well before ${formatDate(s.deadline)}` : ""}.</>,
        <>Check eligibility: {s.eligible_nationalities === "All nationalities" ? "no nationality limit is listed, but confirm it on the official page" : `it is aimed at applicants from ${s.eligible_nationalities}`}.</>,
        s.degree_level === "PhD"
          ? <>Prepare a CV, research proposal and references. See <Link className={linkCls} href="/guides/how-to-apply-for-fully-funded-phd">how to apply for a funded PhD</Link>.</>
          : <>Prepare a tailored <Link className={linkCls} href="/guides/scholarship-motivation-letter">motivation letter</Link>, references, transcripts and an English test score if required.</>,
        <>Submit through the official application route named in the call.</>,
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
        <p className="mt-2 text-slate-600">
          {s.acronym ? `${s.acronym} · ` : ""}{s.institution} · {s.host_country === "Multiple" && s.host_countries?.length ? `Multiple countries, including ${s.host_countries.join(", ")}` : s.host_country}
          {s.duration_months ? ` · ${s.duration_months} months` : ""}
        </p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <section aria-labelledby="summary-h">
            <h2 id="summary-h" className="text-xl font-semibold">Summary</h2>
            <p className="mt-2 text-lg leading-relaxed text-slate-800">{s.summary}</p>
          </section>

          {s.about && (
            <section aria-labelledby="about-h" className="mt-8">
              <h2 id="about-h" className="text-xl font-semibold">About this programme</h2>
              <blockquote cite={s.source_url} className="mt-2 border-l-4 border-brand-100 pl-4 text-slate-800">
                <p>{s.about}</p>
              </blockquote>
              <p className="mt-1 text-xs text-slate-500">
                From the programme&apos;s website, <a className={linkCls} href={s.source_url} rel="noopener" target="_blank">{sourceHost || s.source_url}</a>
                {s.details_checked ? `, checked ${formatDate(s.details_checked)}` : ""}.
              </p>
            </section>
          )}

          <a
            href={s.source_url}
            rel="noopener"
            target="_blank"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-brand-700"
          >
            {expired ? `View current cycle on ${s.source_name}` : `Apply on official source (${s.source_name})`} <span aria-hidden="true">↗</span>
          </a>
          <p className="mt-2 text-xs text-slate-500">Opens in a new tab. Always confirm details on the official page.</p>

          <section aria-labelledby="apply-h" className="mt-10">
            <h2 id="apply-h" className="text-xl font-semibold">How to apply</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-6 text-slate-700">
              {steps.map((st, i) => <li key={i}>{st}</li>)}
            </ol>
          </section>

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
          {field && (
            <p className="mt-4">
              <Link href={`/field/${field.slug}`} className="font-medium text-brand-700 hover:underline">
                See all {field.count} {s.discipline} scholarships →
              </Link>
            </p>
          )}
        </section>
      )}
    </article>
  );
}
