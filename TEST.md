# Test: GATHERING

The GATHERING: a meeting room, presenters at the table and the audience in rows behind.

## Automated

From the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a submodule):

```sh
node tools/module-test.mjs PLACE.GATHERING.WBSps.ca
```

It runs what [test/module-test.json](test/module-test.json) lists:

- links: every link in this repo's Markdown and HTML resolves, files tracked by git, `#anchors` on their headings
- browser: the XTM built and opened headless, PLACEMENT → GATHERING pressed: at least 3 modules; M456, M456B, M477 shown; no part spilling out of a module, no script error
- api (when the Tap answers on :8467, GET only): `/api/gathering` answers 200 JSON with the listed keys

Exit 0: every part passed or was skipped. A failure says why under the summary table; the screenshot is in the scratch folder.

## By hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM.

1. Open PLACEMENT → GATHERING. The rack shows the place (M456, eight wide), the POSITION picked (M456B) and the MASTER (M477).
2. Click a column: the M456B shows its name and source; BACK / NEXT step through the sixteen positions.
3. Drag the column across the floor: its pan follows (watch the M477 VU and the meters as it moves).
4. Move a position back: more toward the surrounds and the room.
5. Drag its top (or turn the wheel over it): flat is OFF, taller is louder, up to +10 dB.
6. M477 FORMAT 2.0 / 4.0 / 5.1: the mix changes width; the VU and MASTER LEVEL follow.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks every Markdown link on each push, pull request and weekly
(two at a time; a 429 counts as fine). Outside links from here: add `--external` to the command above.
