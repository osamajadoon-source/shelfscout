"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DeadlineBadge } from "./DeadlineBadge";

export type ExplorerItem = {
  id: string;
  slug: string;
  title: string;
  institution: string;
  host_country: string;
  degree_level: string;
  funding_type: string;
  discipline: string;
  deadline: string;
  date_added: string;
  source_name: string;
};

const DEGREES = ["Master's", "PhD", "Fellowship"] as const;
const FUNDING = ["Fully Funded", "Partial", "Stipend + Tuition"] as const;

function matchDegree(i: ExplorerItem, d: string) {
  if (d === "Fellowship") return /fellowship/i.test(i.title);
  return i.degree_level === d || i.degree_level === "Master's / PhD";
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
        on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand-600"
      }`}
    >
      {children}
    </button>
  );
}

export function Explorer({ items, syncUrl = false, autoFocus = false }: { items: ExplorerItem[]; syncUrl?: boolean; autoFocus?: boolean }) {
  const [q, setQ] = useState("");
  const [degree, setDegree] = useState<string | null>(null);
  const [funding, setFunding] = useState<string | null>(null);
  const [country, setCountry] = useState("");
  const [discipline, setDiscipline] = useState("");

  // Read initial filters from the URL (?q=&degree=&funding=&country=&discipline=).
  useEffect(() => {
    if (!syncUrl) return;
    const p = new URLSearchParams(window.location.search);
    setQ(p.get("q") ?? "");
    setDegree(p.get("degree"));
    setFunding(p.get("funding"));
    setCountry(p.get("country") ?? "");
    setDiscipline(p.get("discipline") ?? "");
  }, [syncUrl]);

  useEffect(() => {
    if (!syncUrl) return;
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (degree) p.set("degree", degree);
    if (funding) p.set("funding", funding);
    if (country) p.set("country", country);
    if (discipline) p.set("discipline", discipline);
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [syncUrl, q, degree, funding, country, discipline]);

  const countries = useMemo(() => [...new Set(items.map((i) => i.host_country))].filter((c) => c !== "Unspecified").sort(), [items]);
  const disciplines = useMemo(() => [...new Set(items.map((i) => i.discipline))].filter((c) => c !== "Unspecified").sort(), [items]);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => {
      if (degree && !matchDegree(i, degree)) return false;
      if (funding && i.funding_type !== funding) return false;
      if (country && i.host_country !== country) return false;
      if (discipline && i.discipline !== discipline) return false;
      if (terms.length) {
        const hay = `${i.title} ${i.institution} ${i.host_country} ${i.discipline} ${i.source_name}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      }
      return true;
    });
  }, [items, q, degree, funding, country, discipline]);

  const anyFilter = q || degree || funding || country || discipline;

  return (
    <div>
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <label className="block">
          <span className="sr-only">Search scholarships</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus={autoFocus}
            placeholder="Search by title, university, country or field…"
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-brand-600 focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Degree level">
          <span className="w-20 text-xs font-semibold uppercase tracking-wide text-slate-500">Degree</span>
          {DEGREES.map((d) => (
            <Pill key={d} on={degree === d} onClick={() => setDegree(degree === d ? null : d)}>{d}</Pill>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Funding type">
          <span className="w-20 text-xs font-semibold uppercase tracking-wide text-slate-500">Funding</span>
          {FUNDING.map((f) => (
            <Pill key={f} on={funding === f} onClick={() => setFunding(funding === f ? null : f)}>{f}</Pill>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="text-sm">
            <span className="mr-2 font-medium text-slate-700">Country</span>
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-1.5">
              <option value="">All</option>
              {countries.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="text-sm">
            <span className="mr-2 font-medium text-slate-700">Discipline</span>
            <select value={discipline} onChange={(e) => setDiscipline(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-1.5">
              <option value="">All</option>
              {disciplines.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          {anyFilter && (
            <button
              type="button"
              className="text-sm font-medium text-brand-700 hover:underline"
              onClick={() => { setQ(""); setDegree(null); setFunding(null); setCountry(""); setDiscipline(""); }}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-600" aria-live="polite">
        {results.length} scholarship{results.length === 1 ? "" : "s"}
      </p>
      <ul className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {results.map((i) => (
          <li key={i.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={`/scholarships/${i.slug}`} className="font-medium hover:text-brand-700 hover:underline">{i.title}</Link>
              <p className="text-sm text-slate-600">
                {i.degree_level} · {i.funding_type} · {i.institution}, {i.host_country}
              </p>
            </div>
            <DeadlineBadge deadline={i.deadline} />
          </li>
        ))}
        {!results.length && <li className="p-6 text-slate-600">No matches. Try fewer filters.</li>}
      </ul>
    </div>
  );
}
