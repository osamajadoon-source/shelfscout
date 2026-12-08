/** Options for the paid "Apply with help" contact form (/contact). */

export const SERVICE_FEE_USD = Number(process.env.NEXT_PUBLIC_SERVICE_FEE_USD || 49);

export type ServiceId = "phd-funding" | "scholarship-application" | "interview-prep" | "bachelors-admission" | "general";

export interface Service {
  id: ServiceId;
  label: string;
  blurb: string;
  paid: boolean;
  /** Which academic profile block the form shows. "choose" = ask the student for their level. */
  track: "postgrad" | "bachelors" | "choose" | "none";
}

export const SERVICES: Service[] = [
  { id: "phd-funding", label: "PhD funding & admission", blurb: "Find funded PhD positions and supervisors, shape your proposal and outreach emails, and plan applications.", paid: true, track: "postgrad" },
  { id: "scholarship-application", label: "Master's / PhD scholarship applications", blurb: "Shortlist scholarships that fit your profile and get your SOP, CV and essays reviewed.", paid: true, track: "postgrad" },
  { id: "interview-prep", label: "Scholarship or admission interview prep", blurb: "A mock interview with feedback, plus likely questions for your programme or scholarship.", paid: true, track: "choose" },
  { id: "bachelors-admission", label: "Bachelor's admission applications", blurb: "University shortlist, personal statement review and an application plan for undergraduate study abroad.", paid: true, track: "bachelors" },
  { id: "general", label: "General question (free)", blurb: "A quick question about the site or a listing. No payment needed.", paid: false, track: "none" },
];

export const POSTGRAD_LEVELS = ["Master's", "PhD"] as const;
export const INTERVIEW_LEVELS = ["Bachelor's", "Master's", "PhD"] as const;

export const EDUCATION_LEVELS = [
  "High school / secondary (in progress)",
  "High school / secondary (completed)",
  "Diploma / associate degree",
  "Bachelor's (in progress)",
  "Bachelor's (completed)",
  "Master's (in progress)",
  "Master's (completed)",
  "PhD (in progress)",
  "Other",
];

export const SCHOOL_QUALIFICATIONS = [
  "A-Levels",
  "International Baccalaureate (IB)",
  "American High School Diploma",
  "FSc / HSSC / Intermediate",
  "CBSE / ISC / State board",
  "WAEC / NECO",
  "National exam (Gaokao, Abitur, Bac, etc.)",
  "Other",
];

export const ENGLISH_TESTS = ["IELTS Academic", "TOEFL iBT", "PTE Academic", "Duolingo English Test", "Cambridge (C1/C2)", "Not taken yet", "Exempt / native speaker"];

export const CGPA_SCALES = ["4.0", "5.0", "10.0", "100 (percentage)", "UK classification", "Other"];

export const FUNDING_NEEDS = ["Fully funded only", "Partial funding is fine", "Self-funded, need admission only", "Not sure yet"];

export const HEARD_FROM = ["Google search", "ChatGPT / AI assistant", "Facebook", "Instagram", "LinkedIn", "YouTube", "TikTok", "WhatsApp group", "Friend or family", "Other"];

/** Popular destinations shown as checkboxes; anything else goes in "Other countries". */
export const POPULAR_DESTINATIONS = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany", "Netherlands", "France", "Sweden",
  "Finland", "Norway", "Denmark", "Ireland", "Italy", "Spain", "Switzerland", "Belgium",
  "China", "Japan", "South Korea", "Hong Kong", "Singapore", "Malaysia", "Turkey", "New Zealand",
  "Saudi Arabia", "United Arab Emirates", "Qatar", "Hungary",
];

export function intakeYears(now = new Date()): string[] {
  const y = now.getUTCFullYear();
  return [y, y + 1, y + 2, y + 3].map(String);
}

export const INTAKE_TERMS = ["Spring (Jan–Apr)", "Summer (May–Jul)", "Fall / Autumn (Aug–Oct)", "Flexible"];

export const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
  "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Republic)", "Congo (DR)",
  "Costa Rica", "Côte d'Ivoire", "Croatia", "Cuba", "Cyprus", "Czechia", "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland",
  "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea",
  "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hong Kong", "Hungary", "Iceland", "India", "Indonesia", "Iran",
  "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati",
  "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein",
  "Lithuania", "Luxembourg", "Macau", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands",
  "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique",
  "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea",
  "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru",
  "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines",
  "Samoa", "San Marino", "São Tomé and Príncipe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia",
  "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname",
  "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga",
  "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States",
  "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe",
];
