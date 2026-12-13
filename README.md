# Dawnwater — A Day's Fishing Ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Arjuna2510/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Arjuna2510/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

One lake, one pier, dawn to dusk. Earn 520 coins before the light goes and the
day ledger decides whether it was a day well fished.

## How to play

- **Hold SPACE / mouse** to charge the cast, release to throw. Power decides
  whether the bobber lands in the shallows, the mid water, or the deep channel.
- **Nibbles lie.** The bobber dips and ripples first — strike then and the fish
  bolts. Wait for the plunge and the **!**, then press to hook.
- **Hold to reel, keep line tension in the green.** Red snaps the line, slack
  lets the fish gain. When it shakes and warns of a surge, ease off — never
  reel through a surge.
- **A / D** moves between Reed Shallows, Old Pier End and the Deep Channel.
  Spots and hours matter: dawn loves amber trout and the ember koi, midday
  wakes sunperch and mirror carp, dusk brings dusk catfish and glass eels.
- **B** opens the tackle shop (rods reach deeper and hold more red, lures bend
  the odds, honey bait brings bites sooner), **L** the day ledger, **P** pause,
  **M** mute, **R** restart the day.

Nine original species, each with its own silhouette, pattern, hours, fight and
price per kilo — up to Old Mossback, older than the pier.

## Running it

Static files, no build step, no network: serve `game/` with any static server,
or `node serve.ts` and open http://localhost:8080.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to `out/` and writes `out/dossier.json`.

MIT licensed. All art is drawn in canvas code; all sound is synthesized with
WebAudio. No external assets or libraries.
