"""Turn raw source items into records that match data/schema.json."""
from __future__ import annotations

import hashlib
import re
import unicodedata
from dataclasses import dataclass, field
from datetime import date, datetime
from urllib.parse import urlparse

from dateutil import parser as dateparser

from .countries import NAME_TO_CANONICAL
from .country_hints import CCTLD, NAME_TO_COUNTRY

SOURCE_NAMES = (
    "FindAPhD", "ProFellow", "ScholarshipPortal", "EURAXESS", "DAAD", "Scholars4Dev",
    "Erasmus Mundus Catalogue", "IEFA", "EduCanada", "Opportunity Desk",
)


@dataclass
class RawItem:
    """What an adapter hands over. `hints` override text-based detection."""

    source_name: str
    title: str
    url: str
    text: str = ""
    hints: dict = field(default_factory=dict)


# --------------------------------------------------------------------------- ids/slugs

def norm(s: str) -> str:
    """Matches scripts/seed.mjs: lowercase, punctuation -> space, collapse whitespace."""
    s = re.sub(r"[^\w\s]|_", " ", s.lower())
    return re.sub(r"\s+", " ", s).strip()


def make_id(title: str, institution_or_url: str) -> str:
    return hashlib.sha256(f"{norm(title)}|{norm(institution_or_url)}".encode()).hexdigest()


def slugify(s: str) -> str:
    s = unicodedata.normalize("NFKD", norm(s)).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-z0-9\s-]", "", s)
    s = re.sub(r"[\s-]+", "-", s).strip("-")
    return s[:80].strip("-") or "scholarship"


# --------------------------------------------------------------------------- detection

_WS = re.compile(r"\s+")


def clean_text(s: str) -> str:
    return _WS.sub(" ", s or "").strip()


def clean_title(title: str) -> str:
    t = clean_text(title)
    t = re.sub(r"\s+[|–—-]\s+(Scholars4Dev|Opportunity Desk|ProFellow|FindAPhD|IEFA|EduCanada|EURAXESS|DAAD)\b.*$", "", t, flags=re.I)
    return t.strip(" -|")


MASTERS_RX = re.compile(
    r"\b(master'?s?|masters|msc|m\.sc|mphil|mba|llm|ll\.m|mpa|mph|ma degree|postgraduate taught|"
    r"joint master|emjm|emjmd|graduate diploma)\b", re.I)
PHD_RX = re.compile(r"\b(ph\.?d|doctoral|doctorate|dphil|studentships?|doctoral candidate|early[- ]stage researcher)\b", re.I)
GRAD_RX = re.compile(r"\b(postgraduate|post-graduate|graduate (study|studies|students?|degrees?|programmes?|programs?|school)|"
                     r"master'?s (and|or|&|/) ?ph\.?d)\b", re.I)
POSTDOC_RX = re.compile(r"\b(post-?doc(toral)?)\b", re.I)
UNDERGRAD_RX = re.compile(r"\b(undergraduate|bachelor'?s?|high school|secondary school)\b", re.I)


ROUNDUP_RX = re.compile(
    r"^(top\s+)?\d+\+?\s|^new scholarships\b|\btips\b|\bcurrently open\b|\bclosing soon\b|\bweekly\b|"
    r"\bhow to\b|\bwebinar\b|\binterview\b|\bpodcast\b|\bguide\b", re.I)


def is_roundup(title: str) -> bool:
    """Listicles, newsletters and advice posts are not individual scholarships."""
    return bool(ROUNDUP_RX.search(title))


def detect_degree(title: str, text: str) -> str | None:
    """Return a schema degree_level, or None if the item is not Master's/PhD level."""
    t_master, t_phd = bool(MASTERS_RX.search(title)), bool(PHD_RX.search(title))
    if POSTDOC_RX.search(title) and not (t_master or t_phd):
        return None
    if t_master and t_phd:
        return "Master's / PhD"
    if t_master:
        return "Master's"
    if t_phd:
        return "PhD"
    body = text[:4000]
    b_master, b_phd, b_grad = bool(MASTERS_RX.search(body)), bool(PHD_RX.search(body)), bool(GRAD_RX.search(title + " " + body))
    if UNDERGRAD_RX.search(title) and not (b_master or b_phd):
        return None
    if (b_master and b_phd) or (b_grad and not (b_master or b_phd)):
        return "Master's / PhD"
    if b_master:
        return "Master's"
    if b_phd and not POSTDOC_RX.search(title):
        return "PhD"
    return None


