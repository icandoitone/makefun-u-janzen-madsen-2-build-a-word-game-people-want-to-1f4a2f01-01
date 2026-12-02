# makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/icandoitone/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/icandoitone/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Fuseword — The Compound Forge: a small, complete, original word game that runs in desktop Chrome from static files, with no install and no network.

## Run it

```sh
python3 -m http.server --directory game 8080
```

Then open http://localhost:8080/ in desktop Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

# Fuseword — The Compound Forge

A small, complete, original word game that runs in desktop Chrome from
static files, with no install and no network.

## The game

Every answer is a **compound word**: two everyday words fused into one.
The player reads a clue, then spells the word from a rack of letter
tiles — but two tiles in the rack are decoys that belong to no word.
Forge the word and the seam is revealed: **SUN + FLOWER = SUNFLOWER**.

## How to play

1. Read the clue — it describes the whole compound word.
2. Click letter tiles (or type on your keyboard) to spell the word in
   the answer row. Click a filled slot to take its letter back.
3. Press **FORGE** (or Enter) to test your word. You get 3 forges per round.
4. Feedback on every forge: green = right letter, right place; amber =
   right letter, wrong place; grey = not in the word.
5. Forge the word and the seam is revealed. 5 rounds per game; fewer
   forges spent means more points.

## Controls

- Mouse: click tiles, slots and buttons.
- Keyboard: type letters, Backspace to take a letter back, Enter to forge.

## The twist

The wordplay is the seam itself: the player is not just unscrambling
letters, they are splitting one word into the two real words hiding
inside it. Decoys and the 3-forge limit make each round a short puzzle
of deduction, not a guessing game. 50 compound words ship in the game,
so no two playthroughs are quite alike.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html`.

## Screenshots

Deterministic states for screenshots, driven by URL parameters:

- `?shot=start&seed=1` — how-to-play / start screen
- `?shot=play&seed=1` — a round in progress, after one forge
- `?shot=end&seed=1` — end of a game
