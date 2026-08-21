import { useParams } from 'react-router-dom';
import { useEmailHealthCheck } from '../hooks/useEmailHealthQueries';
import { QueryState } from '../components/common/QueryState';
import { HealthCheckGroupCard } from '../components/healthCheck/HealthCheckGroupCard';

export function HealthCheckPage() {
  const { domainId } = useParams();
  const { data, isLoading, isError, error } = useEmailHealthCheck(domainId);

  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} loadingLabel="Loading email health check…">
      {data && (
        <div className="space-y-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-dark-tremor-content-strong">
              Email Health Check
            </h1>
            <p className="text-sm text-gray-500 dark:text-dark-tremor-content">
              A broader audit of web server and DNS server configuration, inspired by MXToolbox's Email Health
              check. Expand any row for the raw technical result.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {data.groups.map((group) => (
              <HealthCheckGroupCard key={group.id} group={group} />
            ))}
          </div>
        </div>
      )}
    </QueryState>
  );
}