def detect_funding(text: str) -> str:
    t = text.lower()
    if re.search(r"fully[- ]funded|full scholarships?|full funding|full tuition (fee )?waiver and|covers? (all|full)", t):
        return "Fully Funded"
    tuition = re.search(r"tuition|fees? (waiver|paid|covered)|(home|university) fees", t)
    stipend = re.search(r"stipend|living allowance|monthly allowance|salary|maintenance", t)
    if tuition and stipend:
        return "Stipend + Tuition"
    return "Partial"


MONTHS = r"(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t(ember)?)?|oct(ober)?|nov(ember)?|dec(ember)?)"
DATE_RX = re.compile(
    rf"(\d{{4}}-\d{{2}}-\d{{2}}|\d{{1,2}}(st|nd|rd|th)?\s+(of\s+)?{MONTHS},?\s+\d{{4}}|{MONTHS}\s+\d{{1,2}}(st|nd|rd|th)?,?\s+\d{{4}}|\d{{1,2}}/\d{{1,2}}/\d{{4}})",
    re.I)
DEADLINE_CUE = re.compile(r"(deadline|closing date|closes?( on)?|apply by|applications? (close|due|must be (received|submitted))|due date|until)", re.I)


def detect_deadline(text: str, today: date) -> str:
    """Find a date near a deadline cue. Returns ISO date or 'Rolling'."""
    for cue in DEADLINE_CUE.finditer(text):
        window = text[cue.end(): cue.end() + 120]
        m = DATE_RX.search(window)
        if not m:
            continue
        try:
            d = dateparser.parse(re.sub(r"(\d)(st|nd|rd|th)", r"\1", m.group(0)).replace(" of ", " "),
                                 dayfirst="/" in m.group(0), fuzzy=True).date()
        except (ValueError, OverflowError):
            continue
        # Ignore obviously stale dates (previous cycles quoted in the text).
        if d.year >= today.year - 1 and d.year <= today.year + 3:
            return d.isoformat()
    return "Rolling"


_COUNTRY_RX = re.compile(
    r"(?<![\w.])(" + "|".join(sorted((re.escape(k) for k in NAME_TO_CANONICAL), key=len, reverse=True)) + r")(?![\w])")


def find_countries(s: str) -> list[str]:
    found: list[str] = []
    for m in _COUNTRY_RX.finditer(s):
        c = NAME_TO_CANONICAL[m.group(1)]
        if c not in found:
            found.append(c)
    return found


_HINT_RX = re.compile(
    r"(?<![\w.])(" + "|".join(sorted((re.escape(k) for k in NAME_TO_COUNTRY), key=len, reverse=True)) + r")(?![\w])")


def countries_from_names(s: str) -> list[str]:
    """Countries implied by well-known programme, university or city names in s."""
    return list(dict.fromkeys(NAME_TO_COUNTRY[m.group(1)] for m in _HINT_RX.finditer(s)))


def country_from_url(url: str) -> str | None:
    """Country of a website's country-code domain (e.g. .pl -> Poland), else None."""
    host = (urlparse(url).hostname or "").lower()
    return CCTLD.get(host.rsplit(".", 1)[-1]) if "." in host else None


def detect_country(title: str, text: str, institution: str = "") -> str:
    head = re.sub(r"\bfor\b.*$", "", title)  # "X Scholarships in Germany for African students"
    in_title = find_countries(head)
    if len(in_title) == 1:
        return in_title[0]
    if len(in_title) > 1:
        return "Multiple"
    # A named scheme, university or city ("Chevening", "University of Nottingham", "Seoul").
    named = countries_from_names(f"{head} | {institution}")
    if len(named) == 1:
        return named[0]
    m = re.search(r"(host (country|countries)|study in|location|country)\s*[:\-]?\s*([^.\n]{0,80})", text, re.I)
    if m:
        cs = find_countries(m.group(3))
        if len(cs) == 1:
            return cs[0]
        if len(cs) > 1:
            return "Multiple"
    # Last resort: the opening of the description says "in <Country>" for exactly one country.
    cs = list(dict.fromkeys(NAME_TO_CANONICAL[m.group(1)] for m in _COUNTRY_RX.finditer(text[:600])
                            if re.search(r"\bin (the )?$", text[max(0, m.start() - 8):m.start()])))
    if len(cs) == 1:
        return cs[0]
    return "Unspecified"


