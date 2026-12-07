// A tiny seeded random source so the painted details (rain, dust, stars) are the
// same on every load for a given seed, while the game itself needs no randomness
// to be fair: the puzzle is fixed, only the weather shimmers.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed set of rain streaks and dust motes, generated once per seed. */
export function makeWeather(seed, count) {
  const rand = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < count; i += 1) {
    drops.push({
      x: rand() * 960,
      y: rand() * 600,
      length: 10 + rand() * 18,
      speed: 90 + rand() * 120,
      drift: -12 + rand() * 24,
    });
  }
  return drops;
}
