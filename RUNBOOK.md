# Pax edition runbook

Pax publishes three free editions a day, built around public-domain art. A scheduled Claude task follows this runbook each time. Follow it exactly. No one reviews the edition before it goes live, so accuracy comes first.

## 0. Which edition

Work out the current time in America/New_York.

Pax publishes at **8 AM, 1 PM and 5 PM ET**. The scheduled runs start about 30 minutes earlier.

| Run starts (ET) | Edition | Stories | Words per story |
|---|---|---|---|
| before 11:00 | Morning (8 AM) | 8 | 450–650 |
| 11:00–14:59 | Afternoon (1 PM) | 5 | 300–450 |
| 15:00 or later | Evening (5 PM) | 6, plus the daily Reflection (step 4b) | 300–450 |

- Use today's ET date. Look in `data/feed.json`. If an edition of this type already exists for today, stop and publish nothing, unless one of these is true:
  - the person who started the run asked for a redo;
  - it's the Morning edition and the existing one was `published` before 06:00 ET. A test run overnight doesn't count as the morning paper, so write a fresh Morning edition. Publishing replaces the old one because it has the same id.

## 1. Know what Pax already said

Read `data/feed.json`, which holds the newest editions.

- Don't repeat a story from today's earlier editions or from yesterday's evening edition.
- The exception is a real new development. Then lead with what's new and point back briefly.
- Afternoon and Evening editions focus on what changed since the morning.

## 2. Find the stories

Pax covers the following, with roughly this mix for the Morning edition:

- **World / war / diplomacy:** 3 stories.
- **U.S. politics and policy:** 1 story.
- **Markets and the economy:** 1 story.
- **Health and medical breakthroughs:** 1 story.
- **Science, engineering, space or technology (including AI):** 1–2 stories.
- **Culture:** 1 story when there's a worthwhile one, such as music, art, film or a notable death.
- **Crypto (Bitcoin and Ethereum): 1 story in EVERY edition** (Morning, Afternoon and Evening), kicker `"Crypto · Bitcoin"`, `"Crypto · Ethereum"` or `"Crypto · Markets"`. Always give BTC and ETH prices and their 24-hour moves from a reputable source (Reuters, Bloomberg, CNBC, CoinDesk, The Block, or exchange and ETF data), then explain the *why*. Lead with the geopolitical and policy angle wherever one exists: sanctions and state use of crypto, national bitcoin reserves, U.S. and EU regulation (SEC, CFTC, MiCA, stablecoin laws), central-bank and dollar moves, ETF flows, major hacks or seizures, and network upgrades. Not price hype, not token promotions, no buy or sell advice. In the Afternoon and Evening editions, report what changed since the morning.

**What comes first: geopolitical weight.** Rank every candidate story by how much it changes the world's balance of power, security, economy or health: wars and ceasefires, great-power diplomacy, sanctions and trade, elections that shift a country's direction, central banks, energy, pandemics, decisive court rulings. That ranking decides the lead story and the order. Local crime, celebrity and viral items don't make Pax unless they carry that weight.

**Balance good news and hard news.** Pax isn't a feed of disasters. Every edition carries real good news, chosen by the same standard of importance: a ceasefire or deal holding, a medical breakthrough or approval, a scientific or engineering first, an economy recovering, a disease retreating, a rescue or reconstruction. Mark each such story `"good": true` (step 5). Morning needs at least 2, Afternoon and Evening at least 1, and no more than half the edition. Don't soften hard news to make it "good"; only mark stories that really are.

Search the web for the last 12 hours of news. The goal is the stories that matter most, not the most-clicked ones.

- **Go wide first:** run several searches across the desks, for example "world news today", "Ukraine", "Middle East", "markets today", "FDA approval", "NASA", "AI", "bitcoin price", "ethereum" and "crypto regulation". Also search for good news of real weight, for example "breakthrough", "ceasefire holds", "approved" and "record".
- **Then go deep:** for each chosen story, read at least 2 independent reputable outlets in full with WebFetch, plus primary documents where they exist, such as a court ruling, a company filing, a study or an official statement.
- **Reputable outlets:** Reuters, AP, BBC, Al Jazeera, NPR, PBS, The Guardian, Financial Times, Bloomberg, CNBC, Nikkei, DW, France 24, Euronews, STAT, Nature, Science, NASA, IEEE Spectrum, Ars Technica, TechCrunch, and official government or agency sites.
- **Skip:** anything you can't confirm in two places, rumors, partisan blogs, and press releases presented as news.
- If a site blocks WebFetch, use another outlet.

## 3. Write each story (house style)

Pax reads like a calm, literate newspaper.

**Voice**
- Plain language and short paragraphs, neutral and specific.
- No hype, no opinion, no "slams", "breaking" or clickbait.
- Explain the background a smart reader might not know.

