/**
 * A small seeded random generator (a linear congruential one). Stars, rain
 * and cedars come out the same on every render, so server and browser agree.
 */
export function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}
