#!/usr/bin/env python3
"""Search art-library.json for usable art.
Usage: python3 tools/find_art.py WORD [WORD ...] [--reflection] [--deaths] [--people] [-n 25]
  WORDs match tags, title or artist (any word matches; more matches rank higher).
  --deaths      the story reports deaths, strikes or casualties: hides battle scenes too
  --reflection  only works in the Reflection pool
  --people      only portraits and works whose subject is a person (portraits rank first)
Always hides graphic works and anything in the recent-use list (data/art-used.json).
"""
import json, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]; n = 25
if "-n" in args: i = args.index("-n"); n = int(args[i+1]); del args[i:i+2]
refl = "--reflection" in args; deaths = "--deaths" in args; people = "--people" in args
import re
PORT = re.compile(r"portrait|head of|bust of")
HUMAN = re.compile(r"portrait|head of|bust of|young (man|woman)|\bwoman\b|\bman\b|girl|boy|lady|gentleman|mother|seated figure|female|male")
words = [a.lower() for a in args if not a.startswith("--")]
lib = json.load(open(os.path.join(root, "art-library.json")))["art"]
recent = set(json.load(open(os.path.join(root, "data/art-used.json"))).get("recent", [])[:150])
hits = []
for a in lib:
    if a["id"] in recent or a.get("tone") == "graphic": continue
    if deaths and a.get("tone") == "battle": continue
    if refl and not a.get("reflection"): continue
    hay = " ".join(a.get("tags", [])).lower() + " " + a["title"].lower() + " " + a["artist"].lower()
    if people and not HUMAN.search(hay): continue
    score = sum(w in hay for w in words) if words else 1
    if people and score and PORT.search(hay): score += 0.5
    if score: hits.append((score, a))
hits.sort(key=lambda x: -x[0])
for s, a in hits[:n]:
    print(f'{a["id"]:<22} {a["artist"]}, "{a["title"][:60]}" ({a["year"]}) [{", ".join(a.get("tags", [])[:6])}]{" tone=battle" if a.get("tone") else ""}')
print(f"-- {len(hits)} matches", file=sys.stderr)
