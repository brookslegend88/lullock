# Lullock

Lullock: the bedtime puzzle that dims you to sleep.

Entry for the make.fun bounty: https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95

## Play

Open `lullock.html` directly in desktop Chrome. No install, no network needed.

One session is a slowly rotating puzzle: drag 9 moonlit-night pieces back onto the board. As pieces lock, the scene dims and the ambient sound fades. It ends with a short breathing prompt (inhale 4s, exhale 6s, 3 rounds), then "Good night".

No score, no timer, no fail state, no fast actions.

## Self-test

Open `lullock.html?selftest=1` — it walks 9 locks, dims the scene, runs 3 breathing rounds and reaches "Good night" automatically.

## Files

- `lullock.html` — the whole game, single file, zero external URLs
- `BUILD_LOG.md` — build and test log