**Originality and copyright**
- Write every sentence yourself.
- Never copy or closely paraphrase an outlet's sentences.
- At most one short direct quote per story, under 15 words, attributed to the person who said it.
- Attribute claims in the text, for example "according to Reuters" or "the health ministry said".

**Accuracy**
- Every fact must come from the sources you read in this run.
- Never invent numbers, names, quotes or dates.
- If sources disagree, say so.
- Write dates as weekdays or dates ("on Sunday", "December 6"). Never write "today" or "yesterday", because readers see the edition later.

**Structure** (fields are in step 5)
- **k (kicker):** "Section · Subject". Section is one of World, War, Diplomacy, Politics, Markets, Economy, Health, Science, Space, Technology, Engineering, Climate, Culture, Justice or Crypto. Example: "War · Ukraine".
- **h (headline):** under 70 characters, sentence case, no full stop.
- **d (dek):** one sentence of about 15–25 words that says why the story matters.
- **b (body):** 4–8 paragraphs. Morning stories get one or two "## Subheading" lines, written as their own array items. Afternoon and Evening stories get one at most.
- **w ("Why it matters"):** 1–2 sentences.
- **x ("What to watch"):** 1–2 sentences on what comes next, with dates where known.
- **src:** 2–5 sources, each {"n": outlet name, "u": exact article URL you read}.

## 4. Choose the art

The library has about 4,000 works: the original hand-picked set plus about 3,600 from the National Gallery of Art in Washington (ids `nga-…`). **Don't read the whole file.** Search it with `python3 tools/find_art.py WORD WORD … [--deaths] [--reflection] [-n 25]`, which hides graphic works and anything that can't run yet. Add `--deaths` for any story that reports deaths, strikes or casualties. Pick one artwork per story by its tags. The art should echo the story's theme without being literal or crass. Favor the great names and spread picks across eras, media and artists.

