# Fortune and Glory adventure workshop

A free fan-made workshop for **Fortune and Glory: The Cliffhanger Game** (Flying Frog Productions). Design new cards and whole adventures in your browser, print them at home, and share them with other fans.

Live at [fang.skirmishgames.app](https://fang.skirmishgames.app).

## What it does

- **Card maker** for 22 card types: danger and cliffhanger (two-sided), artifact, adventure, event, villain event, city, enemy, villain, gear, ally, common item, personal mission, location, full hero sheets, enemy reference, Vile Organization cards (organization, tactics, outpost, charts and vehicle sheet), tokens and standees. Cards use the look of the official cards so they shuffle in with your own decks.
- **Your own pictures** on every card, with zoom and framing, plus custom back pictures per card or per deck.
- **Adventure builder**: story, setup steps, special rules, dice tables, victory and defeat, and the new cards it uses. Reads well on a phone and prints as a booklet.
- **Print-ready PDFs** at actual size, Letter or A4, with shared-edge crop marks and mirrored backs for double-sided printing.
- **Setup guide** for competitive, team, cooperative and solo games, with a tick-off step list and the cooperative victory chart.
- **Players guide**: a community guide (author unknown) as a navigable web page, with every hero and villain, the rules by section and a worked cooperative turn. It is a lightly corrected copy with a list of what changed and what was checked; the original 30-page PDF is kept unchanged to download.
- **Quick reference sheets** for fighting, the adventure phase, temples, the villain phase, the Vile organizations, team play, the Zeppelin and Major City epic events, readable online and printable as PDFs.
- **Design guide** with exact pass odds for tests (including the roll-again rule) and Glory suggestions.
- **Fan-made section** with adventures and cards from other fans, credited to their designers, and a **Submit** page that packs your work into one file to email in.

Everything you make is stored in your browser (IndexedDB). Use **Download backup** to keep a copy or move to another device. Nothing is uploaded unless you submit it.

## Running it locally

```
python3 -m http.server 8765
```

Then open http://localhost:8765. Canvas features do not work from `file://`.

## Publishing a fan submission

Submissions arrive by email as a `.fang.json` file. To publish one:

```
node tools/add-submission.js submission-title.fang.json [--playtested] [--summary "One line for the list"]
```

The script checks the file, strips anything unsafe, moves pictures into `community/<id>/`, and adds the entry to `community/index.json`. Commit and push to put it live. `--list` shows entries, `--remove <id>` takes one down.

## Testing

```
node tools/stamp.js
node test/smoke.js http://localhost:8765/
```

The smoke test needs Playwright.

## Credits

Fortune and Glory: The Cliffhanger Game was designed by Jason C. Hill and published by Flying Frog Productions. This is an unofficial fan project, not affiliated with or endorsed by Flying Frog Productions. Card frames, backs and symbols come from the official cards and fan templates and remain the property of Flying Frog Productions; they will be removed on request.

Icons from [game-icons.net](https://game-icons.net) (CC BY 3.0), see `assets/icons/CREDITS.md`. Fonts under the SIL Open Font License: Alfa Slab One, Bangers, Cinzel, Crimson Pro, Goudy Bookletter 1911, IM Fell English, Oswald, Rye, Sorts Mill Goudy, Source Sans 3. PDFs by jsPDF (MIT).

Made by [Ivan](https://boardgamegeek.com/profile/slyfoxbgg). Contact: skirmishgames.app@gmail.com
