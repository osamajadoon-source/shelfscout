"""Facts that tie a name to one host country when the listing never says the country.

Only unambiguous, well-known names belong here: a named national scholarship scheme, a
university whose name is unique, or a capital/major city that exists in one country only.
Everything is matched as a whole phrase (case-sensitive) in the title or institution.
"""

# Named national schemes and funders -> the country you study in.
PROGRAMMES = {
    # Plain "Commonwealth Scholarships" is left out: Queen Elizabeth Commonwealth Scholarships send
    # students to many Commonwealth countries, not only the UK.
    "Chevening": "United Kingdom", "Commonwealth Shared": "United Kingdom", "Commonwealth Master": "United Kingdom",
    "Commonwealth PhD": "United Kingdom", "Marshall Scholarship": "United Kingdom",
    "Rhodes Scholarship": "United Kingdom", "Gates Cambridge": "United Kingdom",
    "Clarendon": "United Kingdom", "GREAT Scholarship": "United Kingdom",
    "Fulbright": "United States", "Hubert Humphrey": "United States", "Knight-Hennessy": "United States",
    "DAAD": "Germany", "Heinrich Böll": "Germany", "Konrad-Adenauer": "Germany", "KAAD": "Germany",
    "Friedrich Ebert": "Germany", "Deutschlandstipendium": "Germany",
    "Eiffel": "France", "Campus France": "France",
    "Holland Scholarship": "Netherlands", "Orange Knowledge": "Netherlands",
    "Swedish Institute": "Sweden", "Stipendium Hungaricum": "Hungary",
    "Türkiye Burslari": "Turkey", "Türkiye Bursları": "Turkey", "Turkiye Burslari": "Turkey",
    "MEXT": "Japan", "JICA": "Japan", "JDS": "Japan",
    "Global Korea Scholarship": "South Korea", "Korean Government Scholarship": "South Korea", "KGSP": "South Korea",
    "Chinese Government Scholarship": "China", "CSC Scholarship": "China", "Chinese Academy of Sciences": "China",
    "ANSO": "China", "Schwarzman": "China", "Yenching": "China",
    "TaiwanICDF": "Taiwan", "Taiwan ICDF": "Taiwan", "MOFA Taiwan": "Taiwan",
    "Australia Awards": "Australia", "Destination Australia": "Australia",
    "Manaaki": "New Zealand", "Vanier": "Canada", "Banting": "Canada",
    "Swiss Government Excellence": "Switzerland", "ETH Zurich": "Switzerland", "EPFL": "Switzerland",
    "Irish Research Council": "Ireland", "Government of Ireland": "Ireland",
    "Invest Your Talent in Italy": "Italy", "MAECI": "Italy", "Erasmus Mundus": None,  # multi-country
    "KAUST": "Saudi Arabia", "Lee Kuan Yew": "Singapore", "Singapore International Graduate Award": "Singapore",
}

