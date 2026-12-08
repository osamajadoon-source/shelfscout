import type { Scholarship } from "@/lib/types";
import { isExpired } from "@/lib/data";
import { countryText, deadlineText, isRolling, listText } from "./utils";

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Direct-answer FAQs built only from the record's own fields, so the visible FAQ block and
 * the FAQPage JSON-LD always say the same thing. Render these visibly on the page.
 */
export function scholarshipFaqs(s: Scholarship): FaqItem[] {
  const natRaw = listText(s.eligible_nationalities, "");
  const nat = /^all nationalities$/i.test(natRaw) ? "any country" : natRaw;
  const discRaw = listText(s.discipline, "");
  const disc = /^any( discipline)?$/i.test(discRaw) ? "" : discRaw;
  const faqs: FaqItem[] = [
    {
      question: `Who is eligible for the ${s.title}?`,
      answer: nat
        ? `Applicants from ${nat} can apply for this ${s.degree_level} opportunity${disc ? ` in ${disc}` : ""}. Always confirm the full criteria on the official ${s.source_name} listing.`
        : `The listing does not restrict nationality explicitly. Check the full eligibility criteria on the official ${s.source_name} listing before applying.`,
    },
    {
      question: `What does the ${s.title} cover?`,
      answer: `Funding type: ${s.funding_type || "not specified"}. It is offered by ${s.institution}${countryText(s.host_country) ? ` in ${countryText(s.host_country)}` : ""} for ${s.degree_level} study. Exact amounts, stipend and tuition coverage are set by the provider.`,
    },
    {
      question: `When is the deadline for the ${s.title}?`,
      answer: isRolling(s)
        ? "This scholarship has a rolling deadline, so applications are reviewed until places are filled. Apply early."
        : isExpired(s)
          ? `The deadline was ${deadlineText(s)} and has passed. Check the official source for the next cycle.`
          : `The application deadline is ${deadlineText(s)}.`,
    },
    {
      question: `How do I apply for the ${s.title}?`,
      answer: `Apply directly through the official listing on ${s.source_name}: ${s.source_url}. ShelfScout does not process applications.`,
    },
  ];
  return faqs;
}
