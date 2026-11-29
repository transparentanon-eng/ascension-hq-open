# Ascension HQ — open source modules

A local-first, single-player web dashboard that turns real-life tasks into a
game-style progress system: quests, levels, XP, a small world map, a character
screen, and a wardrobe/simulator. Everything runs in the browser; there is no
account, cloud database, or tracking.

This repository contains the reusable source modules only. The personalized
dashboard build, saved state, and private assets are intentionally not
included. Nothing here can read or transmit personal data.

## Contents

- `hq-ui.js`, `hq.css`, `hq-polish.css` — core dashboard UI and styles
- `limitless-*` — local quest ranking and UI
- `action-first-*`, `galaxy-*`, `simulator-*`, `development-engine-*` — optional views
- `build.py` — assembles the modules into a single HTML page from a local base template
- `hq_backend.py` — optional loopback-only state backend
- `test-*`, `*-check.py`, `ui-check.py` — browser and engine tests

## Design notes

- Earned XP is kept separate from evidence of real-world actions.
- Exploration and outfit preview are sandboxes; they never write to the save.
- Quests, levels and XP rules are deliberately simple and local.
- No external API calls, analytics, or credential storage.

## License

MIT.
