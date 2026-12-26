#!/usr/bin/env python3
"""How many pictures Pax has used and has left.  Usage: python3 tools/art_count.py"""
import json, os, sys, datetime
from zoneinfo import ZoneInfo
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(root, "tools"))
from publish import blocked_art, REUSE_DAYS
lib = json.load(open(os.path.join(root, "art-library.json")))["art"]
log = json.load(open(os.path.join(root, "data/art-used.json")))
ok = {a["id"] for a in lib if a.get("tone") != "graphic"}
last, launched = log.get("last", {}), log.get("launched")
today = datetime.datetime.now(ZoneInfo("America/New_York")).date().isoformat()
used = ok & set(last)
print(f"Library {len(lib)} · too graphic to run {len(lib) - len(ok)} · usable {len(ok)}")
print(f"Ever used {len(used)} · never used {len(ok) - len(used)}")
if launched and today >= launched:
    since = {k for k in used if last[k] >= launched}
    print(f"Live since {launched}: used since launch {len(since)} · free to run today {len(ok - blocked_art(log, today)[0])} (reuse after {REUSE_DAYS} days)")
else:
    print(f"Not launched yet: all {len(used)} used pictures can run again once Pax goes live")