# Universities and colleges with a unique name -> country.
INSTITUTIONS = {
    # United Kingdom
    "University of Oxford": "United Kingdom", "Oxford University": "United Kingdom",
    "University of Cambridge": "United Kingdom", "Cambridge University": "United Kingdom",
    "Nuffield College": "United Kingdom", "Imperial College": "United Kingdom", "LSE": "United Kingdom",
    "London School of Economics": "United Kingdom", "University College London": "United Kingdom", "UCL": "United Kingdom",
    "King's College London": "United Kingdom", "University of Nottingham": "United Kingdom",
    "University of Edinburgh": "United Kingdom", "University of Glasgow": "United Kingdom",
    "University of Manchester": "United Kingdom", "University of Bristol": "United Kingdom",
    "University of Warwick": "United Kingdom", "University of Leeds": "United Kingdom",
    "University of Sheffield": "United Kingdom", "University of Birmingham": "United Kingdom",
    "University of Sussex": "United Kingdom", "University of Westminster": "United Kingdom",
    "University of Exeter": "United Kingdom", "University of York": "United Kingdom",
    "Durham University": "United Kingdom", "SOAS": "United Kingdom", "Queen Mary University": "United Kingdom",
    "Lancaster University": "United Kingdom", "Cardiff University": "United Kingdom",
    # Ireland
    "Trinity College Dublin": "Ireland", "University College Dublin": "Ireland", "University College Cork": "Ireland",
    # United States
    "Harvard": "United States", "Stanford University": "United States", "Yale University": "United States",
    "Princeton University": "United States", "Columbia University": "United States", "MIT": "United States",
    "Massachusetts Institute of Technology": "United States", "University of Chicago": "United States",
    "Cornell University": "United States", "Duke University": "United States",
    # Canada
    "University of Toronto": "Canada", "McGill University": "Canada", "University of British Columbia": "Canada",
    "University of Waterloo": "Canada", "University of Alberta": "Canada", "University of Calgary": "Canada",
    # Europe
    "Ghent University": "Belgium", "KU Leuven": "Belgium", "Vrije Universiteit Brussel": "Belgium",
    "University of Antwerp": "Belgium", "Université libre de Bruxelles": "Belgium",
    "Delft University": "Netherlands", "TU Delft": "Netherlands", "Leiden University": "Netherlands",
    "Utrecht University": "Netherlands", "University of Amsterdam": "Netherlands", "Wageningen University": "Netherlands",
    "Erasmus University Rotterdam": "Netherlands", "University of Groningen": "Netherlands",
    "University of Twente": "Netherlands", "Maastricht University": "Netherlands",
    "Sorbonne": "France", "Sciences Po": "France", "Université Paris-Saclay": "France", "Paris-Saclay": "France",
    "INSEAD": "France", "HEC Paris": "France",
    "Technical University of Munich": "Germany", "TU Munich": "Germany", "LMU Munich": "Germany",
    "Heidelberg University": "Germany", "Humboldt University": "Germany", "Max Planck": "Germany",
    "Free University of Berlin": "Germany", "TU Berlin": "Germany", "RWTH Aachen": "Germany",
    "Bocconi": "Italy", "Politecnico di Milano": "Italy", "Politecnico di Torino": "Italy",
    "University of Bologna": "Italy", "Sapienza": "Italy", "University of Padua": "Italy", "Luiss": "Italy",
    "Scuola Normale Superiore": "Italy", "European University Institute": "Italy",
    "University of Copenhagen": "Denmark", "Aarhus University": "Denmark", "DTU": "Denmark",
    "Lund University": "Sweden", "Uppsala University": "Sweden", "KTH Royal Institute": "Sweden",
    "Karolinska": "Sweden", "Chalmers": "Sweden", "University of Helsinki": "Finland", "Aalto University": "Finland",
    "University of Oslo": "Norway", "NTNU": "Norway", "University of Bergen": "Norway",
    "University of Vienna": "Austria", "TU Wien": "Austria", "IST Austria": "Austria",
    "Institute of Science and Technology Austria": "Austria",
    "University of Zurich": "Switzerland", "University of Geneva": "Switzerland", "University of Lausanne": "Switzerland",
    "University of Basel": "Switzerland", "University of Bern": "Switzerland",
    "Central European University": "Austria", "University of Barcelona": "Spain", "Pompeu Fabra": "Spain",
    "University of Lisbon": "Portugal", "University of Porto": "Portugal", "Charles University": "Czech Republic",
    "University of Warsaw": "Poland", "Jagiellonian University": "Poland", "University of Tartu": "Estonia",
    # Asia-Pacific, Middle East, Africa
    "University of Tokyo": "Japan", "Kyoto University": "Japan", "Osaka University": "Japan",
    "Seoul National University": "South Korea", "KAIST": "South Korea", "Yonsei University": "South Korea",
    "Korea University": "South Korea", "Tsinghua University": "China", "Peking University": "China",
    "Fudan University": "China", "Zhejiang University": "China",
    "National Taiwan University": "Taiwan", "National University of Singapore": "Singapore",
    "Nanyang Technological University": "Singapore", "University of Hong Kong": "Hong Kong",
    "Chinese University of Hong Kong": "Hong Kong", "University of Melbourne": "Australia",
    "University of Sydney": "Australia", "Australian National University": "Australia", "Monash University": "Australia",
    "University of Queensland": "Australia", "University of Auckland": "New Zealand",
    "Weizmann Institute": "Israel", "Technion": "Israel", "Hebrew University": "Israel",
    "University of Cape Town": "South Africa", "University of the Witwatersrand": "South Africa",
    "Stellenbosch University": "South Africa", "University of Pretoria": "South Africa",
    "Makerere University": "Uganda", "University of Nairobi": "Kenya", "University of Ghana": "Ghana",
    "Khalifa University": "United Arab Emirates", "Qatar University": "Qatar", "Hamad Bin Khalifa": "Qatar",
}

