import Link from "next/link";
import { SOURCE_PORTALS } from "@/lib/seo/config";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "License and data use",
  description:
    "How you may reuse ShelfScout's scholarship data: our own compilation and summaries are CC BY 4.0, and each listing's original content belongs to its source.",
  path: "/license",
});

export default function LicensePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 text-slate-700">
      <h1 className="text-3xl font-bold text-slate-900">License and data use</h1>
      <h2 className="pt-2 text-xl font-semibold text-slate-900">What ShelfScout licenses</h2>
      <p>
        ShelfScout&apos;s own work, meaning the way we select, organise and structure listings (the compilation) and the short
        summaries we write, is licensed under the{" "}
        <a className="text-brand-700 hover:underline" href="https://creativecommons.org/licenses/by/4.0/" rel="license">
          Creative Commons Attribution 4.0 International (CC BY 4.0)
        </a>{" "}
        license. You may share and adapt it, including commercially, as long as you credit &quot;ShelfScout&quot; with a link to
        useshelfscout.com.
      </p>
      <h2 className="pt-2 text-xl font-semibold text-slate-900">What we don&apos;t license</h2>
      <p>
        Each listing is based on information published by a third-party portal or the funding organisation. That original
        content, including official descriptions, names, logos and trademarks, belongs to its owners and is not covered by our
        license. Every listing links to its source. Follow the source&apos;s own terms if you reuse its content.
      </p>
      <p>We gather listings from these portals:</p>
      <ul className="list-disc space-y-1 pl-6">
        {SOURCE_PORTALS.map((p) => (
          <li key={p.url}>
            <a className="text-brand-700 hover:underline" href={p.url} rel="nofollow noopener">{p.name}</a>
          </li>
        ))}
      </ul>
      <h2 className="pt-2 text-xl font-semibold text-slate-900">No warranty</h2>
      <p>
        Data is provided as is. Deadlines and eligibility change, so always confirm details on the official source before
        applying. Questions or removal requests? <Link className="text-brand-700 hover:underline" href="/contact">Contact us</Link>.
      </p>
    </div>
  );
}
