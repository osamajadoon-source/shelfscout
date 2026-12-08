import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { HubPage } from "@/components/HubPage";
import { hubMetadata } from "@/lib/seo/metadata";
import { DEGREE_HUBS, FUNDING_HUBS, getByFunding } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(FUNDING_HUBS).map((type) => ({ type }));

type Props = { params: Promise<{ type: string }> };

const intro = (label: string) =>
  `${label} Master's and PhD scholarships open right now, gathered every day from 10 major scholarship portals. Check each listing's deadline and apply on the official source.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  const hub = FUNDING_HUBS[type];
  if (!hub) return {};
  return hubMetadata({ kind: "funding", slug: type, title: hub.heading, description: intro(hub.label), count: getByFunding(type).length });
}

export default async function FundingHubPage({ params }: Props) {
  const { type } = await params;
  const hub = FUNDING_HUBS[type];
  if (!hub) notFound();
  return (
    <HubPage
      heading={hub.heading}
      path={`/funding/${type}`}
      intro={intro(hub.label)}
      items={getByFunding(type)}
      crumbs={[{ name: "Home", href: "/" }, { name: hub.label }]}
      siblings={[
        ...Object.entries(FUNDING_HUBS).filter(([k]) => k !== type).map(([k, v]) => ({ href: `/funding/${k}`, label: v.heading })),
        ...Object.entries(DEGREE_HUBS).map(([k, v]) => ({ href: `/degree/${k}`, label: v.heading })),
      ]}
    />
  );
}