# Cities that unambiguously sit in one country (no common namesakes elsewhere).
CITIES = {
    "London": "United Kingdom", "Edinburgh": "United Kingdom", "Paris": "France", "Berlin": "Germany",
    "Munich": "Germany", "Amsterdam": "Netherlands", "Rotterdam": "Netherlands", "Brussels": "Belgium",
    "Stockholm": "Sweden", "Copenhagen": "Denmark", "Helsinki": "Finland", "Oslo": "Norway", "Vienna": "Austria",
    "Zurich": "Switzerland", "Geneva": "Switzerland", "Lausanne": "Switzerland", "Madrid": "Spain",
    "Barcelona": "Spain", "Lisbon": "Portugal", "Rome": None, "Milan": "Italy", "Prague": "Czech Republic",
    "Budapest": "Hungary", "Warsaw": "Poland", "Tokyo": "Japan", "Kyoto": "Japan", "Osaka": "Japan",
    "Seoul": "South Korea", "Beijing": "China", "Shanghai": "China", "Taipei": "Taiwan", "Bangkok": "Thailand",
    "Toronto": "Canada", "Montreal": "Canada", "Vancouver": "Canada", "Sydney": None, "Melbourne": None,
    "Canberra": "Australia", "Auckland": "New Zealand", "Wellington": None, "Nairobi": "Kenya",
    "Johannesburg": "South Africa", "Cape Town": "South Africa", "Abu Dhabi": "United Arab Emirates",
    "Dubai": "United Arab Emirates", "Doha": "Qatar", "Riyadh": "Saudi Arabia", "Istanbul": "Turkey",
    "Ankara": "Turkey",
}

NAME_TO_COUNTRY = {k: v for d in (PROGRAMMES, INSTITUTIONS, CITIES) for k, v in d.items() if v}

# Country-code top-level domains -> country. Generic-looking ccTLDs (.co, .io, .me, .tv, .ai, .ly,
# .fm, .cc) are left out on purpose: they are widely used by sites outside those countries.
CCTLD = {
    "uk": "United Kingdom", "ie": "Ireland", "fr": "France", "de": "Germany", "nl": "Netherlands",
    "be": "Belgium", "lu": "Luxembourg", "es": "Spain", "pt": "Portugal", "it": "Italy", "mt": "Malta",
    "gr": "Greece", "cy": "Cyprus", "at": "Austria", "ch": "Switzerland", "dk": "Denmark", "se": "Sweden",
    "no": "Norway", "fi": "Finland", "is": "Iceland", "ee": "Estonia", "lv": "Latvia", "lt": "Lithuania",
    "pl": "Poland", "cz": "Czech Republic", "sk": "Slovakia", "hu": "Hungary", "si": "Slovenia",
    "hr": "Croatia", "rs": "Serbia", "ba": "Bosnia and Herzegovina", "mk": "North Macedonia", "al": "Albania",
    "ro": "Romania", "bg": "Bulgaria", "ua": "Ukraine", "ge": "Georgia", "tr": "Turkey", "il": "Israel",
    "ma": "Morocco", "sn": "Senegal", "gh": "Ghana", "ug": "Uganda", "za": "South Africa", "ke": "Kenya",
    "jp": "Japan", "kr": "South Korea", "cn": "China", "tw": "Taiwan", "in": "India", "lk": "Sri Lanka",
    "my": "Malaysia", "ph": "Philippines", "sg": "Singapore", "au": "Australia", "nz": "New Zealand",
    "ca": "Canada", "mx": "Mexico", "br": "Brazil", "ar": "Argentina", "cl": "Chile", "ec": "Ecuador",
}
