from types import SimpleNamespace

from scanner.http import RobotsDisallowed
from scanner.sources.base import FeedSource, HtmlListSource
from scanner.sources.registry import SOURCES, ErasmusCatalogueSource

FEED = """<?xml version="1.0"?><rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>
<item><title>Gates Cambridge Scholarships 2027</title><link>https://s4d.org/1/</link>
<category>Masters</category><content:encoded><![CDATA[<p>Full scholarships for postgraduate study.</p>]]></content:encoded></item>
</channel></rss>"""

LIST = """<html><body><table>
<tr><td><a href="/scholarships/3596/MPOWER_Monthly_Scholarship">MPOWER Monthly Scholarship</a></td><td>Host Countries: Canada</td></tr>
<tr><td><a href="/about">About us page</a></td></tr></table></body></html>"""

ERASMUS = """<div><a href="http://www.reanima.eu/">RE:ANIMA - European Master in Animation</a>
<a href="https://erasmus-plus.ec.europa.eu/projects/search/details/101325714">RE:ANIMA - Project overview</a></div>"""


class FakeFetcher:
    def __init__(self, pages, blocked=()):
        self.pages, self.blocked = pages, set(blocked)

    def get(self, url):
        if url in self.blocked:
            raise RobotsDisallowed(url)
        body = self.pages[url]
        return SimpleNamespace(url=url, text=body, content=body.encode())


def test_feed_source():
    src = FeedSource(name="Scholars4Dev", homepage="", feeds=["https://s4d.org/feed/"])
    res = src.collect(FakeFetcher({"https://s4d.org/feed/": FEED}), set())
    assert res.status == "ok" and res.items[0].title.startswith("Gates")
    assert "postgraduate" in res.items[0].text


def test_html_list_source_and_robots_blocked_details():
    src = HtmlListSource(name="IEFA", homepage="", list_urls=["https://www.iefa.org/scholarships"],
                         link_pattern=r"iefa\.org/scholarships/\d+/")
    detail = "https://www.iefa.org/scholarships/3596/MPOWER_Monthly_Scholarship"
    res = src.collect(FakeFetcher({"https://www.iefa.org/scholarships": LIST}, blocked={detail}), set())
    assert [i.url for i in res.items] == [detail]
    assert "Canada" in res.items[0].text
    assert any("robots.txt disallows 1 detail" in n for n in res.notes)


def test_whole_source_blocked():
    src = FeedSource(name="ProFellow", homepage="", feeds=["https://p.org/feed/"])
    res = src.collect(FakeFetcher({}, blocked={"https://p.org/feed/"}), set())
    assert res.status == "robots_blocked"


def test_erasmus_catalogue():
    src = ErasmusCatalogueSource(name="Erasmus Mundus Catalogue", homepage="", list_urls=["https://e.eu/c"])
    res = src.collect(FakeFetcher({"https://e.eu/c": ERASMUS}), set())
    assert res.items[0].url == "http://www.reanima.eu/"


def test_registry_has_ten_named_sources():
    from scanner.normalize import SOURCE_NAMES
    assert [s.name for s in SOURCES] == list(SOURCE_NAMES)
