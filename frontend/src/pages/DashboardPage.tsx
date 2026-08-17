import { useParams } from 'react-router-dom';
import { Grid } from '@tremor/react';
import { useDomain } from '../hooks/useEmailHealthQueries';
import { QueryState } from '../components/common/QueryState';
import { ScoreOverviewCard } from '../components/dashboard/ScoreOverviewCard';
import { ScoreTrendChart } from '../components/dashboard/ScoreTrendChart';
import { CategoryStatusTable } from '../components/dashboard/CategoryStatusTable';

export function DashboardPage() {
  const { domainId } = useParams();
  const { data: domain, isLoading, isError, error } = useDomain(domainId);

  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} loadingLabel="Loading domain health…">
      {domain && (
        <div className="space-y-6">
          <Grid numItemsMd={2} className="gap-6">
            <ScoreOverviewCard score={domain.score} lastCheckedAt={domain.lastCheckedAt} />
            <ScoreTrendChart history={domain.scoreHistory} />
          </Grid>
          <CategoryStatusTable categories={domain.categories} />
        </div>
      )}
    </QueryState>
  );
}
