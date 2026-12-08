import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { HubPage } from "@/components/HubPage";
import { hubMetadata } from "@/lib/seo/metadata";
import { getByCountry, getCountries } from "@/lib/data";

export const dynamicParams = false;
// Countries with archived-only listings keep their hub page (no 404s for indexed URLs).
export const generateStaticParams = () => getCountries().map((c) => ({ country: c.slug }));

type Props = { params: Promise<{ country: string }> };

const find = (slug: string) => getCountries().find((c) => c.slug === slug);
const heading = (name: string) => (name === "Multiple" ? "Multi-Country Scholarships" : `Scholarships in ${name}`);
const intro = (name: string) =>
  name === "Multiple"
    ? "Master's and PhD scholarships hosted across several countries, such as joint European degrees and doctoral networks, updated daily from 10 scholarship portals."
    : `Funded Master's and PhD scholarships to study in ${name}, updated daily from 10 leading scholarship portals. Each listing links to the official source.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = find((await params).country);
  if (!c) return {};
  return hubMetadata({ kind: "country", slug: c.slug, title: `${heading(c.name)}: Master's & PhD Funding`, description: intro(c.name), count: c.count });
}

export default async function CountryHubPage({ params }: Props) {
  const c = find((await params).country);
  if (!c) notFound();
  return (
    <HubPage
      heading={`${heading(c.name)} for Master's & PhD`}
      intro={intro(c.name)}
      items={getByCountry(c.slug)}
      crumbs={[{ name: "Home", href: "/" }, { name: c.name }]}
      siblings={[
        { href: "/degree/masters", label: "All Master's scholarships" },
        { href: "/degree/phd", label: "All PhD scholarships" },
        ...getCountries().filter((o) => o.slug !== c.slug && o.count > 0).slice(0, 10).map((o) => ({ href: `/country/${o.slug}`, label: o.name })),
      ]}
    />
  );
}
