import Link from "next/link";
import { Explorer } from "@/components/Explorer";
import { JsonLd } from "@/components/seo/JsonLd";
import { homePageGraph } from "@/lib/seo/jsonld";
import { ScholarshipGrid } from "@/components/ScholarshipCard";
import { formatDate } from "@/components/DeadlineBadge";
import { DEGREE_HUBS, FUNDING_HUBS, getActiveScholarships, getCountries, getLatestBatch, toExplorerItems } from "@/lib/data";

export default function HomePage() {
  const all = getActiveScholarships();
  const latest = getLatestBatch();
  const countries = getCountries().filter((c) => c.count > 0).slice(0, 8);

  return (
    <>
      <JsonLd data={homePageGraph(all)} />
      <section className="rounded-2xl bg-gradient-to-br from-brand-900 to-brand-700 px-6 py-12 text-white sm:px-10">
        <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">
          New Master&apos;s &amp; PhD scholarships, every day
        </h1>
        <p className="mt-3 max-w-2xl text-brand-100">
          ShelfScout checks 10 leading scholarship portals every 24 hours and lists new funded Master&apos;s degrees,
          PhD studentships and fellowships in one place. {all.length} active listings right now.
        </p>
        <form action="/search" method="get" role="search" className="mt-6 flex max-w-2xl gap-2">
          <label htmlFor="hero-q" className="sr-only">Search scholarships</label>
          <input
            id="hero-q"
            name="q"
            type="search"
            placeholder="e.g. PhD engineering Germany"
            className="min-w-0 flex-1 rounded-lg border-0 bg-white px-4 py-3 placeholder:text-slate-500 text-base text-slate-900 shadow focus:outline-none focus:ring-2 focus:ring-white"
          />
          <button className="rounded-lg bg-white px-5 py-3 font-semibold text-brand-900 shadow hover:bg-brand-50">Search</button>
        </form>
        <ul className="mt-5 flex flex-wrap gap-2 text-sm" aria-label="Quick filters">
          {Object.entries(DEGREE_HUBS).map(([k, v]) => (
            <li key={k}><Link href={`/degree/${k}`} className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20">{v.label}</Link></li>
          ))}
          <li><Link href="/search?degree=Fellowship" className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20">Fellowship</Link></li>
          {Object.entries(FUNDING_HUBS).map(([k, v]) => (
            <li key={k}><Link href={`/funding/${k}`} className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20">{v.label}</Link></li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="added-today">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="added-today" className="text-2xl font-bold">Added today</h2>
          {latest.date && <p className="text-sm text-slate-600">Latest scan: {formatDate(latest.date)} · {latest.items.length} new</p>}
        </div>
        <ScholarshipGrid items={latest.items} />
      </section>

      <section className="mt-12" aria-labelledby="by-country">
        <h2 id="by-country" className="mb-4 text-2xl font-bold">Browse by country</h2>
        <ul className="flex flex-wrap gap-2">
          {countries.map((c) => (
            <li key={c.slug}>
              <Link href={`/country/${c.slug}`} className="inline-block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm hover:border-brand-600">
                {c.name} <span className="text-slate-500">({c.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="all-active">
        <h2 id="all-active" className="mb-4 text-2xl font-bold">All active scholarships</h2>
        <Explorer items={toExplorerItems(all)} />
      </section>
    </>
  );
}
