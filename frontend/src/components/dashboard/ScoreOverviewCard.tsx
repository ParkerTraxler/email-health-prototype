import { Card, Flex, Metric, ProgressCircle, Text } from '@tremor/react';
import { scoreBandMeta, scoreToBand } from '../../types/common';
import { ScoreBandBadge } from '../common/ScoreBandBadge';

interface ScoreOverviewCardProps {
  score: number;
  lastCheckedAt: string;
}

export function ScoreOverviewCard({ score, lastCheckedAt }: ScoreOverviewCardProps) {
  const band = scoreToBand(score);
  const color = scoreBandMeta[band].color;

  return (
    <Card>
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
