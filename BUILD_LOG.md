# Lullock — build log

**Bounty:** Lullock: the bedtime puzzle that dims you to sleep
**Link:** https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95
**Prize:** $2 USDC, winner-take-all · **Deadline:** Mon 2026-11-30 23:00 Beijing time (15:00 UTC)
**Status:** built and tested locally. **NOT submitted, NO account created, NO wallet touched, NO repo created.**

## What was built

A single-file, original, playable web app. One slow 9-piece jigsaw of a procedurally
drawn moonlit night scene (moon, stars, hills, pine trees, a little house with one warm
window, fireflies, a lake with a moon reflection). No score, no timer, no fail state.

- **Slow rotation:** every piece in the tray turns at a gentle pace (one full turn per
  120 seconds, each starting at a different angle). Picking a piece up eases it back to
  upright; a placed piece stops turning for good.
- **Drag to play:** pointer-based dragging (mouse + touch). Drop a piece near its slot
  (within ~55 px) and it glides home with a soft glow and a quiet two-note chime.
  Drop it anywhere else and it drifts gently back to the tray — nothing can be lost,
  nothing can fail.
- **Gradual dimming:** each placed piece darkens the whole scene a step (overlay
  0 → 0.55 by the last piece, 1.4 s easing) and the ambient sound fades with it
  (master gain 0.9 → ~0.18).
- **Ambient sound:** fully synthesized with WebAudio, no audio files — brown noise
  through a 320 Hz low-pass plus a soft low sine pad (110 / 164.8 / 220 Hz). Starts
  only after the Begin click (browser autoplay rule). A small sound on/off toggle sits
  bottom-right. All audio calls are guarded so a missing AudioContext never breaks
  the game.
- **Breathing close:** after the 9th piece, the scene dims to 0.82 and a breathing
  circle appears — "Breathe in" 4 s (circle grows) / "Breathe out" 6 s (circle
  shrinks), 3 cycles, then "Good night." with a quiet "once more" button that
  reshuffles and restarts.
- **Guide, not answer:** the board shows only a faint (13% opacity) ghost of the
  finished scene plus hairline grid marks, so placement stays a real (but easy) puzzle.

## Files

```
~/workspace/makefun-hq/lullock/
  lullock.html   — the whole app (HTML + CSS + JS inline, ~24 KB, zero external resources)
  BUILD_LOG.md   — this file
```

## How to open

Desktop Chrome, no install, no network:

```
open ~/workspace/makefun-hq/lullock/lullock.html
```

or drag the file into a Chrome window. Click **Begin**, drag pieces from the right-hand
tray onto the board.

## How it was tested

Environment had no working system browser (the bundled Chromium refuses to start here),
so a real Chrome 158 was fetched via Puppeteer (`/tmp/pwtest`, not part of the deliverable)
and driven headlessly. Test script: `/tmp/pwtest/test-lullock.js`.

1. **Rules re-read** from the public bounty page before building (no login). Confirmed:
   single-file-style web app, desktop Chrome, no install, no network, slow rotating
   puzzle, dims + quiets, breathing close, no score/timer/fail, judged pairwise on
   subject fit / calm / smooth dimming / breathing quality / craft & originality.
2. **Static checks:** JS extracted and passed `node --check`; grep of the HTML found
   zero external URLs and zero `<img>` tags (all art is canvas-drawn, all sound is
   WebAudio-synthesized).
3. **Self-test mode** (`lullock.html?selftest=1`, built into the page, invisible in
   normal use): auto-starts, locks all 9 pieces, verifies dimming hits 0.55, runs the
   breathing cue on fast timers, verifies 3 cycles and the "Good night." end state.
   Result: **SELFTEST PASS** (also re-run after the fix below).
4. **Real mouse-drag test** (Puppeteer, normal mode): clicked Begin, dragged piece 0
   to its slot with real mouse events — it locked, dim rose to 0.061 (1/9 of 0.55).
   Dragged piece 1 to a wrong spot — it drifted home, stayed unlocked, count stayed 1.
   Locked the rest, waited through the real 3 × (4 s + 6 s) breathing cycles —
   "Good night." appeared and the "once more" button reset the game cleanly
   (0 placed, 0 locked, dim 0).
5. **Console / network:** zero page errors, zero failed requests, zero external
   requests across all runs.
6. **Visual check:** screenshots reviewed by eye at start, after one lock, and at the
   breathing end state. One real defect was found and fixed (below).

## Defect found and fixed

**Board showed the full picture at 100% opacity** — the complete scene was set as the
board's own background, so the puzzle was trivially easy (just match the visible image)
and locked pieces were indistinguishable from the background. Fixed by removing the
board background and keeping only the faint 13% ghost guide. Re-tested after the fix:
all tests still pass, and the board now reads as a dark night with a whisper of a guide
while a locked piece stands out with its warm glow.

## Weakest point vs the five judging criteria (honest self-review)

**Craft & originality is the weakest link.** The dimming, the quieting, the breathing
cue and the calm pacing are all on-brief and verified working, but the game itself is a
plain 3×3 rectangular-slice jigsaw — mechanically the simplest possible puzzle, and the
scene, while pleasant, is a fairly standard "moon + hills + house" night image. A judge
comparing it against an entry with shaped/interlocking pieces, a more distinctive art
direction, or a more inventive rotation mechanic would likely rank this one lower on
craft. If there is time for one more iteration, shaped jigsaw edges (tabs/blanks) or a
more unusual scene would be the highest-value upgrade; the calm/dim/breathe spine does
not need changes.

## Restructure — competition game layout (2026-11-30, same day)

The single-file game was rewritten into the layout the bounty requires
(game/ + main.ts + screenshots/, per kit RULES.txt). The game was rewritten
fresh, file by file with one clear job each, keeping the same behavior and
look (same scene, timings, dim/audio curves, breathing close); no lines were
copied verbatim from lullock.html, which has been removed from this dir.

- game/index.html + game/src/{config,scene,audio,pieces,input,breathing,main}.js
  — classic scripts (also opens from file://), zero network references.
- main.ts — hand-in written for Lullock (copies game/ + screenshots/ to
  /output, writes /output/dossier.json via buildDossier, caps per gate.json).
- vendor/makefun-game.ts — copied unchanged from the kit starter (sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- LICENSE (MIT, SPDX line, Copyright (c) 2026 brookslegend88), README.md with
  the three make.fun badges, .makefun/owner.json.
- screenshots/ — 3 real Chrome renders (1280x720 JPEG): 1-start (bright,
  unsolved), 2-mid (5 locked, dimmed), 3-breathing ("Good night.").

Re-verified after the rewrite (Puppeteer + Chrome 157 via the sandbox
launcher, file:// — the sandboxed browser has no loopback): ?selftest=1
SELFTEST PASS; full real-mouse playthrough — wrong drop returns home
(placed stays 0), all 9 drags lock (dim 0.061 → 0.55 in ninths), breathing
3 × (4s + 6s) ends on "Good night.", once-more resets clean (0 placed,
dim 0); zero console errors, zero failed/external requests. Two
MAKEFUN_OUTPUT_DIR hand-in runs both exit 0; dossier.json byte-identical
(makefun/dossier/v1, 3 images, text 38,019 bytes).
