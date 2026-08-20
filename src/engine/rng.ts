/**
 * A deterministic, seedable pseudo-random number generator.
 *
 * Returns a function that yields a float in the half-open interval [0, 1).
 * The same seed always produces the same sequence, which keeps the game
 * reproducible in unit tests and lets players share "seeds".
 */
export type Rng = () => number;

/** mulberry32 — a small, fast, well-distributed 32-bit PRNG. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  return function next(): number {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Convenience helper: random integer in [0, max). */
export function randomInt(rng: Rng, max: number): number {
  return Math.floor(rng() * max);
}
