"""Generic adapters: RSS/Atom feeds and HTML listing pages."""
from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from urllib.parse import urljoin, urlsplit, urlunsplit

from bs4 import BeautifulSoup

from ..http import Fetcher, RobotsDisallowed
from ..normalize import RawItem, clean_text

log = logging.getLogger(__name__)


def html_to_text(html: str) -> str:
    soup = BeautifulSoup(html or "", "lxml")
    for tag in soup(["script", "style", "noscript", "nav", "footer", "header", "form", "aside"]):
        tag.decompose()
    return clean_text(soup.get_text(" "))


def failure_status(notes: list[str]) -> str:
    """'robots_blocked' when every URL was refused by robots.txt rules, else 'error'."""
    return "robots_blocked" if notes and all(n.startswith("robots.txt disallows") for n in notes) else "error"


def strip_fragment(url: str) -> str:
    p = urlsplit(url)
    return urlunsplit((p.scheme, p.netloc, p.path, p.query, ""))


@dataclass
class SourceResult:
    name: str
    items: list[RawItem] = field(default_factory=list)
    status: str = "ok"  # ok | robots_blocked | error | empty
    notes: list[str] = field(default_factory=list)


@dataclass
class Source:
    name: str
    homepage: str
    max_items: int = 40
    hints: dict = field(default_factory=dict)

    def collect(self, fetcher: Fetcher, known_urls: set[str]) -> SourceResult:
        raise NotImplementedError

    # Shared helper: fetch candidate URLs in order, recording why each failed.
    def _fetch_first(self, fetcher: Fetcher, urls: list[str], res: SourceResult, all_ok: bool = False):
        pages = []
        for u in urls:
            try:
                resp = fetcher.get(u)
                pages.append((u, resp))
                if not all_ok:
                    break
            except RobotsDisallowed:
                res.notes.append(f"robots.txt disallows {u}")
            except Exception as exc:  # noqa: BLE001 - one bad URL must not stop the source
                res.notes.append(f"{u}: {type(exc).__name__}: {str(exc)[:160]}")
        return pages


@dataclass
class FeedSource(Source):
    feeds: list[str] = field(default_factory=list)
    fetch_all_feeds: bool = True

    def collect(self, fetcher, known_urls):
        res = SourceResult(self.name)
        pages = self._fetch_first(fetcher, self.feeds, res, all_ok=self.fetch_all_feeds)
        seen = set()
        for _, resp in pages:
            soup = BeautifulSoup(resp.content, "xml")
            entries = soup.find_all(["item", "entry"])
            for e in entries:
                title = clean_text(e.find("title").get_text() if e.find("title") else "")
                link_el = e.find("link")
                link = ""
                if link_el is not None:
                    link = link_el.get("href") or link_el.get_text()
                link = strip_fragment(clean_text(link))
                if not title or not link or link in seen:
                    continue
                seen.add(link)
                body = ""
                for tag in ("encoded", "content", "description", "summary"):
                    el = e.find(tag)
                    if el is not None and el.get_text(strip=True):
                        body = el.get_text()
                        break
                cats = " ".join(c.get_text() for c in e.find_all("category"))
                res.items.append(RawItem(self.name, title, link, f"{cats}. {html_to_text(body)}", dict(self.hints)))
                if len(res.items) >= self.max_items:
                    break
        if not pages:
            res.status = failure_status(res.notes)
        elif not res.items:
            res.status = "empty"
        return res


@dataclass
class HtmlListSource(Source):
    """Scrape listing pages for links matching `link_pattern`, optionally visit detail pages."""

    list_urls: list[str] = field(default_factory=list)
    link_pattern: str = ""
    exclude_pattern: str = r"$^"
    fetch_details: bool = True
    max_detail_fetches: int = 20
    container_tags: tuple = ("tr", "li", "article")

    def item_from_anchor(self, a, page_url: str) -> RawItem | None:
        href = strip_fragment(urljoin(page_url, a.get("href", "")))
        title = clean_text(a.get_text(" "))
        if len(title) < 8:
            return None
        container = a.find_parent(list(self.container_tags))
        context = clean_text(container.get_text(" ")) if container else ""
        return RawItem(self.name, title, href, context[:2000], dict(self.hints))

    def collect(self, fetcher, known_urls):
        res = SourceResult(self.name)
        pages = self._fetch_first(fetcher, self.list_urls, res, all_ok=True)
        rx, ex = re.compile(self.link_pattern), re.compile(self.exclude_pattern)
        seen: set[str] = set()
        for page_url, resp in pages:
            soup = BeautifulSoup(resp.text, "lxml")
            for a in soup.find_all("a", href=True):
                href = urljoin(resp.url, a["href"])
                if not rx.search(href) or ex.search(href):
                    continue
                item = self.item_from_anchor(a, resp.url)
                if item is None or item.url in seen:
                    continue
                seen.add(item.url)
                res.items.append(item)
                if len(res.items) >= self.max_items:
                    break
        if not pages:
            res.status = failure_status(res.notes)
            return res
        if not res.items:
            res.status = "empty"
            res.notes.append("listing fetched but no matching links (site may render with JavaScript or changed layout)")
            return res
        if self.fetch_details:
            self._enrich(fetcher, res, known_urls)
        return res

    def _enrich(self, fetcher, res: SourceResult, known_urls: set[str]) -> None:
        budget, blocked = self.max_detail_fetches, 0
        for item in res.items:
            if item.url in known_urls or budget <= 0:
                continue
            budget -= 1
            try:
                resp = fetcher.get(item.url)
            except RobotsDisallowed:
                blocked += 1
                continue
            except Exception as exc:  # noqa: BLE001
                res.notes.append(f"detail {item.url}: {type(exc).__name__}")
                continue
            soup = BeautifulSoup(resp.text, "lxml")
            h1 = soup.find("h1")
            if h1 and len(clean_text(h1.get_text())) >= 8:
                item.title = clean_text(h1.get_text(" "))
            main = soup.find("main") or soup.find("article") or soup.body or soup
            item.text = f"{item.text} {html_to_text(str(main))[:8000]}"
        if blocked:
            res.notes.append(f"robots.txt disallows {blocked} detail pages; used listing text only")
