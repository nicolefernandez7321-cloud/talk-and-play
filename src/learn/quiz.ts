/** Fisher-Yates shuffle (returns a new array). */
export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type Round<T> = { target: T; options: T[] };

/**
 * Picks one correct item and `optionCount - 1` different distractors, shuffled.
 * `avoidId` keeps the same item from coming up twice in a row when there is a choice.
 * Returns null when the pool is too small for a fair round.
 */
export function pickRound<T extends { id: string }>(
  pool: T[],
  optionCount: number,
  avoidId?: string,
  rng: () => number = Math.random,
): Round<T> | null {
  const count = Math.min(optionCount, pool.length);
  if (count < 2) return null;
  const candidates = pool.length > 1 && avoidId ? pool.filter((t) => t.id !== avoidId) : pool;
  const target = candidates[Math.floor(rng() * candidates.length)];
  const distractors = shuffle(pool.filter((t) => t.id !== target.id), rng).slice(0, count - 1);
  return { target, options: shuffle([target, ...distractors], rng) };
}

/** Picks `n` different items for a memory game. */
export function pickPairs<T>(pool: T[], n: number, rng: () => number = Math.random): T[] {
  return shuffle(pool, rng).slice(0, n);
}
