// Source of truth for the record shape: data/schema.json. Keep these in sync.
export type DegreeLevel = "Master's" | "PhD" | "Master's / PhD";
export type FundingType = "Fully Funded" | "Partial" | "Stipend + Tuition";
export type SourceName =
  | "FindAPhD" | "ProFellow" | "ScholarshipPortal" | "EURAXESS" | "DAAD"
  | "Scholars4Dev" | "Erasmus Mundus Catalogue" | "IEFA" | "EduCanada" | "Opportunity Desk";

export interface Scholarship {
  id: string; // sha256 hex
  title: string;
  slug: string;
  degree_level: DegreeLevel;
  host_country: string; // e.g. "Germany", "Multiple", or "Unspecified"
  host_countries?: string[]; // only with "Multiple": study countries we know of (may be partial)
  institution: string;
  funding_type: FundingType;
  deadline: string; // "YYYY-MM-DD" | "Rolling"
  eligible_nationalities: string; // free text, "All nationalities" when unknown
  discipline: string;
  summary: string;
  source_name: SourceName;
  source_url: string;
  date_added: string; // "YYYY-MM-DD"
  status: "active" | "expired";
  also_listed_on?: { source_name: string; source_url: string }[];
}
