import Link from "next/link";

const nav = [
  { href: "/degree/masters", label: "Master's" },
  { href: "/degree/phd", label: "PhD" },
  { href: "/funding/fully-funded", label: "Fully funded" },
  { href: "/guides", label: "Guides" },
  { href: "/search", label: "Search" },
  { href: "/contact", label: "Get help" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-brand-900">
          Shelf<span className="text-brand-600">Scout</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-1 text-sm font-medium">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100 hover:text-brand-700">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
