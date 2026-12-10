#!/usr/bin/env python3
"""Daily ShelfScout scan: fetch the 10 portals, normalize, dedupe, expire, save.

Usage: python scripts/daily_scan.py [--data-dir data] [--only FindAPhD,DAAD] [--dry-run]
Writes data/scholarships.json, data/archive.json and data/scan-report.json.
Prints a one-line commit message to stdout's last line and, on GitHub Actions,
sets the `commit_message` and `new_count` outputs.
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import sys
import time
from datetime import date, datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from scanner.enrich import enrich_programmes, prune_stale_about  # noqa: E402
from scanner.http import Fetcher  # noqa: E402
from scanner.normalize import build_summary, normalize  # noqa: E402
from scanner.sources import SOURCES  # noqa: E402
from scanner.store import Store  # noqa: E402

log = logging.getLogger("daily_scan")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--data-dir", default=str(Path(__file__).resolve().parent.parent / "data"))
    ap.add_argument("--only", default="", help="comma-separated source names")
    ap.add_argument("--dry-run", action="store_true", help="do not write files")
    ap.add_argument("--today", default="", help="override date (YYYY-MM-DD), for testing")
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

    today = date.fromisoformat(args.today) if args.today else datetime.now(timezone.utc).date()
    data_dir = Path(args.data_dir)
    store = Store(data_dir)
    fetcher = Fetcher()
    only = {s.strip() for s in args.only.split(",") if s.strip()}

    report = {"date": today.isoformat(), "started_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
              "sources": [], "dropped_placeholders": store.dropped_placeholders}
    total_new = 0
    for source in SOURCES:
        if only and source.name not in only:
            continue
        t0 = time.monotonic()
        entry = {"source": source.name, "status": "ok", "fetched": 0, "in_scope": 0, "new": 0,
                 "merged": 0, "duplicate": 0, "notes": []}
        try:
            result = source.collect(fetcher, store.urls)
            entry["status"], entry["notes"] = result.status, result.notes[:10]
            entry["fetched"] = len(result.items)
            for item in result.items:
                rec = normalize(item, today)
                if rec is None:
                    continue
                entry["in_scope"] += 1
                entry[store.add(rec, build_summary)] += 1
        except Exception as exc:  # noqa: BLE001 - one source must never break the run
            log.exception("source %s failed", source.name)
            entry["status"], entry["notes"] = "error", [f"{type(exc).__name__}: {str(exc)[:200]}"]
        entry["seconds"] = round(time.monotonic() - t0, 1)
        total_new += entry["new"]
        report["sources"].append(entry)
        log.info("%-25s %-15s fetched=%d in_scope=%d new=%d merged=%d dup=%d %s", source.name, entry["status"],
                 entry["fetched"], entry["in_scope"], entry["new"], entry["merged"], entry["duplicate"],
                 "; ".join(entry["notes"][:2]))

    countries_refreshed = store.refresh_countries(build_summary)
    if not only or "Erasmus Mundus Catalogue" in only:
        pruned = prune_stale_about(store.active + store.archive)
        report["programme_pages"] = enrich_programmes(store.active, fetcher, today)
        report["programme_pages"]["pruned"] = pruned
        log.info("programme pages: %s", report["programme_pages"])
    expired = store.expire(today)
    report.update({"new": total_new, "expired": expired, "countries_refreshed": countries_refreshed, "active_total": len(store.active),
                   "archive_total": len(store.archive), "requests": fetcher.requests_made,
                   "finished_at": datetime.now(timezone.utc).isoformat(timespec="seconds")})

    if not args.dry_run:
        store.save()
        (data_dir / "scan-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")

    msg = f"chore(data): daily scan {today.isoformat()} — +{total_new} new scholarships"
    if expired:
        msg += f", {expired} archived"
    gh_out = os.environ.get("GITHUB_OUTPUT")
    if gh_out:
        with open(gh_out, "a") as fh:
            fh.write(f"commit_message={msg}\nnew_count={total_new}\n")
    print(json.dumps({k: report[k] for k in ("new", "expired", "active_total", "archive_total")}))
    print(msg)
    ok_sources = sum(1 for s in report["sources"] if s["status"] == "ok")
    return 0 if ok_sources or only else 1  # fail loudly only if every source failed


if __name__ == "__main__":
    sys.exit(main())
