"""Minimal robots.txt parser with Google-style matching.

Python's urllib.robotparser ignores `*` and `$` wildcards, which several of our
sources rely on (e.g. EURAXESS `Disallow: /jobs/*`), so we implement the
RFC 9309 rules ourselves: pick the most specific user-agent group, then the
longest matching rule wins, and Allow wins a tie.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from urllib.parse import urlsplit


@dataclass
class Rule:
    allow: bool
    pattern: str
    regex: re.Pattern = field(init=False, repr=False)

    def __post_init__(self) -> None:
        p = self.pattern
        anchored = p.endswith("$")
        if anchored:
            p = p[:-1]
        rx = "".join(".*" if ch == "*" else re.escape(ch) for ch in p)
        self.regex = re.compile("^" + rx + ("$" if anchored else ""))

    def matches(self, path: str) -> bool:
        return bool(self.regex.match(path))


@dataclass
class Robots:
    rules: list[Rule]
    crawl_delay: float | None = None
    disallow_all: bool = False
    unavailable: str | None = None  # why robots.txt could not be read (then nothing is fetched)

    def can_fetch(self, url: str) -> bool:
        if self.disallow_all:
            return False
        parts = urlsplit(url)
        path = parts.path or "/"
        if parts.query:
            path += "?" + parts.query
        best: Rule | None = None
        for rule in self.rules:
            if not rule.pattern:
                continue  # empty Disallow means allow everything
            if rule.matches(path):
                if (
                    best is None
                    or len(rule.pattern) > len(best.pattern)
                    or (len(rule.pattern) == len(best.pattern) and rule.allow)
                ):
                    best = rule
        return True if best is None else best.allow


def parse(text: str, agent_token: str) -> Robots:
    """Parse robots.txt and return the rules that apply to `agent_token`."""
    groups: list[tuple[list[str], list[Rule], float | None]] = []
    agents: list[str] = []
    rules: list[Rule] = []
    delay: float | None = None
    last_was_agent = False

    def flush() -> None:
        if agents:
            groups.append((list(agents), list(rules), delay))

    for raw in text.splitlines():
        line = raw.split("#", 1)[0].strip()
        if ":" not in line:
            continue
        key, value = (s.strip() for s in line.split(":", 1))
        key = key.lower()
        if key == "user-agent":
            if not last_was_agent:
                flush()
                agents, rules, delay = [], [], None
            agents.append(value.lower())
            last_was_agent = True
            continue
        last_was_agent = False
        if key in ("allow", "disallow"):
            if value and not value.startswith(("/", "*")):
                value = "/" + value  # tolerate sloppy rules like "site/maintenance"
            rules.append(Rule(allow=key == "allow", pattern=value))
        elif key == "crawl-delay":
            try:
                delay = float(value)
            except ValueError:
                pass
    flush()

    token = agent_token.lower()
    specific = [g for g in groups if any(a != "*" and a in token for a in g[0])]
    chosen = specific or [g for g in groups if "*" in g[0]]
    merged_rules = [r for g in chosen for r in g[1]]
    delays = [g[2] for g in chosen if g[2] is not None]
    return Robots(rules=merged_rules, crawl_delay=max(delays) if delays else None)
