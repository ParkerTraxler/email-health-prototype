import { Card, Flex, Metric, ProgressCircle, Text } from '@tremor/react';
import type { ScoreBand } from '../../types/common';
import { scoreBandMeta, scoreToBand } from '../../types/common';
import { ScoreBandBadge } from '../common/ScoreBandBadge';

interface ScoreOverviewCardProps {
  score: number;
  lastCheckedAt: string;
}

// Written as literal strings (not template-interpolated) so Tailwind's static
// scanner can find them — see tailwind-gotchas note on dynamic color classes.
const bandGradient: Record<ScoreBand, string> = {
  healthy: 'from-emerald-50 via-white to-white',
  'needs-attention': 'from-amber-50 via-white to-white',
  critical: 'from-red-50 via-white to-white',
};

export function ScoreOverviewCard({ score, lastCheckedAt }: ScoreOverviewCardProps) {
  const band = scoreToBand(score);
  const color = scoreBandMeta[band].color;

  return (
    <Card
      decoration="left"
      decorationColor={color}
      className={`bg-gradient-to-br ${bandGradient[band]}`}
    >
      <Flex justifyContent="between" alignItems="start">
        <div>
          <Text>Overall Domain Health Score</Text>
          <Metric>{score} / 100</Metric>
          <div className="mt-2">
            <ScoreBandBadge band={band} />
          </div>
          <Text className="mt-3 text-xs text-gray-400">
            Last checked {new Date(lastCheckedAt).toLocaleString()}
          </Text>
        </div>
        <ProgressCircle value={score} size="lg" color={color}>
          <span className="text-sm font-semibold text-gray-700">{score}</span>
        </ProgressCircle>
      </Flex>
    </Card>
  );
}
