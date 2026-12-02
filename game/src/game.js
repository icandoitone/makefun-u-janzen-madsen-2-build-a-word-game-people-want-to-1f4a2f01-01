// Fuseword game state and rules: rounds, the letter rack, forging
// an answer, per-letter feedback, scoring and the seam reveal.
import { COMPOUNDS, DECOY_LETTERS } from "./words.js";
import { makeRng, pickSome, shuffleWith } from "./rng.js";

export const ROUNDS_PER_GAME = 5;
export const FORGES_PER_ROUND = 3;
export const DECOYS_PER_ROUND = 2;

export function newGame(seed) {
  const rng = makeRng(seed);
  const rounds = pickSome(COMPOUNDS, ROUNDS_PER_GAME, rng);
  return {
    seed,
    roundIndex: 0,
    rounds,
    score: 0,
    roundsWon: 0,
    phase: "start", // start | play | roundEnd | gameEnd
    round: null,
    message: "",
    messageKind: "",
    lastFeedback: null,
  };
}

// Build one round: shuffled rack of the answer's letters plus decoys.
export function startRound(game) {
  const entry = game.rounds[game.roundIndex];
  const rng = makeRng(game.seed * 1000 + game.roundIndex * 77 + 13);
  const answerLetters = entry.word.split("");
  const decoys = [];
  while (decoys.length < DECOYS_PER_ROUND) {
    const letter = DECOY_LETTERS[Math.floor(rng() * DECOY_LETTERS.length)];
    if (!answerLetters.includes(letter) && !decoys.includes(letter)) {
      decoys.push(letter);
    }
  }
  const rack = shuffleWith(
    answerLetters.concat(decoys).map((letter, i) => ({ id: i, letter, used: false })),
    rng,
  );
  game.round = {
    entry,
    rack,
    answer: Array(entry.word.length).fill(null), // slot -> tile id or null
    forgesLeft: FORGES_PER_ROUND,
    solved: false,
    revealed: false,
  };
  game.phase = "play";
  game.message = "";
  game.messageKind = "";
  game.lastFeedback = null;
  return game.round;
}

export function placeLetter(game, tileId) {
  const round = game.round;
  if (!round || game.phase !== "play" || round.solved) return false;
  const tile = round.rack.find((t) => t.id === tileId);
  if (!tile || tile.used) return false;
  const slot = round.answer.indexOf(null);
  if (slot === -1) return false;
  tile.used = true;
  round.answer[slot] = tile.id;
  return true;
}

export function returnLetter(game, slotIndex) {
  const round = game.round;
  if (!round || game.phase !== "play" || round.solved) return false;
  const tileId = round.answer[slotIndex];
  if (tileId === null || tileId === undefined) return false;
  const tile = round.rack.find((t) => t.id === tileId);
  if (tile) tile.used = false;
  round.answer[slotIndex] = null;
  return true;
}

// The letter sitting in one answer slot, or "" when it is empty.
export function slotLetter(game, slotIndex) {
  const round = game.round;
  const tileId = round.answer[slotIndex];
  if (tileId === null || tileId === undefined) return "";
  const tile = round.rack.find((t) => t.id === tileId);
  return tile ? tile.letter : "";
}

// Score one letter against the answer, Wordle-style, handling repeats.
export function gradeAnswer(answer, guess) {
  const feedback = Array(guess.length).fill("bad");
  const remaining = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) {
      feedback[i] = "good";
    } else {
      remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
    }
  }
  for (let i = 0; i < guess.length; i++) {
    if (feedback[i] === "good") continue;
    const letter = guess[i];
    if (remaining[letter] > 0) {
      feedback[i] = "near";
      remaining[letter] -= 1;
    }
  }
  return feedback;
}

export function forgeAnswer(game) {
  const round = game.round;
  if (!round || game.phase !== "play" || round.solved) return null;
  if (round.answer.includes(null)) {
    game.message = "Fill every slot first — click the letter tiles.";
    game.messageKind = "miss";
    return null;
  }
  const guess = round.answer.map((tileId) => {
    const tile = round.rack.find((t) => t.id === tileId);
    return tile ? tile.letter : "";
  }).join("");
  const answer = round.entry.word;
  const feedback = gradeAnswer(answer, guess);
  game.lastFeedback = feedback;
  if (guess === answer) {
    round.solved = true;
    game.roundsWon += 1;
    const points = 100 + round.forgesLeft * 25 + answer.length * 5;
    game.score += points;
    game.message = `Forged! +${points} points — the seam is ${round.entry.first} + ${round.entry.second}.`;
    game.messageKind = "win";
    game.phase = "roundEnd";
    return feedback;
  }
  round.forgesLeft -= 1;
  if (round.forgesLeft <= 0) {
    round.revealed = true;
    game.message = `Out of forges! The word was ${answer} — ${round.entry.first} + ${round.entry.second}.`;
    game.messageKind = "miss";
    game.phase = "roundEnd";
  } else {
    game.message = `Not quite — ${round.forgesLeft} forge${round.forgesLeft === 1 ? "" : "s"} left. Green is right, amber is misplaced.`;
    game.messageKind = "miss";
  }
  return feedback;
}

export function nextRound(game) {
  game.roundIndex += 1;
  if (game.roundIndex >= ROUNDS_PER_GAME) {
    game.phase = "gameEnd";
    game.round = null;
    return false;
  }
  startRound(game);
  return true;
}

export function starCount(game) {
  if (game.roundsWon >= 5) return 3;
  if (game.roundsWon >= 4) return 2;
  if (game.roundsWon >= 3) return 1;
  return 0;
}
