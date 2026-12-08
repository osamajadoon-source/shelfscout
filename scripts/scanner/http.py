"""Polite HTTP client: robots.txt enforcement, per-host rate limits, retries."""
from __future__ import annotations

import logging
import time
from urllib.parse import urlsplit

import requests

from . import robots

log = logging.getLogger(__name__)

USER_AGENT = "ShelfScoutBot/1.0 (+https://useshelfscout.com/about; daily scholarship index)"
AGENT_TOKEN = "ShelfScoutBot"
DEFAULT_DELAY = 2.0  # seconds between requests to the same host
TIMEOUT = 25
MAX_BYTES = 5_000_000


class RobotsDisallowed(Exception):
    pass


class RobotsUnavailable(Exception):
    """robots.txt could not be read, so we do not crawl the host this run."""


class Fetcher:
    def __init__(self, delay: float = DEFAULT_DELAY) -> None:
        self.session = requests.Session()
        self.session.headers.update(
            {
                "User-Agent": USER_AGENT,
                "Accept": "text/html,application/xhtml+xml,application/rss+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "en;q=0.9",
            }
        )
        self.delay = delay
        self._robots: dict[str, robots.Robots] = {}
        self._last: dict[str, float] = {}
        self.requests_made = 0

    # -- robots -----------------------------------------------------------
    def robots_for(self, url: str) -> robots.Robots:
        parts = urlsplit(url)
        origin = f"{parts.scheme}://{parts.netloc}"
        if origin not in self._robots:
            self._robots[origin] = self._load_robots(origin)
        return self._robots[origin]

    def _load_robots(self, origin: str) -> robots.Robots:
        try:
            resp = self._raw_get(origin + "/robots.txt", allow_redirects=True)
        except requests.RequestException as exc:
            log.warning("robots.txt unreachable for %s (%s); treating as disallow-all", origin, exc)
            return robots.Robots(rules=[], disallow_all=True, unavailable=type(exc).__name__)
        if resp.status_code in (401, 403) or resp.status_code >= 500:
            log.warning("robots.txt for %s returned %s; treating as disallow-all", origin, resp.status_code)
            return robots.Robots(rules=[], disallow_all=True, unavailable=f"HTTP {resp.status_code}")
        if resp.status_code >= 400:
            return robots.Robots(rules=[])  # no robots.txt: everything allowed
        return robots.parse(resp.text, AGENT_TOKEN)

    def allowed(self, url: str) -> bool:
        return self.robots_for(url).can_fetch(url)

    # -- fetching ---------------------------------------------------------
    def _throttle(self, host: str, delay: float) -> None:
        wait = self._last.get(host, 0) + delay - time.monotonic()
        if wait > 0:
            time.sleep(wait)
        self._last[host] = time.monotonic()

    def _raw_get(self, url: str, **kw) -> requests.Response:
        host = urlsplit(url).netloc
        self._throttle(host, self.delay)
        self.requests_made += 1
        return self.session.get(url, timeout=TIMEOUT, **kw)

    def get(self, url: str) -> requests.Response:
        """GET `url` if robots.txt allows it. Raises RobotsDisallowed or requests errors."""
        rb = self.robots_for(url)
        if rb.unavailable:
            raise RobotsUnavailable(f"robots.txt unavailable ({rb.unavailable}) for {url}")
        if not rb.can_fetch(url):
            raise RobotsDisallowed(url)
        host = urlsplit(url).netloc
        delay = max(self.delay, rb.crawl_delay or 0)
        last_exc: Exception | None = None
        for attempt in range(3):
            self._throttle(host, delay)
            self.requests_made += 1
            try:
                resp = self.session.get(url, timeout=TIMEOUT, stream=True)
                content = resp.raw.read(MAX_BYTES + 1, decode_content=True)
                resp._content = content[:MAX_BYTES]
            except requests.RequestException as exc:
                last_exc = exc
                time.sleep(2 ** attempt * 2)
                continue
            # A redirect may land on another host: re-check robots for the final URL.
            if resp.url != url and not self.allowed(resp.url):
                raise RobotsDisallowed(resp.url)
            if resp.status_code == 429 or resp.status_code >= 500:
                last_exc = requests.HTTPError(f"{resp.status_code} for {url}")
                retry_after = resp.headers.get("Retry-After", "")
                time.sleep(min(int(retry_after), 60) if retry_after.isdigit() else 2 ** attempt * 3)
                continue
            resp.raise_for_status()
            return resp
        assert last_exc is not None
        raise last_exc
