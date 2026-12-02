// Seeded randomness for Fuseword: the same seed always shuffles
// the same way, so screenshot states are reproducible.

// Mulberry32: a small, fast seeded pseudo-random generator.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle driven by a seeded generator.
export function shuffleWith(items, rng) {
  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const held = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = held;
  }
  return shuffled;
}

// Pick `count` distinct entries from a list, in seeded order.
export function pickSome(list, count, rng) {
  const order = shuffleWith(list.map((_, i) => i), rng);
  return order.slice(0, count).map((i) => list[i]);
}

// Read the shot and seed from the page URL, e.g. ?shot=play&seed=1.
// A missing or non-numeric seed falls back to 1.
export function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot") || "";
  const parsed = Number.parseInt(params.get("seed") || "1", 10);
  const seed = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  return { shot, seed };
}
