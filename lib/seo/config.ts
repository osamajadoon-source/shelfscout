/** Site-wide SEO constants. Override the origin with NEXT_PUBLIC_SITE_URL for previews. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://useshelfscout.com").replace(/\/+$/, "");
export const SITE_NAME = "ShelfScout";
export const SITE_TAGLINE = "Daily Master's & PhD Scholarship Directory";
export const SITE_DESCRIPTION =
  "ShelfScout scans 10 leading scholarship portals every day and publishes new fully funded Master's and PhD scholarships, fellowships and doctoral studentships, with deadlines, eligibility and a link to the official source.";
export const DEFAULT_OG_IMAGE = "/og-default.png"; // 1200x630, add to public/
export const TWITTER_HANDLE: string | undefined = process.env.NEXT_PUBLIC_TWITTER_HANDLE || undefined;

/** The 10 portals ShelfScout monitors. Cited on llms.txt and the About/Methodology content. */
export const SOURCE_PORTALS = [
  { name: "FindAPhD", url: "https://www.findaphd.com" },
  { name: "ProFellow", url: "https://www.profellow.com" },
  { name: "ScholarshipPortal", url: "https://www.scholarshipportal.com" },
  { name: "EURAXESS", url: "https://euraxess.ec.europa.eu" },
  { name: "DAAD Scholarship Database", url: "https://www.daad.de" },
  { name: "Scholars4Dev", url: "https://www.scholars4dev.com" },
  { name: "Erasmus Mundus Catalogue", url: "https://eacea.ec.europa.eu" },
  { name: "IEFA", url: "https://www.iefa.org" },
  { name: "EduCanada", url: "https://www.educanada.ca" },
  { name: "Opportunity Desk", url: "https://opportunitydesk.org" },
] as const;

export const absoluteUrl = (path = "/"): string =>
  path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