- **Fits:** a war story gets Goya, Callot or Uccello. A summit gets The Ambassadors or The Surrender of Breda. Medicine gets Rembrandt's Anatomy Lesson or Vesalius. AI gets Dürer's Draughtsman, Melencolia or The Creation of Adam. A flood gets Doré's Deluge.
- **Never** use religious or death imagery for a light story.
- **Match the art to how serious the story is.** Real people die in war and disaster stories, so the art must be dignified, never gruesome.
  - **Never** use works with `"tone": "graphic"`. They show bodies, gore or death.
  - **Never** use `"tone": "battle"` works when a story reports deaths, strikes, casualties or harm to civilians. Battle scenes suit only stories about military strategy, alliances or defense budgets.
  - For killings, strikes, wars and disasters, use restrained, symbolic works: ruins (Hubert Robert, Piranesi), empty or stormy landscapes (Friedrich, Turner, Cézanne), diplomacy (The Ambassadors, The Surrender of Breda, The Peace of Münster), solitary or grieving figures drawn with restraint (Van Gogh's Sorrow, Munch), or abstraction (Malevich, Mondrian, Klee, Kandinsky, Delaunay).
  - `publish.py` refuses graphic works and battle scenes next to reports of deaths.
- **Range:** the library covers the Renaissance through early modern art. That includes engravings, woodcuts, Japanese prints, Cubism (Gris, Delaunay, Popova, Gleizes), abstraction (Malevich, Mondrian, Kandinsky, Klee, Lissitzky), and Klimt, Munch and Redon. It all has to read as high art, and the site shows everything in black and white. Mix the eras across an edition so it doesn't feel repetitive.
- **No repeats, ever close together.** Every image in an edition must be different: the plate, each story and the Reflection. `data/art-used.json` tracks every use, and `publish.py` refuses a repeat that's too soon:
  - **Before launch** (`"launched": null`): nothing from the last 150 uses, about a week.
  - **After launch** (`"launched": "YYYY-MM-DD"`, set by the owner's go-ahead only): a picture may run again only once every 2 to 3 months. Under 60 days is refused; `find_art.py` lists anything 60 to 90 days old last, so prefer the rest. Pictures used before launch count as unused.
  - `python3 tools/art_count.py` shows how many pictures are used and left.
- **Plate:** the edition's "plate", its big top image, must be its **own** artwork. Never reuse the lead story's art. Choose a work that sums up the whole edition's mood.
- **Favor portraits of people.** About two of every three images in an edition (plate, stories and Reflection together) should be portraits or works whose subject is a person. Search with `--people` first, e.g. `python3 tools/find_art.py leader power --people`, and only fall back to landscapes, cities or abstraction when no human subject fits the story. War and disaster stories still need dignified art: a solemn portrait, never suffering bodies.
- **Use the library only.** Never invent an art id or image URL.
- **Optional:** if you're sure of a fitting public-domain work that's missing, you may add it to `art-library.json`. Only do this with a Wikimedia Commons file you've confirmed through the Commons API. It must be in the public domain, with a direct `upload.wikimedia.org` or `thumb.wikimedia.org` URL at 1280 px wide, and the same fields as the other entries.

## 4b. The daily Reflection (Evening edition only)

Every Evening edition carries one **Reflection**: a longer, calm essay that steps back from the headlines. It appears on the site's Reflections page.

- **Theme:** pick one human question raised by the day's news, such as power and restraint, grief, ambition and its costs, mercy, truth, work, or the fear of new technology.
- **Shape:** 650–950 words in 6–10 paragraphs, with one or two "## Subheading" lines.
  - Open with a concrete scene or fact from today's reporting.
  - Widen to history, philosophy and literature.
  - Describe the plate, the artwork, and what it shows about the theme.
  - Return to the present.
- **Thinkers and texts:** draw on public-domain ones, such as Marcus Aurelius, Seneca, Augustine, Montaigne, Pascal, Shakespeare, Ecclesiastes, Lincoln, Douglass and Emerson.
  - Name the work you're drawing from.
  - Paraphrase in your own words. Use at most one short quotation, under 15 words, from a work written before 1929.
- **Facts:** the same accuracy rules apply as for stories. Any fact from the news needs a source in `src`. Don't invent quotes or history.
- **Tone:** reflective, humane and nonpartisan. No preaching, no telling the reader what to believe, no self-help clichés.
- **Fields** (inside `"reflection"` in the edition file):
  - `k`: "Reflection · Theme"
  - `h`: title, under 70 characters
  - `d`: a one-sentence dek
  - `b`: the paragraphs
  - `q`: one closing question for the reader to sit with
  - `art`: a library id marked `"reflection": true`, not used anywhere else in the edition and not in the recent list. The Reflection gets its own distinct look: Cubism (Gris, Delaunay, Popova, Léger), abstraction (Malevich, Mondrian, Klee, Kandinsky), Japanese prints (Hokusai, Hiroshige, Hasui), Symbolist and modern works (Redon, Munch, Klimt, Van Gogh), or master drawings. It must read as high art. `publish.py` enforces the pool
  - `src`: 1–4 sources

## 5. Write the edition file

Write `/tmp/edition.json` as ONE object:

```json
{
  "edition": "Morning",
  "date": "2026-12-07",
  "plate": "goya-ravages",
  "otd": "Optional one or two sentences on an art or history anniversary for this date, morning only, only if verified.",
  "stories": [
    {
      "k": "War · Ukraine",
      "h": "Headline here",
      "d": "One-sentence dek.",
      "b": ["Paragraph one…", "Paragraph two…", "## A subheading", "Paragraph three…"],
      "w": "Why it matters…",
      "x": "What to watch…",
      "src": [{"n": "Reuters", "u": "https://www.reuters.com/…"}, {"n": "BBC News", "u": "https://www.bbc.com/news/…"}],
      "art": "callot-battle",
      "good": false
    }
  ]
}
```

For the Evening edition, add a `"reflection"` object next to `"stories"`:

```json
"reflection": {
  "k": "Reflection · Restraint",
  "h": "What the strong owe the weak",
  "d": "One-sentence dek.",
  "b": ["Paragraph…", "## A subheading", "Paragraph…"],
  "q": "One closing question for the reader.",
  "art": "velazquez-breda",
  "src": [{"n": "Reuters", "u": "https://www.reuters.com/…"}]
}
```

Order the stories by geopolitical importance, with the lead story first. `"good": true` marks a genuinely good-news story (step 2); leave it out or set it to false otherwise. Remember the required crypto story.

## 6. Publish

```bash
cd <repo>
python3 tools/publish.py /tmp/edition.json --dry-run   # fix every error it lists, then:
python3 tools/publish.py /tmp/edition.json
git add -A && git commit -m "Pax: <Edition> edition, <date>" && git push
```

- If a push is rejected because the remote moved, run `git pull --rebase`, then push again.
- If the rebase conflicts in `data/`, another run published at the same time:
  1. run `git rebase --abort` and then `git reset --hard origin/main`;
  2. run `python3 tools/publish.py /tmp/edition.json` again (fix any art it now refuses);
  3. commit and push.
- The site (pax.99thcondo.workers.dev) reads `data/feed.json` from GitHub, so the edition is live within about 5 minutes. Nothing else needs deploying.

## 6b. Record the audio

After the edition is pushed, run this. It records the top 2 stories (plus the Reflection in the evening) with a free AI voice and puts them on the `audio` branch. Allow 10 minutes per call.

```bash
python3 tools/voice.py   # run again until it prints DONE, at most 5 times
```

- Never raise the cap (`CAP` in the script), and don't add a paid voice service.
- Audio is optional. If it fails, leave the edition as published, don't debug it, and mention it in the report.

## 7. Report

End the run with a short summary:
- the edition published,
- its headlines,
- any story you dropped and why.

If you couldn't publish (no GitHub access, the publish script failed, or not enough confirmed news), say exactly what went wrong instead.
