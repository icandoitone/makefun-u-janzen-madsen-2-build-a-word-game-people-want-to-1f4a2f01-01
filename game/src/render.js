// Fuseword rendering: draws the start, play, round-end and game-end
// screens into #screen, and wires mouse and keyboard input.
import {
  FORGES_PER_ROUND,
  ROUNDS_PER_GAME,
  forgeAnswer,
  nextRound,
  placeLetter,
  returnLetter,
  slotLetter,
  startRound,
  starCount,
} from "./game.js";

const screen = document.getElementById("screen");
const scoreLine = document.getElementById("score-line");
const roundLine = document.getElementById("round-line");

function escapeHtml(text) {
  return text.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
}

export function render(game) {
  scoreLine.textContent = `Score ${game.score}`;
  roundLine.textContent = game.phase === "gameEnd"
    ? `Game over`
    : `Round ${Math.min(game.roundIndex + 1, ROUNDS_PER_GAME)} of ${ROUNDS_PER_GAME}`;
  if (game.phase === "start") renderStart(game);
  else if (game.phase === "play" || game.phase === "roundEnd") renderPlay(game);
  else renderEnd(game);
}

function renderStart(game) {
  screen.innerHTML = `
    <h2>How to play</h2>
    <p><b>The twist:</b> every answer is a <b>compound word</b> — two everyday
    words fused into one. Your job is to find the seam: split the letters
    into two real words that join into a single word.</p>
    <ol class="rules">
      <li>Read the clue. It describes the whole compound word.</li>
      <li>Click letter tiles (or type on your keyboard) to spell the word in the answer row.</li>
      <li>Two tiles in the rack are <b>decoys</b> — letters that belong to no word. Leave them out!</li>
      <li>Press <b>FORGE</b> (or <span class="kbd">Enter</span>) to test your word. You get ${FORGES_PER_ROUND} forges per round.</li>
      <li>Feedback: <i class="sw-good"></i> right letter, right place ·
      <i class="sw-near"></i> right letter, wrong place ·
      <i class="sw-bad"></i> not in the word.</li>
      <li>Forge the word and the seam is revealed: e.g. <b>SUN + FLOWER = SUNFLOWER</b>.</li>
      <li>${ROUNDS_PER_GAME} rounds. Score for every forge: the fewer forges you spend, the more points you earn.</li>
    </ol>
    <p><b>Controls:</b> mouse — click tiles and buttons. Keyboard — type letters,
    <span class="kbd">Backspace</span> to take a letter back, <span class="kbd">Enter</span> to forge.</p>
    <p><button id="start-btn">Start forging</button></p>`;
  document.getElementById("start-btn").addEventListener("click", () => {
    startRound(game);
    render(game);
  });
}

function renderPlay(game) {
  const round = game.round;
  const entry = round.entry;
  const feedback = game.lastFeedback;
  const slots = round.answer.map((tileId, i) => {
    const letter = slotLetter(game, i);
    const mark = feedback ? feedback[i] : "";
    const cls = letter ? `slot filled ${mark}` : "slot";
    return `<div class="${cls}" data-slot="${i}">${escapeHtml(letter)}</div>`;
  }).join("");
  const tiles = round.rack.map((tile) => (
    `<div class="tile${tile.used ? " used" : ""}" data-tile="${tile.id}">${escapeHtml(tile.letter)}</div>`
  )).join("");
  const seamLine = round.solved
    ? `<p class="seam">The seam: <b>${entry.first} + ${entry.second} = ${entry.word}</b></p>`
    : (round.revealed
      ? `<p class="seam">The answer was <b>${entry.first} + ${entry.second} = ${entry.word}</b></p>`
      : "");
  const action = game.phase === "roundEnd"
    ? `<button id="next-btn">${game.roundIndex + 1 >= ROUNDS_PER_GAME ? "See my score" : "Next round"}</button>`
    : `<button id="forge-btn">FORGE</button>
       <button id="clear-btn" class="ghost">Clear</button>`;
  screen.innerHTML = `
    <h2>Round ${game.roundIndex + 1} — find the seam!</h2>
    <p class="clue">Clue: “${escapeHtml(entry.clue)}”</p>
    <p>The answer has <b>${entry.word.length} letters</b> and is two words fused into one.
    <span class="attempts">Forges left: ${round.forgesLeft}</span></p>
    <div class="answer-row">${slots}</div>
    <div class="rack">${tiles}</div>
    <div class="actions">${action}</div>
    <p class="message ${game.messageKind}">${escapeHtml(game.message)}</p>
    ${seamLine}
    <p class="legend">Feedback:
      <i class="sw-good"></i> right letter, right place
      <i class="sw-near"></i> right letter, wrong place
      <i class="sw-bad"></i> not in the word · Click a filled slot to take its letter back.</p>`;
  screen.querySelectorAll("[data-tile]").forEach((el) => {
    el.addEventListener("click", () => {
      if (placeLetter(game, Number(el.dataset.tile))) render(game);
    });
  });
  screen.querySelectorAll("[data-slot]").forEach((el) => {
    el.addEventListener("click", () => {
      if (returnLetter(game, Number(el.dataset.slot))) render(game);
    });
  });
  const forgeBtn = document.getElementById("forge-btn");
  if (forgeBtn) forgeBtn.addEventListener("click", () => { forgeAnswer(game); render(game); });
  const clearBtn = document.getElementById("clear-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      round.answer.forEach((_, i) => returnLetter(game, i));
      render(game);
    });
  }
  const nextBtn = document.getElementById("next-btn");
  if (nextBtn) nextBtn.addEventListener("click", () => { nextRound(game); render(game); });
}

function renderEnd(game) {
  const stars = "★".repeat(starCount(game)) + "☆".repeat(3 - starCount(game));
  screen.innerHTML = `
    <h2>The forge cools down</h2>
    <p>You forged <b>${game.roundsWon} of ${ROUNDS_PER_GAME}</b> compound words.</p>
    <p class="big-score">${game.score} points</p>
    <p class="stars">${stars}</p>
    <p>Every answer was two words fused into one — SUN + FLOWER, MOON + LIGHT,
    FIRE + FLY. The seam is the whole game.</p>
    <p><button id="again-btn">Forge again</button></p>`;
  document.getElementById("again-btn").addEventListener("click", () => {
    window.location.search = "";
  });
}

export function wireKeyboard(game) {
  document.addEventListener("keydown", (event) => {
    if (game.phase !== "play" || !game.round || game.round.solved) return;
    if (event.key === "Enter") {
      forgeAnswer(game);
      render(game);
    } else if (event.key === "Backspace") {
      const round = game.round;
      const last = round.answer.map((t, i) => (t === null ? -1 : i)).filter((i) => i >= 0).pop();
      if (last !== undefined) {
        returnLetter(game, last);
        render(game);
      }
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      const letter = event.key.toUpperCase();
      const tile = game.round.rack.find((t) => t.letter === letter && !t.used);
      if (tile && placeLetter(game, tile.id)) render(game);
    }
  });
}
