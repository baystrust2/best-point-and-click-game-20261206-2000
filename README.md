# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/baystrust2/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/baystrust2/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Last Light of Gullrock — a complete point-and-click adventure. Wren, apprentice keeper of Gullrock Lighthouse, must relight the great lamp before dusk, or the ship Starling will wreck on the rocks. Four painted scenes (lamp room, keeper's cottage, cliff garden, cellar), six inventory puzzles with combined items, dialogue with choices, an objectives tracker, and a win screen with the sweeping beam. Click hotspots to explore, click an inventory item then a hotspot to use it.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests: the game is static files under `game/` (plain canvas + ES modules, all art drawn in code) and runs entirely offline.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game, staged by `game/src/shots.js` through the `?shot=` scenes, each played forward through the real rules: the cliff garden with Old Tomas (cover), the cottage with the keeper's note, the cellar with oil, wick and pipe gathered, and the lit lamp with the beam turning.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zjeq8z4z&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
