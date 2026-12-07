[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/xutaoome/makefun-point-and-click-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/xutaoome/makefun-point-and-click-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Midnight Ramen — 午夜面馆

A complete original point-and-click game for the make.fun bounty
`best-point-and-click-game-20261206-2000`. One painted scene, one small puzzle,
one bowl of noodles before the last train.

## The game

It is 2am in a tiny ramen shop. The chef, Lao Chen, is behind the counter; a pot
steams on the stove, an old radio crackles on the shelf, and a ginger cat dozes
on the counter. Serve the midnight bowl before the 2:15 train leaves.

- **Three hotspots:** the steaming pot, the old radio, the sleeping cat.
- **Inventory:** chopsticks and a train ticket. Pick up the chopsticks, then lift
the noodles from the pot. Switch the radio on and the cat wakes up.
- **Goal:** once the pot, the radio and the cat are all awake, click the chef to
serve the bowl and end the night.

Play it: `node serve.ts`, then open http://localhost:8080 in desktop Chrome.
Click with the mouse (touch works too); Enter or Space starts and restarts.

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output`
and writes `dossier.json` (Node 22, standard library only).
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `game/` — the playable game as static files: `index.html`, `src/*.js`, and
`assets/scene-sleep.jpg` / `assets/scene-awake.jpg`, the painted scene in two
states. No network requests; sounds are synthesized with WebAudio at run time.
- `screenshots/` — four real renders of the game's own code, staged with
`?shot=cover|pot|radio|end` (see `shots.json`).
- `serve.ts` — a tiny static server for play-testing.

## Art and sound

The scene is original art painted for this entry (two states: the cat asleep and
awake). The music and effects are synthesized in the browser; no audio files,
no copied assets, no commercial names.

## License

MIT — see `LICENSE`.
