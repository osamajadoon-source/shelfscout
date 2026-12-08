import json
from datetime import date

from scanner.normalize import RawItem, build_summary, normalize
from scanner.store import Store

TODAY = date(2026, 12, 8)


def rec(source, title, url, text="PhD studentship with stipend and tuition fees. Deadline: 1 February 2027"):
    return normalize(RawItem(source, title, url, text), TODAY)


def test_dedupe_merge_and_expire(tmp_path):
    (tmp_path / "scholarships.json").write_text(json.dumps([
        {**rec("FindAPhD", "Old PhD Studentship in Physics", "https://a.org/old"), "deadline": "2026-11-30"},
    ]))
    store = Store(tmp_path)
    a = rec("FindAPhD", "Fully Funded PhD Studentship in Marine Ecology at University of Plymouth", "https://a.org/1")
    b = rec("EURAXESS", "PhD Studentship in Marine Ecology, University of Plymouth", "https://b.org/1")
    c = rec("FindAPhD", "PhD in Quantum Optics", "https://a.org/2")
    assert store.add(a, build_summary) == "new"
    assert store.add(dict(a), build_summary) == "duplicate"
    assert store.add(b, build_summary) == "merged"
    assert store.add(c, build_summary) == "new"
    merged = next(r for r in store.active if r["source_url"] == "https://a.org/1")
    assert merged["also_listed_on"] == [{"source_name": "EURAXESS", "source_url": "https://b.org/1"}]

    assert store.expire(TODAY) == 1
    store.save()
    archive = json.loads((tmp_path / "archive.json").read_text())
    assert archive[0]["status"] == "expired" and archive[0]["title"] == "Old PhD Studentship in Physics"
    assert len(json.loads((tmp_path / "scholarships.json").read_text())) == 2


def test_slug_uniqueness(tmp_path):
    store = Store(tmp_path)
    assert store.add(rec("FindAPhD", "PhD in Quantum Optics", "https://a.org/1"), build_summary) == "new"
    r2 = rec("IEFA", "PhD in Quantum Optics", "https://iefa.org/2")
    r2["institution"] = "Other University Somewhere"
    r2["id"] = "f" * 64
    # Same title from a different institution -> fuzzy match says duplicate unless institutions differ.
    store.active[0]["institution"] = "Completely Different Institute Elsewhere"
    assert store.add(r2, build_summary) == "new"
    assert len({r["slug"] for r in store.active}) == 2


def test_placeholders_dropped(tmp_path):
    (tmp_path / "scholarships.json").write_text(json.dumps([
        {**rec("DAAD", "DAAD EPOS Postgraduate Scholarships", "https://x.org"),
         "source_url": "https://www.daad.de/en/study-and-research-in-germany/scholarships/"}]))
    store = Store(tmp_path)
    assert store.active == [] and store.dropped_placeholders == 1
