import { Card, Grid, Metric, Text } from '@tremor/react';
import type { DmarcAggregateSummary } from '../../types/dmarc';

interface DmarcSummaryCardsProps {
  summary: DmarcAggregateSummary;
}

export function DmarcSummaryCards({ summary }: DmarcSummaryCardsProps) {
  const passRatePct = Math.round(summary.passRate * 1000) / 10;

  return (
    <Grid numItemsSm={2} numItemsLg={4} className="gap-4">
      <Card>
        <Text>Total Volume (30d)</Text>
        <Metric>{summary.totalVolume.toLocaleString()}</Metric>
      </Card>
      <Card decoration="top" decorationColor={passRatePct >= 95 ? 'emerald' : passRatePct >= 80 ? 'amber' : 'red'}>
        <Text>Pass Rate</Text>
        <Metric>{passRatePct}%</Metric>
      </Card>
      <Card>
        <Text>Unique Sending Sources</Text>
        <Metric>{summary.uniqueSourceCount}</Metric>
      </Card>
      <Card decoration={summary.unrecognizedSourceCount > 0 ? 'top' : ''} decorationColor="red">
        <Text>Unrecognized Sources</Text>
        <Metric>{summary.unrecognizedSourceCount}</Metric>
      </Card>
    </Grid>
  );
}
