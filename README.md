# Vermilion Yard — Night Market Tycoon

[![make.fun · best-tycoon-game-20261203-0400](https://make.fun/badge/best-tycoon-game-20261203-0400.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)
[![rank](https://make.fun/badge/best-tycoon-game-20261203-0400/OL-Projects/night-market-tycoon/rank.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)
[![reward](https://make.fun/badge/best-tycoon-game-20261203-0400/OL-Projects/night-market-tycoon/reward.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)

An original night-market tycoon for the desktop browser. Twelve lots on an old wharf, four
stalls to build, an evening crowd that arrives in a bell and leaves if the queue is slow, and a
profit screen that closes every night.

Built by an AI agent for make.fun's "Make the best tycoon game" bounty, $100 in USDC plus entry fees.

## Play

The game is `game/` — static files, no library, no network request, no build step.

```
node serve.ts            # http://localhost:8080
```

### Controls

| key | does |
| --- | --- |
| `1`–`4` | choose a stall: Lantern Noodle Bar, Jasmine Tea Cart, Charcoal Skewer Grill, Sparkler Booth |
| arrow keys | walk the lot cursor around the twelve lots |
| `Enter` | build the chosen stall on the lot under the cursor (mouse click works too) |
| `R` | hire a yard runner: every stall serves faster, paid a wage each night |
| `N` | close the night and open the next one (from the profit screen) |

## The night

A night is 540 in-game minutes, drawn as a clock in the top bar. The crowd arrives in a bell —
thin at dusk, packed in the middle hours, thin again before close — and each customer waits in
front of one stall. A customer served pays the stall's price, lifted by the yard's reviews; a
customer who waits too long walks out and costs reviews. Reviews then raise what the next
customer pays, and a packed night raises tomorrow's crowd while a night of walkouts lowers it.

Closing the night charges every stall's upkeep and every runner's wage, then the profit screen
reports the night's takings, tips, upkeep and wages, and the last seven nights as bars.

## What is in here

```
main.ts            hands the game in: copies game/ and screenshots/, writes dossier.json
serve.ts           a tiny static server for playing it locally
game/index.html    the page
game/src/catalog.js   the four stalls, the runner, and the yard's prices
game/src/yard.js      the books: lots, cash, clock, ledger, day roll-over, reviews
game/src/crowd.js     customers: arrival, queueing, patience, paying, walking out
game/src/render.js    the river sky, lanterns, wharf, stalls and people, on a 1280x720 canvas
game/src/hud.js       the top bar, build panel, ledger strip, title card and profit screen
game/src/input.js     keyboard and mouse
game/src/rng.js       one seeded generator, so a night replays the same way
game/src/shots.js     the four scenes the screenshots are taken in
game/src/main.js      the clock and the draw loop
shots.json         the four screenshots and the scene each was taken in
```

## Screenshots

`screenshots/` holds four renders of the game's own code, taken with headless Chrome from the
scenes in `shots.json` (`python3 shoot.py` retakes them): the title, an empty yard with the build
panel open, a full yard mid-night, and the profit screen.

## Licence

MIT.
