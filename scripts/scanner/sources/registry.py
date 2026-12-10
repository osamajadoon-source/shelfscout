"""The 10 target portals. Each adapter only fetches URLs that robots.txt allows."""
from __future__ import annotations

import re
from dataclasses import dataclass

from bs4 import BeautifulSoup

from ..normalize import RawItem, clean_text
from .base import FeedSource, HtmlListSource, SourceResult, failure_status


_OVERVIEW_RX = re.compile(r"^(.+?)\s*-\s*Project overview$", re.I)


@dataclass
class ErasmusCatalogueSource(HtmlListSource):
    """Each catalogue entry: programme title linked to its own website, then a project-details link."""

    def collect(self, fetcher, known_urls):
        res = SourceResult(self.name)
        pages = self._fetch_first(fetcher, self.list_urls, res, all_ok=True)
        if not pages:
            res.status = failure_status(res.notes)
            return res
        for _, resp in pages:
            soup = BeautifulSoup(resp.text, "lxml")
            for details in soup.find_all("a", href=lambda h: h and "projects/search/details/" in h):
                prog = details.find_previous("a", href=lambda h: h and h.startswith("http")
                                             and "europa.eu" not in h)
                if prog is None:
                    continue
                title = clean_text(prog.get_text(" "))
                if len(title) < 5 or any(i.url == prog["href"] for i in res.items):
                    continue
                hints = dict(self.hints)
                # "MAIA - Project overview" (plain text, or the link text in older markup) gives the
                # acronym; the link itself is the EU project record.
                acronym = None
                for txt in [details.get_text(" ")] + list(details.find_all_previous(string=True, limit=8)):
                    m = _OVERVIEW_RX.match(clean_text(txt))
                    if m:
                        acronym = m.group(1)
                        break
                if acronym and 2 <= len(acronym) <= 30 and acronym.lower() != title.lower():
                    hints["acronym"] = acronym
                if details["href"].startswith("https://erasmus-plus.ec.europa.eu/"):
                    hints["project_url"] = details["href"].strip()
                res.items.append(RawItem(self.name, title, prog["href"].strip(),
                                         "Erasmus Mundus Joint Master scholarship programme.", hints))
                if len(res.items) >= self.max_items:
                    break
        if not res.items:
            res.status = "empty"
            res.notes.append("catalogue fetched but no programme entries matched")
        return res


SOURCES = [
    HtmlListSource(
        name="FindAPhD",
        homepage="https://www.findaphd.com",
        list_urls=["https://www.findaphd.com/phds/?Sort=I", "https://www.findaphd.com/phds/funded-phd-projects/?Sort=I"],
        link_pattern=r"findaphd\.com/phds/project/",
        hints={"degree_level": "PhD"},
        container_tags=("div", "li", "article"),
        max_items=30,
        max_detail_fetches=15,
    ),
    FeedSource(
        name="ProFellow",
        homepage="https://www.profellow.com",
        feeds=["https://www.profellow.com/feed/"],
    ),
    HtmlListSource(
        name="ScholarshipPortal",
        homepage="https://www.scholarshipportal.com",
        list_urls=["https://www.scholarshipportal.com/scholarships", "https://www.mastersportal.com/scholarships/"],
        link_pattern=r"(scholarshipportal|mastersportal|phdportal)\.com/scholarships/\d+/",
        max_detail_fetches=15,
    ),
    HtmlListSource(
        name="EURAXESS",
        homepage="https://euraxess.ec.europa.eu",
        # robots.txt allows /jobs but disallows /jobs/* and any query string, so only the
        # landing page can be read and individual offers are recorded from listing text.
        list_urls=["https://euraxess.ec.europa.eu/jobs"],
        link_pattern=r"euraxess\.ec\.europa\.eu/jobs/\d+$",
        container_tags=("article", "li", "div"),
    ),
    HtmlListSource(
        name="DAAD",
        homepage="https://www.daad.de",
        list_urls=[
            "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/"
            "?status=&origin=&subjectGrps=&daad=&intention=&q=&page=1&back=1",
        ],
        link_pattern=r"21148-scholarship-database/\?.*detail=\d+",
        hints={"host_country": "Germany"},
        container_tags=("div", "li", "article"),
        max_detail_fetches=15,
    ),
    FeedSource(
        name="Scholars4Dev",
        homepage="https://www.scholars4dev.com",
        feeds=["https://www.scholars4dev.com/feed/"],
    ),
    ErasmusCatalogueSource(
        name="Erasmus Mundus Catalogue",
        homepage="https://www.eacea.ec.europa.eu",
        list_urls=["https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en"]
        + [f"https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en?page={n}" for n in range(1, 10)],
        hints={"degree_level": "Master's", "funding_type": "Fully Funded", "host_country": "Multiple",
               "institution": "Erasmus Mundus consortium", "eligible_nationalities": "All nationalities",
               # The catalogue lists no countries; a programme site on a national domain (.pl, .fr)
               # belongs to the coordinating university, which is one of the study countries.
               "partner_country_from_url": True},
        fetch_details=False,
        max_items=250,
    ),
    HtmlListSource(
        name="IEFA",
        homepage="https://www.iefa.org",
        list_urls=["https://www.iefa.org/scholarships"],
        link_pattern=r"iefa\.org/scholarships/\d+/",
        max_detail_fetches=20,
    ),
    HtmlListSource(
        name="EduCanada",
        homepage="https://www.educanada.ca",
        list_urls=[
            "https://www.educanada.ca/scholarships-bourses/non_can/index.aspx?lang=eng",
            "https://www.educanada.ca/scholarships-bourses/index.aspx?lang=eng",
        ],
        link_pattern=r"educanada\.ca/scholarships-bourses/(non_can|can/institutions)/[\w-]+\.aspx\?lang=eng",
        exclude_pattern=r"/index\.aspx",
        hints={"host_country": "Canada"},
        container_tags=("li", "article", "section"),
    ),
    FeedSource(
        name="Opportunity Desk",
        homepage="https://opportunitydesk.org",
        feeds=[
            "https://opportunitydesk.org/category/fellowships-and-scholarships/feed/",
            "https://opportunitydesk.org/category/scholarships/feed/",
            "https://opportunitydesk.org/feed/",
        ],
    ),
]
