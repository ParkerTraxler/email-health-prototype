import { AreaChart, Card, Title } from '@tremor/react';
import type { ScoreHistoryPoint } from '../../types/domain';

interface ScoreTrendChartProps {
  history: ScoreHistoryPoint[];
}

export function ScoreTrendChart({ history }: ScoreTrendChartProps) {
  const data = history.map((point) => ({ date: point.date, Score: point.score }));

  return (
    <Card>
      <Title>30-Day Score Trend</Title>
      <AreaChart
        className="mt-4 h-64"
        data={data}
        index="date"
        categories={['Score']}
        colors={['blue']}
        minValue={0}
        maxValue={100}
        showLegend={false}
        showAnimation
        curveType="monotone"
      />
    </Card>
  );
}
