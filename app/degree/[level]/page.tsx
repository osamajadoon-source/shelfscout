import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { HubPage } from "@/components/HubPage";
import { hubMetadata } from "@/lib/seo/metadata";
import { DEGREE_HUBS, FUNDING_HUBS, getByDegree, getCountries, type DegreeHub } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DEGREE_HUBS).map((level) => ({ level }));

type Props = { params: Promise<{ level: string }> };

const intro = (label: string) =>
  `Active ${label} scholarships, studentships and funded positions, collected daily from 10 leading scholarship portals. Each listing links to the official source so you can apply directly.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level } = await params;
  const hub = DEGREE_HUBS[level as DegreeHub];
  if (!hub) return {};
  return hubMetadata({ kind: "degree", slug: level, title: hub.heading, description: intro(hub.label), count: getByDegree(level as DegreeHub).length });
}

export default async function DegreeHubPage({ params }: Props) {
  const { level } = await params;
  const hub = DEGREE_HUBS[level as DegreeHub];
  if (!hub) notFound();
  return (
    <HubPage
      heading={hub.heading}
      path={`/degree/${level}`}
      intro={intro(hub.label)}
      items={getByDegree(level as DegreeHub)}
      crumbs={[{ name: "Home", href: "/" }, { name: hub.label }]}
      siblings={[
        ...Object.entries(DEGREE_HUBS).filter(([k]) => k !== level).map(([k, v]) => ({ href: `/degree/${k}`, label: v.heading })),
        ...Object.entries(FUNDING_HUBS).map(([k, v]) => ({ href: `/funding/${k}`, label: v.heading })),
        ...getCountries().filter((c) => c.count > 0).slice(0, 8).map((c) => ({ href: `/country/${c.slug}`, label: `Scholarships in ${c.name}` })),
      ]}
    />
  );
}
