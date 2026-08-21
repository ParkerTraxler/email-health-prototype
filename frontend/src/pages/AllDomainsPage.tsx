import { Link } from 'react-router-dom';
import { Badge, Button, Card, Flex, Metric, SparkAreaChart, Text, Title } from '@tremor/react';
import { useDomains } from '../hooks/useEmailHealthQueries';
import { QueryState } from '../components/common/QueryState';
import { ScoreBandBadge } from '../components/common/ScoreBandBadge';
import { CategoryStatusChips } from '../components/dashboard/CategoryStatusChips';
import { PlusIcon } from '../components/layout/NavIcons';
import { scoreBandMeta, scoreToBand } from '../types/common';
import type { Domain } from '../types/domain';
import { isPendingFirstCheck } from '../types/domain';

function issueCount(domain: Domain): number {
  return domain.categories.filter((c) => c.status === 'warn' || c.status === 'fail').length;
}

function DomainSummaryCard({ domain }: { domain: Domain }) {
  const band = scoreToBand(domain.score);
  const issues = issueCount(domain);
  const pending = isPendingFirstCheck(domain);
  const sparkData = domain.scoreHistory.map((point) => ({ date: point.date, Score: point.score }));

  return (
    <Link to={`/domains/${domain.id}`} className="block">
      <Card className="h-full transition-shadow hover:shadow-tremor-dropdown">
        <Flex justifyContent="between" alignItems="start">
          <div>
            <Text>{domain.name}</Text>
            <Metric>{pending ? '—' : domain.score}</Metric>
          </div>
          {pending ? <Badge color="gray">Pending first check</Badge> : <ScoreBandBadge band={band} />}
        </Flex>
        <Text className="mt-3 text-xs text-gray-400 dark:text-dark-tremor-content-subtle">
          {pending
            ? 'Not yet checked — first scan is queued'
            : issues === 0
              ? 'All categories passing'
              : `${issues} categor${issues === 1 ? 'y needs' : 'ies need'} attention`}
        </Text>
        {!pending && (
          <Text className="mt-1 text-xs text-gray-400 dark:text-dark-tremor-content-subtle">
            Last checked {new Date(domain.lastCheckedAt).toLocaleDateString()}
          </Text>
        )}
        <SparkAreaChart
          className="mt-4 h-12 w-full"
          data={sparkData}
          index="date"
          categories={['Score']}
          colors={[scoreBandMeta[band].color]}
          minValue={0}
          maxValue={100}
        />
        <div className="mt-4">
          <CategoryStatusChips categories={domain.categories} />
        </div>
      </Card>
    </Link>
  );
}

/** Domain-agnostic landing page for admins/technicians monitoring many domains at once. */
export function AllDomainsPage() {
  const { data: domains, isLoading, isError, error } = useDomains();

  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} loadingLabel="Loading domains…">
      {domains && (
        <div className="space-y-6">
          <Flex justifyContent="between" alignItems="start">
            <div>
              <Title>All Domains</Title>
              <Text className="mt-1">
                {domains.length} monitored domain{domains.length === 1 ? '' : 's'} — select one to see its full
                dashboard.
              </Text>
            </div>
            <Link to="/domains/new">
              <Button icon={PlusIcon}>Add Domain</Button>
            </Link>
          </Flex>
          {/* auto-fit + minmax (not a fixed breakpoint column count) so a
              handful of cards stretch to fill wide viewports instead of
              leaving a dead column of empty space when there are only a
              few domains. */}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
            {domains.map((domain) => (
              <DomainSummaryCard key={domain.id} domain={domain} />
            ))}
          </div>
        </div>
      )}
    </QueryState>
  );
}
