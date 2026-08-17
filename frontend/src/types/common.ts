/** Status levels used consistently across category rows, health checks, and badges. */
export type StatusLevel = 'pass' | 'warn' | 'fail' | 'unknown';

/** Score bands from design doc Section 4.1 — drives dashboard color coding. */
export type ScoreBand = 'healthy' | 'needs-attention' | 'critical';

export function scoreToBand(score: number): ScoreBand {
  if (score >= 90) return 'healthy';
  if (score >= 70) return 'needs-attention';
  return 'critical';
}

export const scoreBandMeta: Record<
  ScoreBand,
  { label: string; color: 'emerald' | 'amber' | 'red' }
> = {
  healthy: { label: 'Healthy', color: 'emerald' },
  'needs-attention': { label: 'Needs Attention', color: 'amber' },
  critical: { label: 'Critical', color: 'red' },
};

export const statusLevelMeta: Record<
  StatusLevel,
  { label: string; color: 'emerald' | 'amber' | 'red' | 'gray' }
> = {
  pass: { label: 'Pass', color: 'emerald' },
  warn: { label: 'Warning', color: 'amber' },
  fail: { label: 'Fail', color: 'red' },
  unknown: { label: 'Unknown', color: 'gray' },
};
