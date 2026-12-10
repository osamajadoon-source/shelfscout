import type { Guide } from "./types";
import { hostCountriesOf } from "@/lib/data";

/**
 * Editorial guides. Every fact here was checked against the official source listed in `sources`
 * on the `updated` date. When re-checking, bump `updated`; when a rule changes, edit the text.
 * Keep each guide useful on its own: no keyword stuffing, no thin pages.
 */

const erasmusMundus: Guide = {
  slug: "erasmus-mundus-scholarship",
  title: "Erasmus Mundus Scholarships: How They Work and How to Apply",
  metaTitle: "Erasmus Mundus Scholarship 2027: How to Apply",
  description:
    "How Erasmus Mundus Joint Master scholarships work: EUR 1,400 a month, who is eligible, how selection works, deadlines and a step-by-step plan to apply.",
  keyword: "erasmus mundus scholarship",
  published: "2026-12-10",
  updated: "2026-12-10",
  summary:
    "An Erasmus Mundus scholarship is EU funding for a full-time joint Master's taught by a group of universities in at least two European countries. It pays EUR 1,400 a month for the whole programme, is open to students of any nationality, and you apply directly to the programme, not to the EU.",
  sections: [
    {
      id: "what-it-is",
      heading: "What an Erasmus Mundus Joint Master is",
      blocks: [
        {
          p: "An Erasmus Mundus Joint Master (EMJM) is a single Master's programme run by a consortium of universities. You study in at least two countries during the degree, and you usually graduate with a joint or multiple degree from the partner universities.",
        },
        {
          p: "Each programme runs its own admissions and decides who gets the EU-funded scholarships. There is no central Erasmus Mundus application. That is why you need to pick programmes first and then follow each one's rules.",
        },
        {
          p: "ShelfScout lists the programmes from the official Erasmus Mundus Catalogue. Browse them in the [fully funded Master's hub](/funding/fully-funded) or the [Master's directory](/degree/masters).",
        },
      ],
    },
    {
      id: "what-it-pays",
      heading: "What the scholarship pays",
      blocks: [
        {
          table: {
            head: ["Item", "Rule in the 2021–2027 Erasmus+ programme"],
            rows: [
              ["Monthly amount", "EUR 1,400 per month"],
              ["Duration", "The full programme: 12, 18 or 24 months"],
              ["What it is for", "Travel, visa, installation and living costs"],
              ["Study mode", "Full-time only, awarded for the whole programme"],
            ],
          },
        },
        {
          p: "Scholarship holders normally do not pay the programme's participation costs (tuition, insurance and similar fees). Exact arrangements differ by consortium, so read the programme's own scholarship page.",
        },
        { tip: "The scholarship is paid for each month of the programme, so a 24-month Master's is worth about EUR 33,600 in monthly payments alone." },
      ],
    },
    {
      id: "eligibility",
      heading: "Who can apply",
      blocks: [
        {
          ul: [
            "Students of any nationality, worldwide.",
            "You need a first higher education degree (usually a Bachelor's) or a recognised equivalent by the programme's start date. Many programmes let final-year students apply.",
            "You cannot receive a second EMJM scholarship if you already had one.",
            "Residents of the Russian Federation are not eligible under current rules.",
            "No more than 10% of a programme's scholarships can go to students of the same nationality. Applicants from countries that send many candidates compete harder for those places.",
          ],
        },
        {
          p: "Each programme adds its own academic requirements, such as a specific Bachelor's field, a minimum grade and an English test. These matter as much as the EU rules.",
        },
      ],
    },
    {
      id: "deadlines",
      heading: "When to apply",
      blocks: [
        {
          p: "Programmes set their own deadlines. Most close the scholarship round between about October and February for a September start. Some programmes keep a later round for self-funded students only.",
        },
        {
          p: "The Erasmus Mundus Catalogue does not publish one deadline per programme, so ShelfScout shows these listings as \"Rolling\". Always check the date on the programme's own website and start at least two months before it.",
        },
      ],
    },
    {
      id: "how-to-apply",
      heading: "How to apply, step by step",
      blocks: [
        {
          ol: [
            "Shortlist three to five programmes whose required Bachelor's field matches yours. Applying to unrelated programmes wastes effort.",
            "Read each programme's admission page and write down its deadline, documents and language requirement.",
            "Book an English test (IELTS, TOEFL or what the programme accepts) early. Results can take two weeks.",
            "Ask two referees for recommendation letters at least four weeks ahead. See our [recommendation letter guide](/guides/scholarship-recommendation-letter).",
            "Write a motivation letter for each programme. Name its modules, mobility tracks and partner universities. See our [motivation letter guide](/guides/scholarship-motivation-letter).",
            "Prepare a Europass or academic CV, your transcripts and degree certificate, and a passport copy.",
            "Submit through the programme's online portal and tick the box to be considered for the Erasmus Mundus scholarship.",
          ],
        },
        { tip: "Programmes usually rank applicants and then offer scholarships from the top of the list, with a reserve list. Being on the reserve list is common and can still lead to an offer." },
      ],
    },
    {
      id: "improve-chances",
      heading: "How to improve your chances",
      blocks: [
        {
          ul: [
            "Match the programme closely. Selection panels score academic fit first.",
            "Show why the joint, multi-country format matters for your goal, not just the funding.",
            "Quantify your experience: projects, research, publications, work or volunteering in the field.",
            "Apply to several programmes that fit you, rather than one. Check whether a programme limits how many applications you may send.",
          ],
        },
      ],
    },
  ],
  faqs: [
    {
      question: "How much is the Erasmus Mundus scholarship per month?",
      answer: "EUR 1,400 per month for the full duration of the programme (12, 18 or 24 months), under the 2021–2027 Erasmus+ rules. Scholarship holders normally do not pay the programme's participation costs.",
    },
    {
      question: "Is the Erasmus Mundus scholarship fully funded?",
      answer: "Yes. Holders normally pay no participation costs, and it pays a monthly allowance for travel, visa, installation and living costs for the whole programme.",
    },
    {
      question: "Can I apply for Erasmus Mundus without IELTS?",
      answer: "Some programmes accept TOEFL, other tests, or proof that your previous degree was taught in English. Each programme sets its own language rule, so check its admission page.",
    },
    {
      question: "Where do I apply for an Erasmus Mundus scholarship?",
      answer: "On the website of each Erasmus Mundus programme. Programmes run their own admissions and award the EU scholarships themselves; there is no central EU application.",
    },
  ],
  listings: {
    heading: "Erasmus Mundus programmes listed on ShelfScout",
    filter: (s) => s.source_name === "Erasmus Mundus Catalogue",
    limit: 9,
    moreHref: "/funding/fully-funded",
    moreLabel: "See all fully funded Master's programmes",
  },
  showFields: true,
  related: [
    { href: "/funding/fully-funded", label: "Fully funded Master's & PhD scholarships" },
    { href: "/degree/masters", label: "All Master's scholarships" },
    { href: "/guides/scholarships-in-france", label: "Scholarships to study in France" },
    { href: "/guides/scholarship-application-timeline", label: "Scholarship application timeline" },
  ],
  sources: [
    { name: "Erasmus+ Programme Guide: Erasmus Mundus", url: "https://erasmus-plus.ec.europa.eu/programme-guide/part-b/key-action-2/erasmus-mundus" },
    { name: "Erasmus Mundus Catalogue", url: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en" },
  ],
};

const fundedPhd: Guide = {
  slug: "how-to-apply-for-fully-funded-phd",
  title: "How to Find and Apply for a Fully Funded PhD",
  metaTitle: "How to Apply for a Fully Funded PhD (Step by Step)",
  description:
    "A practical guide to fully funded PhDs for international students: the types of funding, where positions are advertised, and how to write a strong application.",
  keyword: "how to apply for fully funded phd",
  published: "2026-12-10",
  updated: "2026-12-10",
  summary:
    "A fully funded PhD pays your tuition and a salary or stipend for the length of the doctorate, usually three to five years. You get one either by applying to an advertised funded position or by applying to a university and winning a studentship or scholarship for your own project.",
  sections: [
    {
      id: "funding-types",
      heading: "The three main kinds of PhD funding",
      blocks: [
        {
          table: {
            head: ["Type", "How it works", "Common in"],
            rows: [
              ["Advertised position", "A professor has funding for a defined project and hires a candidate, often on an employment contract.", "Netherlands, Germany, Nordic countries, Belgium, Switzerland"],
              ["University studentship", "The university or a doctoral programme funds a set number of students each year. You apply with your own proposal.", "United Kingdom, Italy, France"],
              ["External scholarship", "A government or foundation funds you, and you take the money to a university that admits you.", "Many countries (for example, national government schemes)"],
            ],
          },
        },
        {
          p: "In much of Europe a PhD is a job: you are paid a salary with social security, not a scholarship. When you search, use words like \"PhD position\", \"doctoral candidate\" or \"PhD vacancy\" as well as \"scholarship\".",
        },
      ],
    },
    {
      id: "where-to-find",
      heading: "Where to find funded PhDs",
      blocks: [
        {
          ul: [
            "ShelfScout's [PhD directory](/degree/phd), updated daily.",
            "EURAXESS, the EU's research jobs portal, for European positions.",
            "Marie Skłodowska-Curie (MSCA) Doctoral Networks: paid positions across Europe. You must not have lived or worked mainly in the host country for more than 12 months in the 36 months before recruitment.",
            "University and research-group websites. Many positions are posted only there.",
            "Professors directly: if you find a group whose work matches yours, a short email can reveal upcoming funding.",
          ],
        },
      ],
    },
    {
      id: "application",
      heading: "What a strong PhD application contains",
      blocks: [
        {
          ol: [
            "An academic CV: degrees, grades, thesis title, research experience, publications, conference talks, technical skills.",
            "A motivation or cover letter that explains why this project, this group and you fit together. See our [motivation letter guide](/guides/scholarship-motivation-letter).",
            "A research proposal if you are proposing your own project (often two to five pages): question, why it matters, methods, timeline.",
            "Two or three academic references. See our [recommendation letter guide](/guides/scholarship-recommendation-letter).",
            "Transcripts, degree certificates and, if required, an English test score.",
          ],
        },
      ],
    },
    {
      id: "contact-supervisor",
      heading: "How to email a potential supervisor",
      blocks: [
        {
          p: "Keep it under 200 words. Say which of their recent papers or projects interests you and why, summarise your background in two sentences, ask whether they expect funded openings, and attach your CV. Send one personal email rather than a mass message, and follow up once after about two weeks.",
        },
      ],
    },
    {
      id: "timeline",
      heading: "Typical timeline",
      blocks: [
        {
          ul: [
            "12 to 9 months before start: shortlist groups and programmes, contact supervisors.",
            "9 to 6 months before: most UK and Italian studentship rounds and many government scholarships close.",
            "All year: advertised European positions open and close continuously, often with 4–6 week windows.",
            "After shortlisting: interviews, often online, sometimes with a short presentation of your Master's thesis.",
          ],
        },
      ],
    },
  ],
  faqs: [
    {
      question: "Can international students get a fully funded PhD?",
      answer: "Yes. Most advertised European PhD positions and many university studentships are open to all nationalities. Some national schemes are limited to residents, so check each call's eligibility.",
    },
    {
      question: "Do I need a Master's to apply for a PhD?",
      answer: "In most of continental Europe, yes. In the UK, a strong Bachelor's degree can be enough. Some countries, including the US, admit students straight from a Bachelor's.",
    },
    {
      question: "What is the difference between a PhD position and a PhD scholarship?",
      answer: "A position is a paid job on a defined project, usually with an employment contract. A scholarship is a grant that pays you a stipend while you study, often for a project you propose.",
    },
  ],
  listings: {
    heading: "Open PhD opportunities on ShelfScout",
    filter: (s) => s.degree_level === "PhD" || s.degree_level === "Master's / PhD",
    limit: 6,
    moreHref: "/degree/phd",
    moreLabel: "See all PhD scholarships",
  },
  related: [
    { href: "/degree/phd", label: "PhD scholarships & funded doctoral positions" },
    { href: "/guides/scholarship-motivation-letter", label: "How to write a motivation letter" },
    { href: "/guides/scholarship-recommendation-letter", label: "How to get strong recommendation letters" },
  ],
  sources: [
    { name: "EURAXESS", url: "https://euraxess.ec.europa.eu/" },
    { name: "MSCA Doctoral Networks", url: "https://marie-sklodowska-curie-actions.ec.europa.eu/actions/doctoral-networks" },
  ],
};

const motivationLetter: Guide = {
  slug: "scholarship-motivation-letter",
  title: "How to Write a Scholarship Motivation Letter",
  metaTitle: "Scholarship Motivation Letter: Structure and Tips",
  description:
    "A clear structure for a Master's or PhD scholarship motivation letter, with what to write in each paragraph, common mistakes and a final checklist.",
  keyword: "scholarship motivation letter",
  published: "2026-12-10",
  updated: "2026-12-10",
  summary:
    "A scholarship motivation letter explains why you want this specific programme, why you are ready for it, and what you will do with it afterwards. Aim for about one page (often 500–1,000 words) unless the programme sets a limit, and write a new version for every application.",
  sections: [
    {
      id: "what-panels-look-for",
      heading: "What selection panels look for",
      blocks: [
        {
          ul: [
            "Fit: you understand the programme and it matches your background.",
            "Readiness: evidence that you can succeed academically.",
            "Direction: a realistic goal that the programme moves you toward.",
            "Impact: for government and development scholarships, how you will use the degree in your field or home country.",
          ],
        },
      ],
    },
    {
      id: "structure",
      heading: "A five-paragraph structure that works",
      blocks: [
        {
          ol: [
            "Opening: one concrete moment or problem that led you to this field. Skip quotes and \"since childhood\" openings.",
            "Background: your degree, thesis or key projects, and what you learned. Give numbers where you can.",
            "Why this programme: name two or three modules, labs, partner universities or professors and say why they matter to your goal.",
            "Goals: what you want to do in the 3–5 years after graduating, and how this degree makes it possible.",
            "Close: summarise your fit in two sentences. Thank the committee briefly.",
          ],
        },
      ],
    },
    {
      id: "examples",
      heading: "Weak vs strong sentences",
      blocks: [
        {
          table: {
            head: ["Weak", "Stronger"],
            rows: [
              ["I have always been passionate about the environment.", "During my final-year project I measured nitrate levels in 40 wells near my town, and half were above the WHO limit. I want to learn how to design treatment that rural areas can afford."],
              ["Your programme is world-famous and has excellent professors.", "The second-semester track in water resources and the thesis option with a partner research centre match the work I want to do."],
              ["I am hardworking and a team player.", "I led a four-person team that built a crop-monitoring app now used by 120 farmers in our district."],
              ["After graduating I want to help my country.", "Within five years I aim to lead water projects at our regional environment agency, where I already volunteer."],
            ],
          },
        },
        { p: "The stronger versions are specific, can be checked, and connect your past to the programme and your next step. Use your own real examples; panels value honesty over polish." },
      ],
    },
    {
      id: "mistakes",
      heading: "Common mistakes",
      blocks: [
        {
          ul: [
            "Repeating your CV line by line. The letter should explain, not list.",
            "Sending one letter to every programme. Panels notice generic text quickly.",
            "Writing mostly about money. Funding matters, but the letter is about fit and purpose.",
            "Ignoring the prompt. If the programme asks specific questions, answer them in order.",
            "Going over the word or page limit.",
          ],
        },
      ],
    },
    {
      id: "checklist",
      heading: "Final checklist before you submit",
      blocks: [
        {
          ul: [
            "The programme name and university names are correct (a very common slip when reusing drafts).",
            "Every claim is backed by an example.",
            "Someone else has proofread it.",
            "It fits the requested format, length and file type.",
          ],
        },
        { tip: "Read your letter with the programme's website open. If a sentence would work for any programme, make it more specific or cut it." },
      ],
    },
  ],
  faqs: [
    {
      question: "How long should a scholarship motivation letter be?",
      answer: "Usually one page, roughly 500–1,000 words, unless the programme gives a limit. Always follow the programme's own limit.",
    },
    {
      question: "Is a motivation letter the same as a statement of purpose?",
      answer: "They are very similar. A statement of purpose tends to focus more on academic and research goals; a motivation letter also covers personal motivation. Follow whatever the programme asks for.",
    },
  ],
  related: [
    { href: "/guides/scholarship-recommendation-letter", label: "How to get strong recommendation letters" },
    { href: "/guides/erasmus-mundus-scholarship", label: "Erasmus Mundus scholarships guide" },
    { href: "/contact", label: "Get help with your application" },
  ],
  sources: [],
};

const recommendationLetter: Guide = {
  slug: "scholarship-recommendation-letter",
  title: "How to Get Strong Recommendation Letters for Scholarships",
  metaTitle: "Recommendation Letters for Scholarships: How to Ask",
  description:
    "Who to ask for a scholarship recommendation letter, when to ask, what to send your referee, and a short email template you can adapt.",
  keyword: "recommendation letter for scholarship",
  published: "2026-12-10",
  updated: "2026-12-10",
  summary:
    "Ask referees who know your work well, such as a thesis supervisor or a lecturer whose course you did well in, at least four weeks before the deadline. Make it easy for them by sending your CV, the programme details and a short list of points they could mention.",
  sections: [
    {
      id: "who-to-ask",
      heading: "Who to ask",
      blocks: [
        {
          ul: [
            "Your thesis or project supervisor: usually the strongest letter.",
            "A lecturer who taught you in a relevant course and can comment on your results.",
            "An employer or research manager, if you have relevant work experience and the programme accepts professional referees.",
          ],
        },
        { p: "A detailed letter from someone who knows you well beats a short letter from a famous name." },
      ],
    },
    {
      id: "what-makes-strong",
      heading: "What makes a letter strong",
      blocks: [
        {
          ul: [
            "Specific examples of your work, such as a project, a thesis result or how you handled a hard problem.",
            "A comparison, for example \"in the top 5% of students I have taught\". Selection panels look for this.",
            "Comments on skills the programme needs: research ability, independence, teamwork, communication.",
            "Official letterhead, the referee's title and contact details, and a signature.",
          ],
        },
        { p: "A short, generic letter (\"a good student who attended my class\") hurts more than it helps. If a referee seems hesitant, it is fine to ask someone else." },
      ],
    },
    {
      id: "when",
      heading: "When to ask",
      blocks: [
        {
          p: "Ask at least four weeks before the deadline, and six if you need several letters for several programmes. Send a polite reminder one week before the deadline.",
        },
      ],
    },
    {
      id: "what-to-send",
      heading: "What to send your referee",
      blocks: [
        {
          ul: [
            "Your CV and transcript.",
            "A list of the programmes, their deadlines and how the letter is submitted (upload link, email or form).",
            "Two or three things you hope they can mention, such as a project, a skill or a grade.",
            "Your draft motivation letter, so their letter supports the same story.",
          ],
        },
      ],
    },
    {
      id: "template",
      heading: "Short email template",
      blocks: [
        {
          p: "Subject: Recommendation letter request for [programme] (deadline [date]). Dear Dr [Name], I am applying for [programme/scholarship] at [university], starting [month year]. Because I [did my thesis with you / took your course on X], I would be grateful if you could write a recommendation letter. The deadline is [date] and the letter is submitted through [method]. I have attached my CV, transcript and draft motivation letter, and a few points that may help. Thank you for considering this. Best regards, [Your name]",
        },
        { tip: "Never write the letter yourself for a referee to sign. Many programmes check, and it can disqualify you." },
      ],
    },
  ],
  faqs: [
    {
      question: "How many recommendation letters do I need for a scholarship?",
      answer: "Usually two, sometimes three for PhD applications. Check each programme's requirements.",
    },
    {
      question: "Can a recommendation letter come from an employer?",
      answer: "Often yes, especially if you graduated some years ago, but many academic programmes want at least one academic referee.",
    },
  ],
  related: [
    { href: "/guides/scholarship-motivation-letter", label: "How to write a motivation letter" },
    { href: "/guides/scholarship-application-timeline", label: "Scholarship application timeline" },
  ],
  sources: [],
};

const timeline: Guide = {
  slug: "scholarship-application-timeline",
  title: "Master's Scholarship Application Timeline for 2027–2028",
  metaTitle: "Scholarship Application Timeline for 2027–2028",
  description:
    "A month-by-month plan for applying to fully funded Master's scholarships starting in September 2027: when to test, ask referees, write and submit.",
  keyword: "scholarship application timeline",
  published: "2026-12-10",
  updated: "2026-12-10",
  summary:
    "For a September 2027 start, most fully funded Master's scholarships in Europe close between about October 2026 and March 2027. If you are starting now, focus on programmes with deadlines at least six weeks away and prepare tests and referee letters first.",
  sections: [
    {
      id: "month-by-month",
      heading: "Month-by-month plan",
      blocks: [
        {
          table: {
            head: ["When", "What to do"],
            rows: [
              ["12–9 months before start", "Shortlist programmes and scholarships. Note each deadline and required document."],
              ["9–8 months before", "Take your English test. Ask referees. Request official transcripts."],
              ["8–6 months before", "Write and tailor motivation letters. Submit applications as each deadline comes up."],
              ["5–4 months before", "Interviews and results. Accept an offer and reply to any reserve lists."],
              ["4–1 months before", "Apply for your visa, arrange housing and insurance."],
            ],
          },
        },
      ],
    },
    {
      id: "deadline-ranges",
      heading: "Typical deadlines by scholarship type",
      blocks: [
        {
          ul: [
            "[Erasmus Mundus](/guides/erasmus-mundus-scholarship) programmes: mostly October to February.",
            "[France Excellence Eiffel](/guides/scholarships-in-france): French universities submit nominations around early January, with earlier internal deadlines.",
            "UK university scholarships: often January to April.",
            "Funded PhD positions in Europe: open all year. See [how to apply for a funded PhD](/guides/how-to-apply-for-fully-funded-phd).",
          ],
        },
        { p: "These are typical ranges. Always confirm the exact date on the official page. ShelfScout's [listings](/search) show each deadline we know." },
      ],
    },
    {
      id: "documents",
      heading: "Documents to prepare once and reuse",
      blocks: [
        {
          ul: [
            "Passport (valid for the whole study period).",
            "Degree certificate and transcripts, with certified translations if not in English.",
            "English test result.",
            "Academic CV (Europass format is accepted by many European programmes).",
            "Two recommendation letters.",
            "A base motivation letter that you tailor for each programme.",
          ],
        },
      ],
    },
  ],
  faqs: [
    {
      question: "When should I start applying for scholarships for September 2027?",
      answer: "Ideally 12 months before, so around September 2026. If you are starting later, focus on programmes whose deadlines are still at least six weeks away.",
    },
    {
      question: "Is it too late to apply for 2027 scholarships?",
      answer: "Not usually. Many European programmes close between January and March 2027, and funded PhD positions open all year.",
    },
  ],
  listings: {
    heading: "Scholarships with a fixed deadline coming up",
    filter: (s) => s.deadline !== "Rolling",
    limit: 6,
    moreHref: "/search",
    moreLabel: "Search all scholarships",
  },
  related: [
    { href: "/guides/erasmus-mundus-scholarship", label: "Erasmus Mundus scholarships guide" },
    { href: "/guides/scholarship-motivation-letter", label: "How to write a motivation letter" },
    { href: "/degree/masters", label: "All Master's scholarships" },
  ],
  sources: [],
};

const france: Guide = {
  slug: "scholarships-in-france",
  title: "Scholarships to Study in France for International Students",
  metaTitle: "Scholarships in France for International Students",
  description:
    "Fully funded routes to a Master's or PhD in France: the Eiffel scholarship, Erasmus Mundus programmes with a French study period, and how to apply.",
  keyword: "scholarships in france for international students",
  published: "2026-12-10",
  updated: "2026-12-10",
  summary:
    "The main funded routes to study in France are the French government's France Excellence Eiffel scholarship and Erasmus Mundus joint Master's programmes that include a semester in France. Eiffel pays EUR 1,200 a month for Master's students and EUR 2,000 for doctoral students, and your French university applies on your behalf.",
  sections: [
    {
      id: "eiffel",
      heading: "France Excellence Eiffel scholarship",
      blocks: [
        {
          table: {
            head: ["", "Master's", "PhD (doctorate)"],
            rows: [
              ["Monthly allowance (from January 2026)", "EUR 1,200", "EUR 2,000"],
              ["Also covered", "International and national travel, insurance, help with housing, cultural activities", "Same"],
              ["Tuition", "Not covered", "Not covered"],
            ],
          },
        },
        {
          p: "You cannot apply for Eiffel yourself. You apply for admission to a French university or school, and that institution nominates you. Applications sent directly by students are rejected. Ask the international office of each university you apply to whether it nominates for Eiffel and what its internal deadline is.",
        },
        {
          p: "Eiffel covers set fields: biology and health, ecological transition, mathematics and digital, engineering sciences, law and political science, economics and management, and history, French language and civilisation.",
        },
      ],
    },
    {
      id: "erasmus-mundus",
      heading: "Erasmus Mundus programmes in France",
      blocks: [
        {
          p: "Many Erasmus Mundus joint Master's degrees include a semester or a year at a French university. Their scholarships pay EUR 1,400 a month, and holders normally pay no tuition. Read our [Erasmus Mundus guide](/guides/erasmus-mundus-scholarship) for how to apply. The programmes we list with France as a study country are below.",
        },
      ],
    },
    {
      id: "other-routes",
      heading: "Other ways to fund study in France",
      blocks: [
        {
          ul: [
            "University excellence scholarships: many French universities and grandes écoles offer their own awards for international Master's students.",
            "Doctoral contracts: PhD students in France are usually paid on a three-year doctoral contract funded by a doctoral school, a research project or an industry partner.",
            "French embassy scholarships: some embassies run their own programmes. Check the Campus France site for your country.",
          ],
        },
      ],
    },
    {
      id: "how-to-apply",
      heading: "How to apply",
      blocks: [
        {
          ol: [
            "Choose programmes. Many Master's programmes in France are taught in English.",
            "Check whether your country uses the Campus France \"Études en France\" procedure, which is required for students from many countries.",
            "Apply to the university and, at the same time, ask about Eiffel nomination and the university's own scholarships.",
            "Prepare your motivation letter and references. See our [motivation letter guide](/guides/scholarship-motivation-letter).",
            "After admission, apply for a long-stay student visa.",
          ],
        },
      ],
    },
  ],
  faqs: [
    {
      question: "Is the Eiffel scholarship fully funded?",
      answer: "It pays a monthly allowance (EUR 1,200 for Master's, EUR 2,000 for PhD) plus travel, insurance and other benefits, but it does not cover tuition fees.",
    },
    {
      question: "Can I apply for the Eiffel scholarship directly?",
      answer: "No. Only French higher education institutions can submit Eiffel applications, so you apply through the university that admits you.",
    },
    {
      question: "Can I study in France in English?",
      answer: "Yes. Many Master's programmes and most doctoral research in France can be done in English, though learning some French helps with daily life.",
    },
  ],
  listings: {
    heading: "Funded programmes with study in France",
    filter: (s) => hostCountriesOf(s).includes("France"),
    limit: 9,
    moreHref: "/country/france",
    moreLabel: "See all scholarships in France",
  },
  related: [
    { href: "/country/france", label: "Scholarships in France" },
    { href: "/country/belgium", label: "Scholarships in Belgium" },
    { href: "/country/italy", label: "Scholarships in Italy" },
    { href: "/guides/erasmus-mundus-scholarship", label: "Erasmus Mundus scholarships guide" },
  ],
  sources: [
    { name: "Campus France: France Excellence Eiffel", url: "https://www.campusfrance.org/en/the-france-excellence-eiffel-scholarship-program" },
  ],
};

export const GUIDES: Guide[] = [erasmusMundus, fundedPhd, france, timeline, motivationLetter, recommendationLetter];
