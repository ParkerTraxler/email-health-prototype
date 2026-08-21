import { AreaChart, Divider, Flex, Metric, ProgressCircle, Text, Title } from '@tremor/react';
import type { CategoryStatus, ScoreHistoryPoint } from '../../types/domain';
import type { RecommendedAction, ReportConfig } from '../../types/report';
import { scoreBandMeta, scoreToBand } from '../../types/common';
import { ScoreBandBadge } from '../common/ScoreBandBadge';
import { StatusBadge } from '../common/StatusBadge';

interface ReportPreviewProps {
  domainName: string;
  score: number;
  scoreHistory: ScoreHistoryPoint[];
  categories: CategoryStatus[];
  recommendedActions: RecommendedAction[];
  config: ReportConfig;
}

const PERIOD_LABELS: Record<ReportConfig['period']['preset'], string> = {
  '7d': 'last 7 days',
  '30d': 'last 30 days',
  '90d': 'last 90 days',
  custom: 'custom range',
};

/**
 * Reuses the dashboard's visual language (score dial, traffic-light status,
 * trend chart) rather than a separate report design system — a client should
 * recognize this as the same product, just exported. Client-friendly mode
 * inlines the "what is this" copy instead of relying on hover, since a
 * delivered report has no hover state.
 */
export function ReportPreview({
  domainName,
  score,
  scoreHistory,
  categories,
  recommendedActions,
  config,
}: ReportPreviewProps) {
  const band = scoreToBand(score);
  const color = scoreBandMeta[band].color;
  const isClientAudience = config.audience === 'client';
  const trendData = scoreHistory.map((point) => ({ date: point.date, Score: point.score }));
  const periodLabel =
    config.period.preset === 'custom'
      ? `${config.period.startDate} – ${config.period.endDate}`
      : PERIOD_LABELS[config.period.preset];

  const visibleCategories = categories.filter((category) => config.sections[category.id]);

  return (
    <div className="space-y-4 rounded-tremor-default border border-dashed border-tremor-border bg-white p-5 dark:border-dark-tremor-border dark:bg-dark-tremor-background">
      <div>
        <Metric>{config.branding.clientName || domainName}</Metric>
        <Text className="mt-1">
          Email health report for {domainName} · {periodLabel}
        </Text>
        <Text className="mt-0.5 text-xs text-gray-400 dark:text-dark-tremor-content-subtle">
          Prepared by {config.branding.preparedBy || '—'}
        </Text>
        {config.branding.note && (
          <Text className="mt-2 rounded-tremor-small bg-gray-50 p-2 text-xs italic dark:bg-dark-tremor-background-subtle">
            {config.branding.note}
          </Text>
        )}
      </div>

      <Divider />

      <Flex justifyContent="between" alignItems="center">
        <div>
          <Text>Overall Domain Health Score</Text>
          <Metric>{score} / 100</Metric>
          <div className="mt-1">
            <ScoreBandBadge band={band} />
          </div>
        </div>
        <ProgressCircle value={score} size="md" color={color}>
          <span className="text-sm font-semibold text-gray-700 dark:text-dark-tremor-content-strong">{score}</span>
        </ProgressCircle>
      </Flex>

      {config.sections['score-trend'] && (
        <div>
          <Title className="text-tremor-default">Score Trend</Title>
          <AreaChart
            className="mt-2 h-40"
            data={trendData}
            index="date"
            categories={['Score']}
            colors={['blue']}
            minValue={0}
            maxValue={100}
            showLegend={false}
            showAnimation={false}
            curveType="monotone"
          />
        </div>
      )}

      <Divider />

      <div className="space-y-4">
        {visibleCategories.map((category) => (
          <div key={category.id}>
            <Flex justifyContent="between" alignItems="center">
              <Text className="font-medium text-gray-800 dark:text-dark-tremor-content-strong">
                {category.label}
              </Text>
              <StatusBadge status={category.status} />
            </Flex>
            <Text className="mt-1">{category.summary}</Text>
            {isClientAudience ? (
              <Text className="mt-1 text-xs italic text-gray-400 dark:text-dark-tremor-content-subtle">
                {category.whatIsThis}
              </Text>
            ) : (
              <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs text-gray-500 dark:text-dark-tremor-content">
                {category.technicalDetail.map((line, i) => (
                  <li key={i} className="font-mono">
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {config.sections['recommended-actions'] && (
        <>
          <Divider />
          <div>
            <Title className="text-tremor-default">Recommended Actions</Title>
            {recommendedActions.length === 0 ? (
              <Text className="mt-1">No outstanding recommended actions for this domain.</Text>
            ) : (
              <ul className="mt-2 space-y-2">
                {recommendedActions.map((item) => (
                  <li key={item.categoryId}>
                    <Text className="font-medium text-gray-800 dark:text-dark-tremor-content-strong">
                      {item.categoryLabel}
                    </Text>
                    <ul className="list-inside list-disc text-sm text-gray-600 dark:text-dark-tremor-content">
                      {item.actions.map((action, i) => (
                        <li key={i}>{action}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
