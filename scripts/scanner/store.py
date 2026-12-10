"""Load/save data files, deduplicate, merge cross-posts and expire old listings."""
from __future__ import annotations

import json
import re
from datetime import date, timedelta
from difflib import SequenceMatcher
from pathlib import Path

from .normalize import country_from_url, detect_country, norm

ROLLING_MAX_AGE_DAYS = 365  # rolling listings not seen again for a year are archived
FUZZY_THRESHOLD = 0.88

_FILLER = re.compile(
    r"\b(the|a|an|of|for|in|at|and|to|20\d\d|20\d\d 20\d\d|scholarships?|fellowships?|programmes?|programs?|"
    r"funded|fully|international|students?|award|grants?|call|applications?|open)\b")

# Placeholder records from the web app's seed script point at portal landing pages, not
# real listings. They are dropped on the first real scan.
PLACEHOLDER_URLS = {
    "https://www.daad.de/en/study-and-research-in-germany/scholarships/",
    "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
    "https://euraxess.ec.europa.eu/jobs/search",
    "https://www.scholars4dev.com/",
    "https://www.findaphd.com/phds/",
    "https://www.educanada.ca/scholarships-bourses/index.aspx?lang=eng",
    "https://www.profellow.com/fellowships/",
    "https://www.scholarshipportal.com/scholarships",
    "https://www.iefa.org/scholarships",
    "https://opportunitydesk.org/category/fellowships/",
}


def title_key(title: str) -> str:
    return re.sub(r"\s+", " ", _FILLER.sub(" ", norm(title))).strip()


def similar(a: dict, b: dict) -> bool:
    ka, kb = title_key(a["title"]), title_key(b["title"])
    if not ka or not kb:
        return False
    if SequenceMatcher(None, ka, kb).ratio() < FUZZY_THRESHOLD:
        return False
    ia, ib = a["institution"], b["institution"]
    if "Unspecified" in (ia, ib):
        return True
    return SequenceMatcher(None, norm(ia), norm(ib)).ratio() >= 0.6


def load(path: Path) -> list[dict]:
    if not path.exists():
        return []
    data = json.loads(path.read_text() or "[]")
    return data if isinstance(data, list) else []


def save(path: Path, records: list[dict]) -> None:
    records.sort(key=lambda r: (r["date_added"], r["title"]), reverse=True)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(records, indent=2, ensure_ascii=False) + "\n")


def known_urls(records: list[dict]) -> set[str]:
    urls = set()
    for r in records:
        urls.add(r["source_url"])
        urls.update(x["source_url"] for x in r.get("also_listed_on", []))
    return urls


def _merge(existing: dict, new: dict) -> bool:
    """Merge a duplicate into an existing record. Returns True if anything changed."""
    changed = False
    if new["source_url"] != existing["source_url"]:
        also = existing.setdefault("also_listed_on", [])
        if all(x["source_url"] != new["source_url"] for x in also):
            also.append({"source_name": new["source_name"], "source_url": new["source_url"]})
            changed = True
    # Fill gaps in the existing record with facts the new portal knows.
    for field, unknown in (("host_country", "Unspecified"), ("institution", "Unspecified"),
                           ("discipline", "Unspecified"), ("deadline", "Rolling"),
                           ("eligible_nationalities", "All nationalities")):
        if existing[field] == unknown and new[field] != unknown:
            existing[field] = new[field]
            changed = True
    if new.get("host_countries") and not existing.get("host_countries"):
        existing["host_countries"] = new["host_countries"]
        changed = True
    if existing["funding_type"] == "Partial" and new["funding_type"] != "Partial":
        existing["funding_type"] = new["funding_type"]
        changed = True
    if existing["degree_level"] != new["degree_level"] and {existing["degree_level"], new["degree_level"]} == {"Master's", "PhD"}:
        existing["degree_level"] = "Master's / PhD"
        changed = True
    return changed


def unique_slug(slug: str, taken: set[str], rec_id: str) -> str:
    if slug not in taken:
        return slug
    candidate = f"{slug[:71].rstrip('-')}-{rec_id[:8]}"
    n = 2
    while candidate in taken:
        candidate = f"{slug[:70].rstrip('-')}-{rec_id[:6]}{n}"
        n += 1
    return candidate


class Store:
    def __init__(self, data_dir: Path) -> None:
        self.active_path = data_dir / "scholarships.json"
        self.archive_path = data_dir / "archive.json"
        self.active = [r for r in load(self.active_path) if r.get("source_url") not in PLACEHOLDER_URLS]
        self.archive = [r for r in load(self.archive_path) if r.get("source_url") not in PLACEHOLDER_URLS]
        self.dropped_placeholders = (len(load(self.active_path)) + len(load(self.archive_path))
                                     - len(self.active) - len(self.archive))
        self.ids = {r["id"] for r in self.active + self.archive}
        self.slugs = {r["slug"] for r in self.active + self.archive}
        self.urls = known_urls(self.active + self.archive)

    def add(self, rec: dict, regenerate_summary) -> str:
        """Insert or merge. Returns 'new', 'merged' or 'duplicate'."""
        if rec["id"] in self.ids or rec["source_url"] in self.urls:
            self._backfill(rec)
            return "duplicate"
        for existing in self.active:
            if similar(existing, rec):
                if _merge(existing, rec):
                    existing["summary"] = regenerate_summary(existing)
                self.urls.add(rec["source_url"])
                return "merged"
        rec["slug"] = unique_slug(rec["slug"], self.slugs, rec["id"])
        self.active.append(rec)
        self.ids.add(rec["id"])
        self.slugs.add(rec["slug"])
        self.urls.add(rec["source_url"])
        return "new"

    def _backfill(self, rec: dict) -> None:
        """Copy optional facts (acronym, project link) a portal now gives onto the saved record."""
        for r in self.active + self.archive:
            if r["id"] == rec["id"] or r["source_url"] == rec["source_url"]:
                for k in ("acronym", "project_url"):
                    if rec.get(k) and not r.get(k):
                        r[k] = rec[k]
                return

    def refresh_countries(self, regenerate_summary) -> int:
        """Re-run country detection on saved records whose country is still unknown.

        Uses only facts already in the record (title, institution, listing URL), so records
        that the portals no longer show still benefit when the rules improve.
        """
        changed = 0
        for r in self.active + self.archive:
            before = (r["host_country"], r.get("host_countries"))
            if r["host_country"] == "Unspecified":
                inst = r["institution"] if r["institution"] != "Unspecified" else ""
                r["host_country"] = detect_country(r["title"], "", inst)
            if (r["host_country"] == "Multiple" and not r.get("host_countries")
                    and r["source_name"] == "Erasmus Mundus Catalogue"):
                c = country_from_url(r["source_url"])
                if c:
                    r["host_countries"] = [c]
            if (r["host_country"], r.get("host_countries")) != before:
                r["summary"] = regenerate_summary(r)
                changed += 1
        return changed

    def expire(self, today: date) -> int:
        """Move past-deadline (and very old rolling) listings to the archive."""
        keep, moved = [], 0
        cutoff = (today - timedelta(days=ROLLING_MAX_AGE_DAYS)).isoformat()
        for r in self.active:
            dl = r["deadline"]
            expired = (dl != "Rolling" and dl < today.isoformat()) or (dl == "Rolling" and r["date_added"] < cutoff)
            if expired:
                r["status"] = "expired"
                self.archive.append(r)
                moved += 1
            else:
                keep.append(r)
        self.active = keep
        return moved

    def save(self) -> None:
        save(self.active_path, self.active)
        save(self.archive_path, self.archive)
