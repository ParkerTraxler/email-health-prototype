import { useParams } from 'react-router-dom';
import { useDmarcForensic } from '../hooks/useEmailHealthQueries';
import { QueryState } from '../components/common/QueryState';
import { DmarcForensicList } from '../components/dmarc/DmarcForensicList';

export function DmarcForensicPage() {
  const { domainId } = useParams();
  const { data, isLoading, isError, error } = useDmarcForensic(domainId);

  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} loadingLabel="Loading DMARC forensic reports…">
      {data && (
        <div className="space-y-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-dark-tremor-content-strong">
              DMARC Forensic Reports
            </h1>
            <p className="text-sm text-gray-500 dark:text-dark-tremor-content">
              Individual per-message failure samples. These are much rarer and more sensitive than aggregate reports
              — message details are redacted by default.
            </p>
          </div>
          <DmarcForensicList entries={data.entries} />
        </div>
      )}
    </QueryState>
  );
}
