from datetime import date
from types import SimpleNamespace

from scanner.enrich import clip, enrich_programmes, enrich_record, extract_ects, needs_check
from scanner.http import RobotsDisallowed
from scanner.normalize import RawItem, normalize
from scanner.sources.registry import ErasmusCatalogueSource
from scanner.store import Store

TODAY = date(2026, 12, 10)


def rec(**kw):
    base = {"id": "x", "title": "Medical Image Analysis", "source_name": "Erasmus Mundus Catalogue",
            "source_url": "https://maiamaster.org/"}
    base.update(kw)
    return base


def test_meta_description_and_single_ects():
    html = """<html><head><meta name="description" content="MAIA is a two-year joint master in medical
    imaging and applications taught at the universities of Girona, Cassino and Bourgogne."></head>
    <body><p>The programme is worth 120 ECTS.</p></body></html>"""
    r = rec()
    assert enrich_record(r, html)
    assert r["about"].startswith("MAIA is a two-year joint master")
    assert r["ects"] == 120 and r["duration_months"] == 24


def test_paragraph_fallback_and_ambiguous_ects_ignored():
    para = "This joint programme trains engineers in acoustics and vibration across four European universities, " \
           "with a mobility path and a final thesis in industry or research."
    html = f"<html><body><nav><p>{'x' * 200}</p></nav><main><p>Short.</p><p>{para}</p>" \
           "<p>60 ECTS per year, 120 ECTS in total.</p></main></body></html>"
    r = rec()
    enrich_record(r, html)
    assert r["about"] == para
    assert "ects" not in r


def test_junk_descriptions_rejected():
    html = '<html><head><meta name="description" content="This website uses cookies to improve your experience and more words here."></head></html>'
    r = rec()
    assert not enrich_record(r, html)
    assert "about" not in r


def test_clip_prefers_sentence_end():
    text = ("A" * 150) + ". " + ("b " * 200)
    out = clip(text)
    assert out.endswith(".") and len(out) <= 300


def test_extract_ects_none():
    assert extract_ects("no length here") is None


def test_needs_check_window():
    assert needs_check(rec(), TODAY)
    assert not needs_check(rec(details_checked="2026-12-01"), TODAY)
    assert needs_check(rec(details_checked="2026-11-01"), TODAY)
    assert not needs_check(rec(source_name="DAAD"), TODAY)


class FakeFetcher:
    def __init__(self, pages, blocked=()):
        self.pages, self.blocked = pages, set(blocked)

    def get(self, url):
        if url in self.blocked:
            raise RobotsDisallowed(url)
        if url not in self.pages:
            raise ConnectionError(url)
        return SimpleNamespace(text=self.pages[url], headers={"Content-Type": "text/html"})


def test_enrich_programmes_counts_and_marks_checked():
    good = '<html><head><meta name="description" content="A two-year joint master in marine environment and ocean services, taught by four universities across Europe with a research thesis."></head></html>'
    recs = [rec(source_url="https://a.eu/"), rec(source_url="https://b.eu/"), rec(source_url="https://c.eu/")]
    stats = enrich_programmes(recs, FakeFetcher({"https://a.eu/": good}, blocked={"https://b.eu/"}), TODAY)
    assert stats == {"checked": 3, "enriched": 1, "blocked": 1, "failed": 1}
    assert all(r["details_checked"] == "2026-12-10" for r in recs)


ERASMUS = """<div><a href="https://maiamaster.org/">EMJMD in Medical Image Analysis</a>
<a href="https://erasmus-plus.ec.europa.eu/projects/search/details/101325441">MAIA - Project overview</a></div>"""


def test_catalogue_acronym_and_project_url_flow_to_record(tmp_path):
    src = ErasmusCatalogueSource(name="Erasmus Mundus Catalogue", homepage="", list_urls=["https://e.eu/c"],
                                 hints={"degree_level": "Master's", "funding_type": "Fully Funded",
                                        "host_country": "Multiple", "institution": "Erasmus Mundus consortium",
                                        "eligible_nationalities": "All nationalities"})

    class F:
        def get(self, url):
            return SimpleNamespace(url=url, text=ERASMUS, content=ERASMUS.encode())

    item = src.collect(F(), set()).items[0]
    assert item.hints["acronym"] == "MAIA"
    out = normalize(item, TODAY)
    assert out["acronym"] == "MAIA"
    assert out["project_url"].endswith("/101325441")

    # An existing record without these fields gets them backfilled when seen again.
    store = Store(tmp_path)
    old = {k: v for k, v in out.items() if k not in ("acronym", "project_url")}
    store.active.append(old)
    store.ids.add(old["id"])
    store.urls.add(old["source_url"])
    assert store.add(dict(out), lambda r: r["summary"]) == "duplicate"
    assert old["acronym"] == "MAIA" and old["project_url"] == out["project_url"]


def test_catalogue_acronym_from_plain_text_before_url_link():
    html = """<div><a href="http://www.reanima.eu/">RE:ANIMA - European Master in Animation</a><br>
    ReAnima - Project overview<br>
    <a href="https://erasmus-plus.ec.europa.eu/projects/search/details/101325714">https://erasmus-plus.ec.europa.eu/projects/search/details/101325714</a></div>"""
    src = ErasmusCatalogueSource(name="Erasmus Mundus Catalogue", homepage="", list_urls=["https://e.eu/c"])

    class F:
        def get(self, url):
            return SimpleNamespace(url=url, text=html, content=html.encode())

    item = src.collect(F(), set()).items[0]
    assert item.hints["acronym"] == "ReAnima"
    assert item.hints["project_url"].endswith("/101325714")


def test_rejects_disclaimers_news_addresses_menus_and_mojibake():
    from scanner.enrich import _usable
    title = "Some Programme"
    bad = [
        "Funded by the European Union. Views and opinions expressed are however those of the author(s) only and do not necessarily reflect those of the EU.",
        "On 26 November, around 600 students came to Erasmus Day 2026, organised by the International Relations Office, to learn about studying abroad.",
        "Research Centre for Marine Biology (PIE-EHU) Areatza Pasealekua 48620 Plentzia Bizkaia Basque Country Spain and more words here to pass length.",
        "Welcome to Mipdal Program Structure Universities & Associates Student Life Application & Admission 0Specialization tracks 0Universities 0Scholarships",
        "Joint Master degree study Sustainability in Agriculture (Danube AgriFood Master â DAFM) focuses on food production and technology in the region.",
    ]
    assert not any(_usable(b, title) for b in bad)
    good = "The two-year MSc programme in European Environmental Economics and Policy prepares you to lead the green transition across four universities."
    assert _usable(good, title)


def test_soft_hyphens_removed():
    r = rec()
    html = '<html><head><meta name="description" content="The recruit­ment cam­paign for schol­ar­ship hold­ers for the 2027–2029 intake will run from November 15 2026 to February 15 2027."></head></html>'
    enrich_record(r, html)
    assert "­" not in r["about"] and "recruitment campaign" in r["about"]
