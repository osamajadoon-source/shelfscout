import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { HubPage } from "@/components/HubPage";
import { hubMetadata } from "@/lib/seo/metadata";
import { FIELD_HUB_MIN, getByField, getFields } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => getFields().map((f) => ({ field: f.slug }));

type Props = { params: Promise<{ field: string }> };

const find = (slug: string) => getFields().find((f) => f.slug === slug);
const intro = (name: string, n: number) =>
  `${n} open funded Master's and PhD programmes in ${name}, including Erasmus Mundus joint Master's that pay EUR 1,400 a month. Updated daily from official scholarship portals; each listing links to its official source.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = find((await params).field);
  if (!f) return {};
  return hubMetadata({
    kind: "field",
    slug: f.slug,
    title: `${f.name} Scholarships for Master's & PhD`,
    description: intro(f.name, f.count),
    count: f.count,
    noindex: f.count < FIELD_HUB_MIN,
  });
}

export default async function FieldHubPage({ params }: Props) {
  const f = find((await params).field);
  if (!f) notFound();
  return (
    <HubPage
      heading={`${f.name} Scholarships for Master's & PhD`}
      path={`/field/${f.slug}`}
      intro={intro(f.name, f.count)}
      items={getByField(f.slug)}
      crumbs={[{ name: "Home", href: "/" }, { name: f.name }]}
      siblings={[
        { href: "/guides/erasmus-mundus-scholarship", label: "Erasmus Mundus scholarship guide" },
        ...getFields().filter((o) => o.slug !== f.slug && o.count >= FIELD_HUB_MIN).map((o) => ({ href: `/field/${o.slug}`, label: `${o.name} scholarships` })),
      ]}
    />
  );
}