_CAP = r"[A-Z][\w'’&.-]*"
INSTITUTION_PATTERNS = [
    # "University of Edinburgh", "Institute of Science and Technology Austria"
    re.compile(rf"\b((?:University|Institute|College|School|Academy) (?:of|for) (?:the )?{_CAP}(?: (?:and |of |for )?{_CAP}){{0,3}})"),
    # "Durham University", "Luiss Business School", "Nuffield College"
    re.compile(rf"\b((?:{_CAP} ){{1,3}}(?:University|Universität|Université|Universiteit|Universidad|Università|Institute|College|Business School|School of \w+))\b"),
]
_NOT_INSTITUTION = re.compile(
    r"\b(scholarships?|fellowships?|funded|tips?|unrestricted|grants?|award|program(me)?s?|international|"
    r"top|new|graduate school|apply|deadline|open|call|global|master'?s|masters|ph\.?d|mba|doctoral)\b", re.I)


def detect_institution(title: str, text: str) -> str:
    for s in (title, text[:1500]):
        matches = sorted((m for rx in INSTITUTION_PATTERNS for m in rx.finditer(s)), key=lambda m: m.start())
        for m in matches:
            if True:
                inst = clean_text(m.group(1)).strip(" ,.-")
                inst = re.sub(r"^(At|The|In|For|And|With|By|Of)\s+", "", inst)
                bad = _NOT_INSTITUTION.search(inst)
                if bad and re.search(r"University|Institute|College|School|Academy", inst[: bad.start()]):
                    inst = inst[: bad.start()].strip(" ,.-")  # "University of Edinburgh Global Scholarships"
                if len(inst.split()) >= 2 and not _NOT_INSTITUTION.search(inst):
                    return inst
    return "Unspecified"


def detect_nationalities(text: str) -> str:
    t = text[:5000]
    patterns = [
        (r"(all|any) (nationalit|countries)|open to (all|international) (students|applicants)|international students", "All nationalities"),
        (r"developing countr|low[- ] and middle[- ]income|DAC list", "Developing countries"),
        (r"\bAfrican (students|countries|nationals|applicants)|from Africa\b|sub-saharan", "African countries"),
        (r"\b(EU|European Union)( and EEA)? (nationals|citizens|students)", "EU/EEA nationals"),
        (r"\bUK (nationals|citizens|students)|home students", "UK nationals"),
        (r"\bCommonwealth (countries|citizens|nationals)", "Commonwealth countries"),
        (r"\bLatin America", "Latin American countries"),
        (r"\bAsian (students|countries)", "Asian countries"),
    ]
    m = re.search(r"Nationalit(y|ies)\s*:\s*(.{2,80}?)(?=\s+(Host Countries|Field|Level|Deadline|Award)\b|[\n.]|$)", t)
    if m:
        if re.search(r"unrestricted|\bany\b|\ball\b", m.group(2), re.I):
            return "All nationalities"
        return clean_text(m.group(2))
    for rx, label in patterns:
        if re.search(rx, t, re.I):
            return label
    return "All nationalities"


DISCIPLINES = [
    ("Computer Science", r"computer science|computing|artificial intelligence|\bAI\b|machine learning|data science|software|cyber"),
    ("Engineering", r"engineering|robotics|mechanical|electrical|civil engineering|aerospace"),
    ("Medicine & Health", r"medicine|medical|health|nursing|clinical|pharma|biomedical|public health|epidemiolog"),
    ("Life Sciences", r"biolog|life science|genetic|ecology|neuroscience|biochem|microbio|agricultur"),
    ("Physical Sciences", r"physics|chemistry|astronom|materials science|geoscience|earth science"),
    ("Mathematics", r"mathemat|statistic"),
    ("Environmental Science", r"environment|climate|sustainab|energy|water resources"),
    ("Business & Economics", r"business|economic|finance|management|\bMBA\b|accounting|entrepreneur"),
    ("Law", r"\blaw\b|legal|\bLLM\b|human rights"),
    ("Social Sciences", r"social science|sociolog|political science|politics|international relations|development studies|psycholog|anthropolog|public policy|governance"),
    ("Arts & Humanities", r"humanities|history|philosophy|literature|languages|linguistic|arts?\b|music|film|animation|design|architecture|culture"),
    ("Education", r"\beducation\b|teaching|pedagog"),
]


def detect_discipline(title: str, text: str, default: str = "Unspecified") -> str:
    if re.search(r"\b(all|any) (fields|disciplines|subjects)|unrestricted", text[:3000], re.I):
        return "Any discipline"
    for label, rx in DISCIPLINES:
        if re.search(rx, title, re.I):
            return label
    m = re.search(r"(field|discipline|subject)s?( of study)?\s*:\s*([^\n]{2,80})", text, re.I)
    if m:
        for label, rx in DISCIPLINES:
            if re.search(rx, m.group(3), re.I):
                return label
    return default


