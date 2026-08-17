import { BarChart, Card, Title } from '@tremor/react';
import type { DmarcTrendPoint } from '../../types/dmarc';

interface DmarcTrendChartProps {
  trend: DmarcTrendPoint[];
}

export function DmarcTrendChart({ trend }: DmarcTrendChartProps) {
  const data = trend.map((point) => ({
    date: point.date,
    Passed: point.passVolume,
    Failed: point.failVolume,
  }));

  return (
    <Card>
      <Title>30-Day Volume &amp; Pass Rate</Title>
      <BarChart
        className="mt-4 h-64"
        data={data}
        index="date"
        categories={['Passed', 'Failed']}
        colors={['emerald', 'red']}
        stack
        showAnimation
      />
    </Card>
  );
}
