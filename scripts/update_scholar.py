"""Refresh assets/data/scholar.json with the citation counts on Google Scholar.

Run by .github/workflows/scholar.yml. Google Scholar has no API, so this reads
the public profile page and parses the "Cited by" table (Citations, h-index,
i10-index, "All" column). Scholar sometimes answers automated requests with a
CAPTCHA page: in that case the script leaves the file untouched and exits 0,
so the site keeps showing the last good value instead of a wrong one.
"""
import datetime
import json
import re
import sys
import urllib.request
from pathlib import Path

USER = "kn2NvFsAAAAJ"
URL = f"https://scholar.google.com/citations?user={USER}&hl=en"
OUT = Path(__file__).resolve().parent.parent / "assets" / "data" / "scholar.json"


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
                      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def parse(html: str) -> dict | None:
    # The stats table has three rows; the first number in each row is the "All" column.
    table = re.search(r'id="gsc_rsb_st".*?</table>', html, re.S)
    if not table:
        return None
    values = re.findall(r'class="gsc_rsb_std">(\d+)<', table.group(0))
    if len(values) < 6:
        return None
    return {"citations": int(values[0]), "h_index": int(values[2]), "i10_index": int(values[4])}


def main() -> int:
    try:
        stats = parse(fetch(URL))
    except Exception as e:  # network error, HTTP 429, ...
        print(f"Scholar not reachable ({e}); keeping the previous value.")
        return 0
    if stats is None:
        print("Scholar returned a page without the stats table (likely a CAPTCHA); keeping the previous value.")
        return 0

    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    # Never publish a drop caused by a partial or odd page: citation counts only grow.
    if stats["citations"] < old.get("citations", 0):
        print(f"Parsed {stats['citations']} < stored {old['citations']}; ignoring.")
        return 0
    if all(stats[k] == old.get(k) for k in stats):
        print(f"No change ({stats['citations']} citations).")
        return 0

    data = {**stats, "updated": datetime.date.today().isoformat(),
            "profile": f"https://scholar.google.com/citations?user={USER}"}
    OUT.write_text(json.dumps(data, indent=2) + "\n")
    print(f"Updated: {old.get('citations')} -> {stats['citations']} citations.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
