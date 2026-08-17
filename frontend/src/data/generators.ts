/** Small deterministic helpers so mock data is stable across reloads (no Math.random). */

/** Mulberry32 PRNG — deterministic, seeded pseudo-random generator in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isoDateNDaysAgo(n: number, from: Date = new Date()): string {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

export function isoDatetimeNDaysAgo(n: number, from: Date = new Date()): string {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

/**
 * Builds a `days`-length score history that trends from `startScore` to `endScore`
 * with small deterministic jitter, clamped to [0, 100].
 */
export function buildScoreHistory(
  seed: number,
  startScore: number,
  endScore: number,
  days = 30,
): { date: string; score: number }[] {
  const rand = seededRandom(seed);
  const points: { date: string; score: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const progress = (days - 1 - i) / (days - 1);
    const base = startScore + (endScore - startScore) * progress;
    const jitter = (rand() - 0.5) * 4;
    const score = Math.max(0, Math.min(100, Math.round(base + jitter)));
    points.push({ date: isoDateNDaysAgo(i), score });
  }
  // Ensure the most recent point always matches the domain's current score exactly.
  points[points.length - 1].score = endScore;
  return points;
}

export function buildDmarcTrend(
  seed: number,
  avgVolume: number,
  passRate: number,
  days = 30,
): { date: string; passVolume: number; failVolume: number }[] {
  const rand = seededRandom(seed);
  const points: { date: string; passVolume: number; failVolume: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const volume = Math.max(0, Math.round(avgVolume * (0.75 + rand() * 0.5)));
    const passVolume = Math.round(volume * passRate);
    const failVolume = volume - passVolume;
    points.push({ date: isoDateNDaysAgo(i), passVolume, failVolume });
  }
  return points;
}
