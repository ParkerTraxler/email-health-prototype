import { Badge, Card, Flex, Metric, ProgressCircle, Text } from '@tremor/react';
import type { ScoreBand } from '../../types/common';
import { scoreBandMeta, scoreToBand } from '../../types/common';
import { ScoreBandBadge } from '../common/ScoreBandBadge';
import { CategoryStatusChips } from './CategoryStatusChips';
import type { CategoryStatus } from '../../types/domain';
import { isPendingFirstCheck } from '../../types/domain';

interface ScoreOverviewCardProps {
  score: number;
  lastCheckedAt: string;
  categories: CategoryStatus[];
}

// Written as literal strings (not template-interpolated) so Tailwind's static
// scanner can find them — see tailwind-gotchas note on dynamic color classes.
const bandGradient: Record<ScoreBand, string> = {
  healthy:
    'from-emerald-50 via-white to-white dark:from-emerald-950 dark:via-dark-tremor-background dark:to-dark-tremor-background',
  'needs-attention':
    'from-amber-50 via-white to-white dark:from-amber-950 dark:via-dark-tremor-background dark:to-dark-tremor-background',
  critical:
    'from-red-50 via-white to-white dark:from-red-950 dark:via-dark-tremor-background dark:to-dark-tremor-background',
};

export function ScoreOverviewCard({ score, lastCheckedAt, categories }: ScoreOverviewCardProps) {
  const band = scoreToBand(score);
  const color = scoreBandMeta[band].color;
  const pending = isPendingFirstCheck({ categories });

  return (
    <Card
      decoration="left"
      decorationColor={pending ? 'gray' : color}
      className={pending ? undefined : `bg-gradient-to-br ${bandGradient[band]}`}
    >
      <Flex justifyContent="between" alignItems="start">
        <div>
          <Text>Overall Domain Health Score</Text>
          <Metric>{pending ? '— / 100' : `${score} / 100`}</Metric>
          <div className="mt-2">
            {pending ? <Badge color="gray">Pending first check</Badge> : <ScoreBandBadge band={band} />}
          </div>
          <Text className="mt-3 text-xs text-gray-400 dark:text-dark-tremor-content-subtle">
            {pending ? 'Not yet checked — first scan is queued' : `Last checked ${new Date(lastCheckedAt).toLocaleString()}`}
          </Text>
        </div>
        <ProgressCircle value={score} size="lg" color={pending ? 'gray' : color}>
          <span className="text-sm font-semibold text-gray-700 dark:text-dark-tremor-content-strong">
            {pending ? '—' : score}
          </span>
        </ProgressCircle>
      </Flex>
      <div className="mt-5">
        <CategoryStatusChips categories={categories} />
      </div>
    </Card>
  );
}
