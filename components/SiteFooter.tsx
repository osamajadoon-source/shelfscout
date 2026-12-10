import Link from "next/link";
import { DEGREE_HUBS, FIELD_HUB_MIN, FUNDING_HUBS, getCountries, getFields } from "@/lib/data";
import { GUIDES, guidePath } from "@/lib/guides";

export function SiteFooter() {
  const countries = getCountries().slice(0, 12);
  const fields = getFields().filter((f) => f.count >= FIELD_HUB_MIN);
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white text-sm">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <h2 className="mb-2 font-semibold">By degree</h2>
          <ul className="space-y-1">
            {Object.entries(DEGREE_HUBS).map(([k, v]) => (
              <li key={k}><Link className="text-slate-600 hover:text-brand-700 hover:underline" href={`/degree/${k}`}>{v.heading}</Link></li>
            ))}
          </ul>
          <h2 className="mt-4 mb-2 font-semibold">By funding</h2>
          <ul className="space-y-1">
            {Object.entries(FUNDING_HUBS).map(([k, v]) => (
              <li key={k}><Link className="text-slate-600 hover:text-brand-700 hover:underline" href={`/funding/${k}`}>{v.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-semibold">By country</h2>
          <ul className="grid grid-cols-2 gap-1">
            {countries.map((c) => (
              <li key={c.slug}><Link className="text-slate-600 hover:text-brand-700 hover:underline" href={`/country/${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
          <h2 className="mt-4 mb-2 font-semibold">By field</h2>
          <ul className="grid grid-cols-2 gap-1">
            {fields.map((f) => (
              <li key={f.slug}><Link className="text-slate-600 hover:text-brand-700 hover:underline" href={`/field/${f.slug}`}>{f.name}</Link></li>
            ))}
          </ul>
        </div>
        <div className="text-slate-600">
          <p className="font-semibold text-slate-900">ShelfScout</p>
          <p className="mt-2">
            A daily-updated directory of Master&apos;s and PhD scholarships, fellowships and funded doctoral positions,
            gathered from 10 major scholarship portals. Always confirm details on the official source before applying.
          </p>
          <h2 className="mt-4 mb-2 font-semibold text-slate-900"><Link className="hover:text-brand-700 hover:underline" href="/guides">Guides</Link></h2>
          <ul className="space-y-1">
            {GUIDES.slice(0, 6).map((g) => (
              <li key={g.slug}><Link className="hover:text-brand-700 hover:underline" href={guidePath(g)}>{g.title}</Link></li>
            ))}
          </ul>
          <p className="mt-3"><Link className="font-medium text-brand-700 hover:underline" href="/contact">Get help with your application</Link></p>
          <p className="mt-3">© {new Date().getUTCFullYear()} ShelfScout · <Link className="hover:text-brand-700 hover:underline" href="/license">License (CC BY 4.0)</Link></p>
        </div>
      </div>
    </footer>
  );
}
