#!/usr/bin/env python3
"""Publish one Pax edition.

Usage:  python3 tools/publish.py path/to/edition.json [--dry-run]

The edition file holds ONE edition object (see RUNBOOK.md). This script:
  1. checks it against the Pax format and fails loudly on any problem,
  2. fills each story's art from art-library.json (stories give an art id),
  3. adds reading times,
  4. writes it into data/archive/YYYY-MM.json (replacing an edition with the same id),
  5. rebuilds data/feed.json (newest 9 editions) and data/months.json,
  6. records which art was used in data/art-used.json.
Then commit and push; the live site reads data/feed.json from GitHub.
"""
import json, re, sys, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
ARCH = os.path.join(DATA, "archive")
TYPES = {"Morning": "am", "Afternoon": "pm", "Evening": "ev"}
MIN_WORDS = {"Morning": 380, "Afternoon": 260, "Evening": 260}
COUNT = {"Morning": (6, 12), "Afternoon": (3, 8), "Evening": (3, 9)}

def order_key(e):
    """Sort key so a day's editions run Morning < Afternoon < Evening (plain id order puts -pm after -ev)."""
    d, _, t = str(e.get("id", "")).partition("-")
    return (d, {"am": 1, "pm": 2, "ev": 3}.get(t, 0))

def load(p, default):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return default

def save(p, obj):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write("\n")
    os.replace(tmp, p)

RECENT = 150      # before launch: no artwork returns within about a week of editions
REUSE_DAYS = 60   # after launch: a picture may return only after 2 months; find_art.py prefers 3

def blocked_art(log, date):
    """Art ids that can't run on this date, and the reason. log["launched"] is the public launch date
    (YYYY-MM-DD) or null. Uses before launch never count once Pax is live."""
    launched = log.get("launched")
    if not launched or str(date) < launched:
        return set(log.get("recent", [])[:RECENT]), f"ran in the last {RECENT} uses"
    try:
        cut = (datetime.date.fromisoformat(str(date)) - datetime.timedelta(days=REUSE_DAYS)).isoformat()
    except ValueError:
        return set(), ""
    return ({k for k, d in log.get("last", {}).items() if d >= launched and d > cut},
            f"ran in the last {REUSE_DAYS} days")

