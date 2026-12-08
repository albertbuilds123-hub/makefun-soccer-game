# Pocket Cup

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/albertbuilds123-hub/makefun-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/albertbuilds123-hub/makefun-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

An original five-a-side arcade soccer game for the [make.fun "Make the best soccer game" bounty](https://make.fun/bounty/best-soccer-game-20261207-1600). It plays offline in a desktop browser from its own files — no network request, no build step.

Made with [make.fun](https://make.fun/r/t6bk768d).

## The game

**Pocket Cup — Emberwick Foxes vs Reedmarsh Herons.** Two minutes, one small pitch, one very loud crowd. You are the Foxes, in red; the Herons, in blue, are run by the same brain that runs your team-mates.

- **Move with intent**: WASD or arrows drive the ringed player. The game auto-switches control to the Fox nearest the ball, and Q switches on demand.
- **Passing shapes the move**: X or a mouse click passes to the team-mate best placed in that direction — open, upfield, and leading their run. Passes travel; a team that moves the ball beats a team that chases it.
- **Shooting rises**: Space shoots toward the goal (aim with the mouse), the ball lifting off the boot. Close in, it is a finish; from distance, a rising drive the keeper has to deal with.
- **Pressing and tackling**: without the ball, Space is a tackle. Time it and you win it back; mistime it and you are off balance.
- **Stamina matters**: Shift sprints, draining the ring around your player. Sprint everywhere and you will be walking when the break comes.
- **A real match**: a scoreboard and a clock up top, kick-offs after every goal, a goal banner with the scorer's name, a crowd that jumps and roars when the ball crosses the line, and full time with the winner — or a draw — and the match stats.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

| Key | Action |
| --- | --- |
| WASD / arrows | Move the ringed player |
| Shift | Sprint (drains stamina) |
| Space | Shoot (with the ball) / tackle (without it) |
| X or mouse click | Pass toward that team-mate |
| Q | Switch to the Fox nearest the ball |
| Enter / click | Kick off, play again after full time |
| R | Play again after full time |
| P | Pause |
| M | Sound on/off |

Screenshots are scripted scenes of the game's own code (`?shot=start|play|goal|end&seed=1`, see `shots.json`).

## Layout

```
main.ts            hand-in program: copies game/ + screenshots/ to /output,
                   writes /output/dossier.json with vendor/makefun-game.ts
serve.ts           tiny static server for local play (node serve.ts)
shots.json         the four screenshot scenes and their URLs
game/
  index.html       the page: one canvas, one module script
  src/
    config.js      tuning, pitch geometry, teams, match rules
    random.js      seeded generator (replayable matches and crowds)
    input.js       keyboard and mouse state
    audio.js       synthesised whistle, kicks and crowd (WebAudio, no files)
    world.js       the match: players, ball, possession, AI, goals, clock
    render.js      pitch, stands, crowd, teams, ball, scoreboard, banners
    shots.js       the scripted screenshot scenes
    main.js        game loop, screens, pause/mute, ?shot= handling
vendor/
  makefun-game.ts  the kit's dossier library, unchanged
screenshots/      1-start.jpg  2-play.jpg  3-goal.jpg  4-end.jpg
```

## Sound

Every sound is synthesised live with WebAudio — a referee's whistle, the thump of a boot, and a crowd bed that swells near the goals and erupts when one goes in. No audio files ship with the game.