# --------------------------------------------------------------------------- summary

FUNDING_PHRASES = {
    "Fully Funded": "The award is described as fully funded, which typically covers tuition and living costs",
    "Stipend + Tuition": "Funding covers tuition fees together with a stipend or salary for living costs",
    "Partial": "The award provides partial funding, so applicants should plan for remaining costs",
}
DEGREE_PHRASES = {"Master's": "Master's", "PhD": "doctoral (PhD)", "Master's / PhD": "Master's and PhD"}


def build_summary(rec: dict) -> str:
    """Original templated summary built only from extracted facts (never copied source prose)."""
    where = []
    if rec["institution"] != "Unspecified":
        where.append(f"at {rec['institution']}")
    if rec["host_country"] == "Multiple":
        extra = rec.get("host_countries") or []
        where.append("across several host countries" + (f", including {' and '.join(extra)}" if extra else ""))
    elif rec["host_country"] != "Unspecified":
        where.append(f"in {rec['host_country']}")
    field_part = "" if rec["discipline"] in ("Unspecified", "Any discipline") else f" in {rec['discipline']}"
    s1 = f"{rec['title']} is a {DEGREE_PHRASES[rec['degree_level']]} funding opportunity{field_part}{(' ' + ' '.join(where)) if where else ''}."
    s2 = FUNDING_PHRASES[rec["funding_type"]] + "."
    elig = rec["eligible_nationalities"]
    s3 = ("It is open to applicants of all nationalities unless the official listing states otherwise."
          if elig == "All nationalities" else f"Eligibility is aimed at applicants from: {elig}.")
    if rec["deadline"] == "Rolling":
        s4 = f"No fixed deadline was published on {rec['source_name']}, so confirm the current closing date on the official page."
    else:
        d = datetime.strptime(rec["deadline"], "%Y-%m-%d")
        s4 = f"Applications close on {d.day} {d.strftime('%B %Y')}, according to the listing on {rec['source_name']}."
    return " ".join([s1, s2, s3, s4])


# --------------------------------------------------------------------------- main entry

# Optional facts an adapter may pass through unchanged (see data/schema.json).
OPTIONAL_HINT_FIELDS = ("acronym", "project_url")

def normalize(item: RawItem, today: date) -> dict | None:
    """Build a schema record from a RawItem, or return None if out of scope."""
    if item.source_name not in SOURCE_NAMES:
        raise ValueError(f"unknown source {item.source_name}")
    title = clean_title(item.title)
    if len(title) < 5 or not item.url.startswith("http"):
        return None
    if is_roundup(title):
        return None
    text = clean_text(item.text)
    h = item.hints
    degree = h.get("degree_level") or detect_degree(title, text)
    if degree is None:
        return None
    blob = f"{title}. {text}"
    rec = {
        "title": title,
        "degree_level": degree,
        "institution": h.get("institution") or detect_institution(title, text),
        "funding_type": h.get("funding_type") or detect_funding(blob),
        "deadline": h.get("deadline") or detect_deadline(blob, today),
        "eligible_nationalities": h.get("eligible_nationalities") or detect_nationalities(blob),
        "discipline": h.get("discipline") or detect_discipline(title, text),
        "source_name": item.source_name,
        "source_url": item.url,
        "date_added": today.isoformat(),
        "status": "active",
    }
    rec["host_country"] = h.get("host_country") or detect_country(
        title, text, rec["institution"] if rec["institution"] != "Unspecified" else "")
    if rec["host_country"] == "Multiple" and h.get("partner_country_from_url"):
        c = country_from_url(item.url)  # e.g. a joint master run from a Polish university's site
        if c:
            rec["host_countries"] = [c]
    if rec["deadline"] != "Rolling" and rec["deadline"] < today.isoformat():
        return None  # already closed when we first saw it: nothing to apply to
    rec["id"] = make_id(title, rec["institution"] if rec["institution"] != "Unspecified" else item.url)
    rec["slug"] = slugify(title)
    rec["summary"] = build_summary(rec)
    order = ["id", "slug", "title", "degree_level", "host_country", "institution", "funding_type", "deadline",
             "eligible_nationalities", "discipline", "summary", "source_name", "source_url", "date_added", "status"]
    out = {k: rec[k] for k in order}
    if rec.get("host_countries"):
        out["host_countries"] = rec["host_countries"]
    for k in OPTIONAL_HINT_FIELDS:
        if h.get(k):
            out[k] = h[k]
    return out
