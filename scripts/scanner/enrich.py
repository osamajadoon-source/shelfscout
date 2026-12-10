"""Add real, programme-specific facts to Erasmus Mundus records from each programme's own website.

The catalogue gives only a title and a link, so every Erasmus Mundus page looked the same. Once a
month per programme we read its homepage (robots.txt respected, same polite Fetcher) and keep:

- about: the site's own meta/OG description, or failing that its first substantial paragraph,
  clipped to ~300 characters. Shown on our page as a short attributed quote with a link.
- ects / duration_months: only when the page names exactly one programme length (60/90/120 ECTS).

Nothing is guessed: if a fact isn't on the page, the field stays absent.
"""
from __future__ import annotations

import logging
import re
import time
from datetime import date, timedelta

from bs4 import BeautifulSoup

from .http import Fetcher, RobotsDisallowed
from .normalize import clean_text

log = logging.getLogger(__name__)

RECHECK_DAYS = 30
MAX_SECONDS = 20 * 60  # keep the daily job well inside its 45-minute limit
ECTS_TO_MONTHS = {60: 12, 90: 18, 120: 24}
_ECTS_RX = re.compile(r"\b(60|90|120)\s*(?:ECTS|European Credit|credits?\b)", re.I)
_JUNK_RX = re.compile(
    r"cookie|javascript|wordpress|just another|lorem ipsum|coming soon|page not found|"
    r"\blog ?in\b|\bsign ?in\b|\b40[34]\b|access denied|under construction|"
    r"views and opinions expressed|replace this text|summary of the article|excerpt|"  # EU disclaimer, CMS placeholders
    r"â€|Ã|Â\s|\sâ\s",  # mojibake from a wrong page encoding
    re.I)
# News posts and street addresses are real text but say nothing about the programme.
_NEWSY_RX = re.compile(r"^(on|at the end of|dr\.?|prof\.?)\s|\bscholar visit\b|\bcame to\b|\bpaper\b.*\bavailable online\b", re.I)
_ADDRESS_RX = re.compile(r"\b\d{4,5}\b.*\b(street|str\.|pasealekua|avenue|av\.|road|rue|via|calle|platz)\b|"
                         r"\b(street|pasealekua|avenue|rue|via|calle)\b.*\b\d{4,5}\b", re.I)


def clip(text: str, limit: int = 300) -> str:
    text = _tidy(text)
    if len(text) <= limit:
        return text
    cut = text[:limit]
    end = max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "))
    if end >= 120:
        return cut[: end + 1]
    return cut[: cut.rfind(" ")].rstrip(",;:-") + "…"


def _tidy(text: str) -> str:
    return clean_text(text.replace("\u00ad", "").replace("\u200b", ""))


def _usable(text: str, title: str) -> bool:
    t = _tidy(text)
    if len(t) < 80 or len(t.split()) < 12:
        return False  # too short to say anything beyond the title
    if _JUNK_RX.search(t) or _NEWSY_RX.search(t) or _ADDRESS_RX.search(t):
        return False
    words = t.split()
    if sum(1 for w in words if w.isupper() and len(w) > 1) > len(words) / 3:
        return False  # menu or heading soup
    if re.search(r"\d[A-Z][a-z]", t):
        return False  # counters glued to menu labels ("0Universities")
    trigrams = [" ".join(words[i:i + 3]).lower() for i in range(len(words) - 2)]
    if len(trigrams) != len(set(trigrams)) and len(re.findall(r"[.,;:!?]", t)) < 2:
        return False  # repeated phrases with no punctuation: navigation text, not a description
    return title.lower().strip(" .") not in t.lower() or len(t) > len(title) + 60


def extract_about(soup: BeautifulSoup, title: str) -> str | None:
    for attrs in ({"name": "description"}, {"property": "og:description"}, {"name": "twitter:description"}):
        tag = soup.find("meta", attrs=attrs)
        if tag and tag.get("content") and _usable(tag["content"], title):
            return clip(tag["content"])
    main = soup.find("main") or soup.find("article") or soup.body
    if main is None:
        return None
    for bad in main(["nav", "header", "footer", "aside", "form", "script", "style", "noscript"]):
        bad.decompose()
    for p in main.find_all("p"):
        text = clean_text(p.get_text(" "))
        if len(text) >= 120 and _usable(text, title):
            return clip(text)
    return None


def extract_ects(text: str) -> int | None:
    found = {int(m.group(1)) for m in _ECTS_RX.finditer(text)}
    return found.pop() if len(found) == 1 else None


def prune_stale_about(records: list[dict]) -> int:
    """Drop saved descriptions that fail the current quality rules (e.g. after the rules tighten)."""
    dropped = 0
    for r in records:
        if r.get("about") and not _usable(r["about"], r["title"]):
            del r["about"]
            r.pop("details_checked", None)  # re-read the site on the next run
            dropped += 1
    return dropped


def needs_check(rec: dict, today: date) -> bool:
    if rec.get("source_name") != "Erasmus Mundus Catalogue":
        return False
    last = rec.get("details_checked")
    return not last or last <= (today - timedelta(days=RECHECK_DAYS)).isoformat()


def enrich_record(rec: dict, html: str) -> bool:
    """Apply facts found in `html` to `rec`. Returns True if a field changed."""
    soup = BeautifulSoup(html or "", "lxml")
    before = (rec.get("about"), rec.get("ects"))
    about = extract_about(soup, rec["title"])
    if about:
        rec["about"] = about
    page_text = clean_text(soup.get_text(" "))
    ects = extract_ects(page_text)
    if ects:
        rec["ects"] = ects
        rec["duration_months"] = ECTS_TO_MONTHS[ects]
    return (rec.get("about"), rec.get("ects")) != before


def enrich_programmes(records: list[dict], fetcher: Fetcher, today: date, budget: int = 220) -> dict:
    """Visit programme homepages that are due a check. Returns counts for the scan report."""
    stats = {"checked": 0, "enriched": 0, "blocked": 0, "failed": 0}
    t0 = time.monotonic()
    for rec in records:
        if budget <= 0 or time.monotonic() - t0 > MAX_SECONDS:
            break
        if not needs_check(rec, today):
            continue
        budget -= 1
        stats["checked"] += 1
        rec["details_checked"] = today.isoformat()
        try:
            resp = fetcher.get(rec["source_url"])
        except RobotsDisallowed:
            stats["blocked"] += 1
            continue
        except Exception as exc:  # noqa: BLE001 - one dead site must not stop the run
            log.info("programme site %s: %s", rec["source_url"], type(exc).__name__)
            stats["failed"] += 1
            continue
        if "html" not in resp.headers.get("Content-Type", "text/html"):
            stats["failed"] += 1
            continue
        if enrich_record(rec, resp.text):
            stats["enriched"] += 1
    return stats
