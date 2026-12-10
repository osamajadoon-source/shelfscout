import re
from datetime import date

from scanner.normalize import RawItem, detect_deadline, detect_degree, make_id, normalize, slugify

TODAY = date(2026, 12, 8)


def test_id_matches_web_seed_script():
    # Value produced by scripts/seed.mjs on the web app branch for this record.
    assert make_id("DAAD EPOS Development-Related Postgraduate Scholarships",
                   "German Academic Exchange Service (DAAD)") == \
        "a596fc34d472ef7315c5ebfb4858ef9f19672b7159a2922b16abc7bd4a825a1e"


def test_slug_shape():
    s = slugify("Marie Skłodowska-Curie Doctoral Network: PhD Positions 2027!")
    assert re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", s)
    assert len(slugify("x" * 200)) <= 80


def test_degree_detection():
    assert detect_degree("Chevening Scholarships for Master's Study", "") == "Master's"
    assert detect_degree("Fully funded PhD studentship in Robotics", "") == "PhD"
    assert detect_degree("Gates Cambridge Scholarship", "for postgraduate study, Masters or PhD") == "Master's / PhD"
    assert detect_degree("Postdoctoral Fellowship in Chemistry", "PhD required") is None
    assert detect_degree("Undergraduate Merit Award", "for bachelor students") is None


def test_deadline_detection():
    assert detect_deadline("Application deadline: 15 January 2027.", TODAY) == "2027-01-15"
    assert detect_deadline("Applications close on March 3, 2027 at noon", TODAY) == "2027-03-03"
    assert detect_deadline("Deadline: 2027-02-28", TODAY) == "2027-02-28"
    assert detect_deadline("Open all year round", TODAY) == "Rolling"
    assert detect_deadline("The 2019 deadline was 1 May 2019", TODAY) == "Rolling"


def test_normalize_full_record():
    item = RawItem(
        "Scholars4Dev",
        "University of Edinburgh Global Master's Scholarships in UK, 2027 | Scholars4Dev",
        "https://www.scholars4dev.com/12345/edinburgh/",
        "Fully funded scholarships covering tuition fees and a living stipend for international students. "
        "Study in: United Kingdom. Application deadline: 1 March 2027. Field of study: Engineering.",
    )
    rec = normalize(item, TODAY)
    assert rec["degree_level"] == "Master's"
    assert rec["host_country"] == "United Kingdom"
    assert rec["institution"].startswith("University of Edinburgh")
    assert rec["funding_type"] == "Fully Funded"
    assert rec["deadline"] == "2027-03-01"
    assert rec["status"] == "active" and rec["date_added"] == "2026-12-08"
    assert "Scholars4Dev" not in rec["title"]
    assert 40 <= len(rec["summary"]) and rec["summary"].count(".") >= 2
    assert list(rec)[:3] == ["id", "slug", "title"]


def test_out_of_scope_returns_none():
    item = RawItem("Opportunity Desk", "Call for Applications: Youth Photography Contest 2027",
                   "https://opportunitydesk.org/2026/12/01/photo/", "Open to young photographers.")
    assert normalize(item, TODAY) is None


def test_roundups_and_closed_items_skipped():
    for t in ["Top 20+ Scholarships in Sweden for International Students",
              "7 LinkedIn Tips for College Students", "New Scholarships at Oxford, NTU and Geneva",
              "10 Global Scholarship Opportunities Currently Open"]:
        assert normalize(RawItem("Scholars4Dev", t, "https://x.org/1", "Master's scholarships"), TODAY) is None
    closed = RawItem("Scholars4Dev", "Old Master's Scholarship at Durham University", "https://x.org/2",
                     "Deadline: 1 March 2026")
    assert normalize(closed, TODAY) is None


def test_institution_and_nationality_cleanup():
    from scanner.normalize import detect_institution, detect_nationalities
    assert detect_institution("Rule of Law Scholarship", "Field: Law Scholarship Unrestricted Law School") == "Unspecified"
    assert detect_institution("Ruth First Scholarship at Durham University", "") == "Durham University"
    assert detect_institution("Mastercard Foundation Scholars Program at the University of Cambridge", "") == "University of Cambridge"
    assert detect_nationalities("Nationality: China Host Countries: Canada and United States") == "China"
    assert detect_nationalities("Nationality: Unrestricted Host Countries: Japan") == "All nationalities"


def test_country_from_description_opening():
    from scanner.normalize import detect_country
    assert detect_country("Ghent University Doctoral Scholarships", "Ghent University in Belgium invites applications") == "Belgium"
    assert detect_country("Some Scholarship", "Open to students from Kenya") == "Unspecified"


def test_country_from_named_scheme_university_or_city():
    from scanner.normalize import detect_country
    assert detect_country("University of Nottingham Developing Solutions Masters Scholarship 2027", "") == "United Kingdom"
    assert detect_country("TaiwanICDF International Higher Education Scholarship Program 2027", "") == "Taiwan"
    assert detect_country("UNDP Seoul Policy Centre Internship", "") == "South Korea"
    assert detect_country("LSE PhD Studentships for International Students", "") == "United Kingdom"
    assert detect_country("ANSO-CAS-TWAS PhD", "", "University of Chinese Academy of Sciences") == "China"
    # Study destinations vary: stay unknown rather than guess the UK.
    assert detect_country("Queen Elizabeth Commonwealth Scholarships 2027", "") == "Unspecified"


def test_country_from_url_skips_generic_domains():
    from scanner.normalize import country_from_url
    assert country_from_url("https://put.poznan.pl/en") == "Poland"
    assert country_from_url("https://www.up.pt/minder/web/") == "Portugal"
    assert country_from_url("https://emildai.eu") is None
    assert country_from_url("https://example.co/x") is None


def test_erasmus_record_gets_partner_country_from_domain():
    rec = normalize(RawItem("Erasmus Mundus Catalogue", "Innovative Bioinspired Materials for Sustainable Applications",
                            "https://put.poznan.pl/en", "Erasmus Mundus Joint Master scholarship programme.",
                            {"degree_level": "Master's", "funding_type": "Fully Funded", "host_country": "Multiple",
                             "institution": "Erasmus Mundus consortium", "partner_country_from_url": True}), TODAY)
    assert rec["host_country"] == "Multiple"
    assert rec["host_countries"] == ["Poland"]
    assert "including Poland" in rec["summary"]
