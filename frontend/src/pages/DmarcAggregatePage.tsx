import { useParams } from 'react-router-dom';
import { useDmarcAggregate } from '../hooks/useEmailHealthQueries';
import { QueryState } from '../components/common/QueryState';
import { DmarcSummaryCards } from '../components/dmarc/DmarcSummaryCards';
import { DmarcTrendChart } from '../components/dmarc/DmarcTrendChart';
import { DmarcSourceTable } from '../components/dmarc/DmarcSourceTable';

export function DmarcAggregatePage() {
  const { domainId } = useParams();
  const { data, isLoading, isError, error } = useDmarcAggregate(domainId);

  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} loadingLabel="Loading DMARC aggregate data…">
      {data && (
        <div className="space-y-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-dark-tremor-content-strong">
              DMARC Aggregate Reports
            </h1>
            <p className="text-sm text-gray-500 dark:text-dark-tremor-content">
              Periodic rollups of mail sent using your domain, covering{' '}
              {new Date(data.summary.rangeStart).toLocaleDateString()} –{' '}
              {new Date(data.summary.rangeEnd).toLocaleDateString()}.
            </p>
          </div>
          <DmarcSummaryCards summary={data.summary} />
          <DmarcTrendChart trend={data.trend} />
          <DmarcSourceTable sources={data.sources} />
        </div>
      )}
    </QueryState>
  );
}
