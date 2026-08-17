import { Badge } from '@tremor/react';
import type { ScoreBand } from '../../types/common';
import { scoreBandMeta } from '../../types/common';

export function ScoreBandBadge({ band }: { band: ScoreBand }) {
  const meta = scoreBandMeta[band];
  return <Badge color={meta.color}>{meta.label}</Badge>;
}
