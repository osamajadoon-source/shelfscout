import Link from "next/link";
import type { Scholarship } from "@/lib/types";
import { DeadlineBadge } from "./DeadlineBadge";

export function ScholarshipCard({ s, headingLevel = "h3" }: { s: Scholarship; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-600 hover:shadow">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-medium text-brand-700">{s.degree_level}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">{s.funding_type}</span>
        <DeadlineBadge deadline={s.deadline} />
      </div>
      <H className="text-base font-semibold leading-snug">
        <Link href={`/scholarships/${s.slug}`} className="hover:text-brand-700 hover:underline">
          {s.title}
        </Link>
      </H>
      <p className="mt-1 text-sm text-slate-600">
        {s.institution} · {s.host_country}
      </p>
      <p className="mt-3 line-clamp-3 text-sm text-slate-700">{s.summary}</p>
      <p className="mt-auto pt-3 text-xs text-slate-500">
        via {s.source_name} · added {s.date_added}
      </p>
    </article>
  );
}

export function ScholarshipGrid({ items, headingLevel }: { items: Scholarship[]; headingLevel?: "h2" | "h3" }) {
  if (!items.length) return <p className="rounded-lg bg-white p-6 text-slate-600">No active scholarships here right now. New listings are added daily.</p>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <li key={s.id}>
          <ScholarshipCard s={s} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