def words(s):
    return len(re.findall(r"[\w'’-]+", " ".join(p for p in s.get("b", []) if not p.startswith("## "))))

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if len(args) != 1:
        sys.exit(__doc__)
    ed = load(args[0], None)
    if not isinstance(ed, dict):
        sys.exit("ERROR: the edition file must hold one JSON object")

    lib = {a["id"]: a for a in load(os.path.join(ROOT, "art-library.json"), {"art": []})["art"]}
    used_log = load(os.path.join(DATA, "art-used.json"), {"recent": []})
    errs, warns = [], []

    # ---- edition fields
    t = ed.get("edition")
    if t not in TYPES:
        errs.append(f'edition must be one of {list(TYPES)} (got {t!r})')
    date = ed.get("date", "")
    try:
        d = datetime.date.fromisoformat(date)
    except Exception:
        errs.append(f"date must be YYYY-MM-DD (got {date!r})"); d = None
    if d and t in TYPES:
        want_id = d.strftime("%Y%m%d") + "-" + TYPES[t]
        if ed.get("id") != want_id:
            warns.append(f"id set to {want_id}"); ed["id"] = want_id
        ed["label"] = d.strftime("%A, %B ") + str(d.day) + d.strftime(", %Y")
    stories = ed.get("stories")
    if not isinstance(stories, list) or not stories:
        errs.append("stories must be a non-empty list"); stories = []
    elif t in COUNT and not (COUNT[t][0] <= len(stories) <= COUNT[t][1]):
        errs.append(f"{t} editions need {COUNT[t][0]}–{COUNT[t][1]} stories (got {len(stories)})")

    recent, why = blocked_art(used_log, date)   # before launch: about a week. After launch: 60 days
    seen_art, seen_head = set(), set()

    DEATH = re.compile(r"\b(killed|kills|killing|dead|deaths?|died|casualt|massacre|civilians?|bodies|wounded|injured|funeral|bomb(ed|ing)?|strike[sd]?)\b", re.I)
    def resolve_art(ref, where, text=""):
        aid = ref.get("id") if isinstance(ref, dict) else ref
        if aid not in lib:
            errs.append(f"{where}: art id {aid!r} is not in art-library.json"); return None
        a = lib[aid]
        if a.get("tone") == "graphic":
            errs.append(f"{where}: {aid} shows bodies, gore or death; never pair it with the news. Choose a restrained work")
        if a.get("tone") == "battle" and DEATH.search(text or ""):
            errs.append(f"{where}: {aid} is a battle scene and this story reports real deaths or harm; choose a restrained, symbolic work (ruins, empty landscape, diplomacy, a solitary figure, abstraction)")
        return {"id": aid, "src": a["src"], "title": a["title"], "artist": a["artist"], "year": a["year"], "pos": a.get("pos", "50% 40%")}

    for i, s in enumerate(stories, 1):
        w = f"story {i}"
        for k in ("k", "h", "d", "b", "w", "x", "src", "art"):
            if k not in s or s[k] in ("", [], None):
                errs.append(f"{w}: missing {k}")
        if not isinstance(s.get("b"), list):
            continue
        if not re.match(r"^[A-Z][A-Za-z &/-]+ · .+", s.get("k", "")):
            errs.append(f'{w}: kicker k must look like "Section · Subject" (got {s.get("k")!r})')
        if len(s.get("h", "")) > 90:
            errs.append(f"{w}: headline is over 90 characters")
        if s.get("h") in seen_head:
            errs.append(f"{w}: duplicate headline")
        seen_head.add(s.get("h"))
        n = words(s)
        if t in MIN_WORDS and n < MIN_WORDS[t]:
            errs.append(f"{w}: body is {n} words; {t} stories need at least {MIN_WORDS[t]}")
        for p in s["b"]:
            if not isinstance(p, str) or not p.strip():
                errs.append(f"{w}: empty paragraph"); break
            if "[[" in p or "http" in p:
                errs.append(f"{w}: paragraphs must be plain text (no links or markup)"); break
        src = s.get("src") or []
        good = [x for x in src if isinstance(x, dict) and x.get("n") and str(x.get("u", "")).startswith("https://")]
        if len(good) < 2:
            errs.append(f"{w}: needs at least 2 sources with names and https links")
        s["src"] = good
        s["u"] = good[0]["u"] if good else ""
        a = resolve_art(s.get("art"), w, " ".join([s.get("h",""), s.get("d","")] + [x for x in s.get("b",[]) if isinstance(x,str)]))
        if a:
            if a["id"] in seen_art:
                errs.append(f"{w}: art {a['id']} is already used in this edition")
            if a["id"] in recent:
                errs.append(f"{w}: art {a['id']} {why}; pick a different artwork")
            seen_art.add(a["id"]); s["art"] = a
        s["m"] = max(1, round(n / 230))
        s.pop("a", None)

    # ---- every edition carries Bitcoin & Ethereum, and a balance of good and hard news
    CRYPTO = re.compile(r"\b(bitcoin|btc|ether|ethereum|eth)\b", re.I)
    def is_crypto(s):
        return str(s.get("k", "")).startswith("Crypto · ") and CRYPTO.search(" ".join([s.get("h", ""), s.get("d", "")] + [x for x in s.get("b", []) if isinstance(x, str)]))
    if t in TYPES and stories and not any(is_crypto(s) for s in stories):
        errs.append('every edition needs one crypto story: kicker "Crypto · …" covering Bitcoin and Ethereum (RUNBOOK step 2)')
    need_good = {"Morning": 2, "Afternoon": 1, "Evening": 1}.get(t, 0)
    n_good = sum(1 for s in stories if s.get("good") is True)
    if n_good < need_good:
        errs.append(f'{t} editions need at least {need_good} genuinely good-news stories marked "good": true (got {n_good}); see RUNBOOK step 2')
    if stories and n_good > len(stories) // 2:
        errs.append('no more than half the stories may be marked "good": true; keep the paper balanced')

    # ---- the daily Reflection (required with the Evening edition)
    r = ed.get("reflection")
    if t == "Evening" and not r:
        errs.append("Evening editions must include the daily reflection")
    if r:
        if t != "Evening":
            errs.append("only the Evening edition carries a reflection")
        for k in ("k", "h", "d", "b", "q", "art", "src"):
            if not r.get(k):
                errs.append(f"reflection: missing {k}")
        if not str(r.get("k", "")).startswith("Reflection · "):
            errs.append('reflection: k must look like "Reflection · Theme"')
        if isinstance(r.get("b"), list):
            n = words(r)
            if n < 600:
                errs.append(f"reflection: body is {n} words; it needs at least 600")
            if any((not isinstance(p, str)) or "http" in p for p in r["b"]):
                errs.append("reflection: paragraphs must be plain text")
            r["m"] = max(1, round(n / 230))
        good = [x for x in (r.get("src") or []) if isinstance(x, dict) and x.get("n") and str(x.get("u", "")).startswith("https://")]
        if not good:
            errs.append("reflection: needs at least 1 source with a name and https link")
        r["src"] = good
        ra = resolve_art(r.get("art"), "reflection") if r.get("art") else None
        if ra and not lib[ra["id"]].get("reflection"):
            errs.append(f"reflection: {ra['id']} is not in the Reflection pool; choose a work marked \"reflection\": true (Cubism, abstraction, Japanese prints, Symbolist or modern works, drawings)")
        if ra:
            if ra["id"] in seen_art:
                errs.append(f"reflection: art {ra['id']} is already used in this edition")
            if ra["id"] in recent:
                errs.append(f"reflection: art {ra['id']} {why}; pick a different artwork")
            seen_art.add(ra["id"]); r["art"] = ra

    plate = ed.get("plate")
    if not plate:
        errs.append("plate is required: give the edition's top artwork its own art id")
    lead = stories[0] if stories else {}
    p = resolve_art(plate, "plate", " ".join([lead.get("h",""), lead.get("d","")])) if plate else None
    if p:
        if p["id"] in seen_art:
            errs.append(f"plate: art {p['id']} is already used by a story; the plate must be a different artwork")
        if p["id"] in recent:
            errs.append(f"plate: art {p['id']} {why}; pick a different artwork")
        seen_art.add(p["id"]); ed["plate"] = p
    if ed.get("otd") is not None and not isinstance(ed.get("otd"), str):
        errs.append("otd must be a short string or left out")

    for x in warns:
        print("note:", x)
    if errs:
        print("\nNOT PUBLISHED. Fix these and run again:")
        for x in errs:
            print("  -", x)
        sys.exit(1)

    ed["published"] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    month = ed["date"][:7]
    if dry:
        print(f"OK (dry run): {ed['id']} · {len(stories)} stories · {sum(s['m'] for s in stories)} min")
        return

    mp = os.path.join(ARCH, month + ".json")
    m = load(mp, {"editions": []})
    m["editions"] = [e for e in m["editions"] if e.get("id") != ed["id"]] + [ed]
    m["editions"].sort(key=order_key, reverse=True)
    save(mp, m)

    months = sorted({f[:-5] for f in os.listdir(ARCH) if re.match(r"^\d{4}-\d{2}\.json$", f)}, reverse=True)
    save(os.path.join(DATA, "months.json"), months)
    allr = []
    for mo in months[:2]:
        allr += load(os.path.join(ARCH, mo + ".json"), {"editions": []})["editions"]
    allr.sort(key=order_key, reverse=True)
    save(os.path.join(DATA, "feed.json"), {"updated": ed["published"], "editions": allr[:9]})

    used = [s["art"]["id"] for s in stories if isinstance(s.get("art"), dict)]
    if isinstance(ed.get("reflection"), dict) and isinstance(ed["reflection"].get("art"), dict):
        used.append(ed["reflection"]["art"]["id"])
    if isinstance(ed.get("plate"), dict) and ed["plate"].get("id"):
        used.append(ed["plate"]["id"])
    used_log["recent"] = (used + [x for x in used_log.get("recent", []) if x not in used])[:400]
    last = used_log.setdefault("last", {})   # the date each artwork last ran
    for x in used:
        last[x] = max(ed["date"], last.get(x, ""))
    used_log.setdefault("launched", None)
    save(os.path.join(DATA, "art-used.json"), used_log)
    print(f"PUBLISHED {ed['id']} · {len(stories)} stories · {sum(s['m'] for s in stories)} min. Now commit and push.")

if __name__ == "__main__":
    main()
