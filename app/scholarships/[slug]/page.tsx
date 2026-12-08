import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DeadlineBadge, formatDate } from "@/components/DeadlineBadge";
import { ScholarshipGrid } from "@/components/ScholarshipCard";
import { scholarshipMetadata } from "@/lib/seo/metadata";
import { getAllScholarships, getRelated, getScholarshipBySlug, isExpired, slugify } from "@/lib/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllScholarships().map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getScholarshipBySlug((await params).slug);
  return s ? scholarshipMetadata(s) : {};
}

export default async function ScholarshipPage({ params }: Props) {
  const s = getScholarshipBySlug((await params).slug);
  if (!s) notFound();
  const expired = isExpired(s);
  const related = getRelated(s);
  const countrySlug = slugify(s.host_country);
  const degreeHub = s.degree_level === "PhD" ? "phd" : "masters";
  const deadlineText = s.deadline === "Rolling" ? "Rolling (no fixed deadline)" : formatDate(s.deadline);

  const facts: [string, React.ReactNode][] = [
    ["Host country", s.host_country !== "Unspecified" && s.host_country !== "Multiple" ? <Link className="text-brand-700 hover:underline" href={`/country/${countrySlug}`}>{s.host_country}</Link> : s.host_country],
    ["Host institution", s.institution],
    ["Degree level", s.degree_level],
    ["Funding coverage", s.funding_type],
    ["Eligible nationalities", s.eligible_nationalities],
    ["Discipline", s.discipline],
    ["Application deadline", <span key="d" className="inline-flex flex-wrap items-center gap-2">{deadlineText} <DeadlineBadge deadline={s.deadline} expired={expired} /></span>],
    ["Source portal", <a key="s" className="text-brand-700 hover:underline" href={s.source_url} rel="nofollow noopener" target="_blank">{s.source_name}</a>],
    ["Date indexed", formatDate(s.date_added)],
  ];

  const faqs = [
    { q: `Who is eligible for the ${s.title}?`, a: `Applicants from: ${s.eligible_nationalities}. The award is for ${s.degree_level} study in ${s.discipline.toLowerCase() === "any discipline" ? "any discipline" : s.discipline}. Check the official listing for full academic and language requirements.` },
    { q: `What does the ${s.title} cover?`, a: `Funding type: ${s.funding_type}. ${s.funding_type === "Fully Funded" ? "It is listed as fully funded, which usually means tuition and living costs are covered." : s.funding_type === "Stipend + Tuition" ? "It covers tuition fees plus a living stipend." : "It covers part of the cost of study."} Exact amounts are on the official source.` },
    { q: `When is the deadline for the ${s.title}?`, a: s.deadline === "Rolling" ? "This scholarship has a rolling or programme-specific deadline. Apply as early as possible." : `The application deadline is ${deadlineText}.${expired ? " This cycle has closed." : ""}` },
  ];

  return (
    <article>
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: s.degree_level === "PhD" ? "PhD" : "Master's", href: `/degree/${degreeHub}` },
          { name: s.title },
        ]}
      />

      {expired && (
        <div role="status" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <p className="font-semibold">Expired: this application cycle has closed.</p>
          <p className="mt-1 text-sm">
            Many scholarships reopen every year.{" "}
            <a href={s.source_url} rel="nofollow noopener" target="_blank" className="font-medium underline">View the current cycle on {s.source_name}</a>{" "}
            or browse <Link href={`/degree/${degreeHub}`} className="font-medium underline">active {s.degree_level === "PhD" ? "PhD" : "Master's"} scholarships</Link>.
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
            rel="nofollow noopener"
            target="_blank"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow hover:bg-brand-700"
          >
            {expired ? "View current cycle on official source" : "Apply on official source"} <span aria-hidden="true">↗</span>
          </a>
          <p className="mt-2 text-xs text-slate-500">Opens {s.source_name} in a new tab. Always confirm details on the official page.</p>

          <section aria-labelledby="faq-h" className="mt-10">
            <h2 id="faq-h" className="text-xl font-semibold">Frequently asked questions</h2>
            <dl className="mt-3 space-y-4">
              {faqs.map((f) => (
                <div key={f.q} className="rounded-lg border border-slate-200 bg-white p-4">
                  <dt className="font-semibold"><h3>{f.q}</h3></dt>
                  <dd className="mt-1 text-slate-700">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          {s.also_listed_on?.length ? (
            <section aria-labelledby="sources-h" className="mt-10">
              <h2 id="sources-h" className="text-xl font-semibold">Also listed on</h2>
              <ul className="mt-2 list-disc pl-5">
                {s.also_listed_on.map((o) => (
                  <li key={o.source_url}><a href={o.source_url} rel="nofollow noopener" target="_blank" className="text-brand-700 hover:underline">{o.source_name}</a></li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside aria-labelledby="facts-h" className="order-first lg:order-last lg:col-span-1">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 id="facts-h" className="mb-3 text-lg font-semibold">At a glance</h2>
            <table className="w-full text-sm">
              <tbody>
                {facts.map(([k, v]) => (
                  <tr key={k} className="border-t border-slate-100 first:border-0">
                    <th scope="row" className="py-2 pr-3 text-left align-top font-medium text-slate-500">{k}</th>
                    <td className="py-2 align-top text-slate-900">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
