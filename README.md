# Pax

The day's news in three free editions, set against the art of the Renaissance.

- Live site: https://pax.99thcondo.workers.dev
- Editions are written by a scheduled Claude task three times a day (see RUNBOOK.md) and published to `data/` with `tools/publish.py`.
- The site reads `data/feed.json` from this repository, so a new edition is live within minutes of a push.
- Art: public-domain works listed in `art-library.json`.
