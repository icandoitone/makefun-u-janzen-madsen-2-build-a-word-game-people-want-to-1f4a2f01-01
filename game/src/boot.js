// Fuseword entry point: builds a game from the URL seed and renders
// deterministic screenshot states when ?shot=start|play|end is given.
import { forgeAnswer, newGame, placeLetter, startRound } from "./game.js";
import { render, wireKeyboard } from "./render.js";
import { readShotParams } from "./rng.js";

const { shot, seed } = readShotParams();
const game = newGame(seed);

// A play shot shows round 1 mid-forge: a full guess with its first
// and last letters swapped, one forge spent, so the feedback colours
// (two amber, the rest green) and the message are visible.
function applyPlayShot() {
  startRound(game);
  const round = game.round;
  const answer = round.entry.word;
  const swapped = answer.split("");
  const held = swapped[0];
  swapped[0] = swapped[swapped.length - 1];
  swapped[swapped.length - 1] = held;
  swapped.join("").split("").forEach((letter) => {
    const tile = round.rack.find((t) => t.letter === letter && !t.used);
    if (tile) placeLetter(game, tile.id);
  });
  forgeAnswer(game);
}

// An end shot shows the finished game: all five rounds forged.
function applyEndShot() {
  game.phase = "play";
  game.roundIndex = 4;
  startRound(game);
  game.roundsWon = 4;
  game.score = 712;
  game.phase = "gameEnd";
  game.round = null;
}

if (shot === "play") {
  applyPlayShot();
} else if (shot === "end") {
  applyEndShot();
} else {
  game.phase = "start";
}

wireKeyboard(game);
render(game);
