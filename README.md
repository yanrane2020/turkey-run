# Gobble Getaway

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/yanrane2020/turkey-run/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/yanrane2020/turkey-run/reward.svg)](https://make.fun/c/turkey-run-game-01)

*Dinner is at six. Don't be dinner.*

An original browser game for make.fun's turkey escape bounty. You are a turkey bolting from the
farmyard, through the big red barn and out of the farmhouse kitchen's back door before the farmer
gets you into the roasting pan. Everything (turkey, farmer, farm, barn, kitchen, sounds and music)
is drawn and synthesised by the game's own code: no image, sound or font files, no libraries, no
network requests.

![Kitchen chase](screenshots/1-kitchen-chase.jpg)

## Play

```sh
node serve.ts          # then open http://localhost:8080 in desktop Chrome
```

`game/index.html` runs from any static file server.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Jump (hold to glide, tap again in the air to flap) | Space / W / ↑ | Left button |
| Duck under beams, hide in cover | S / ↓ | Right button |
| Dash ahead of the farmer | Shift / D / → | Wheel, middle button or the DASH button |
| Pause / sound | P or Esc / M | On-screen buttons |
| Run again / title | Enter or R / T | End-screen buttons |

## The escape

- **1200 m, three stages**, each faster and meaner: the **Farmyard** (hay bales, fences, pumpkins),
  the **Big Red Barn** (low lantern beams to duck, crates, more knives), and the **Kitchen**
  (ovens whose burners flare up, hanging pot racks, knives thrown in pairs).
- **The farmer chases**: the HUD shows how many metres behind he is. Every hit costs a life and
  lets him close in; if he reaches you, or you run out of lives, you are **CAUGHT**.
- **He throws carving knives**: a DUCK! or JUMP! warning shows the height while he winds up.
  A knife that only just misses scores a *Close shave*.
- **Hide**: duck inside a corn shock, a hay pile or under the kitchen table and he loses sight of
  you (`?`), slows down and stops throwing, then shouts `!` when he spots you again.
- **Ovens**: a flickering burner warns before the flames flare. Jump a cold oven; jump and flap to
  clear a lit one, or dash to get past before it flares.
- **Corn** scores points; rare golden corn gives back a life. Reach the back door to **ESCAPE**,
  with a bonus for every life left. Your best score is kept in the browser.

## Repository

- `game/`: the game, plain ES modules, one job per file (`world.js` simulation, `farmer.js` chase
  AI, `spawner.js` level layout, `render.js`, `hud.js`, `screens.js`, `audio.js`, `art/*` drawings).
- `main.ts`: the hand-in program; copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with the kit's `vendor/makefun-game.ts` (unchanged).
- `screenshots/`: real renders, made by `tools/shoot.mjs` from the scenes in `shots.json`
  (`?shot=play|title|hide|caught|escaped` replays the game from a seed and freezes at that moment).
- `tools/playtest.mjs`: a Playwright play test (title, caught, restart, escape) with real keyboard
  and mouse input that fails on any console error or network request.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT, see [LICENSE](LICENSE).
