import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@tremor/react';
import { useDomain } from '../hooks/useEmailHealthQueries';
import { useReportConfig, useReportSchedule, useSaveReportConfig } from '../hooks/useReportQueries';
import { QueryState } from '../components/common/QueryState';
import { ReportConfigPanel } from '../components/reports/ReportConfigPanel';
import { OnDemandPanel } from '../components/reports/OnDemandPanel';
import { ScheduledDeliveryPanel } from '../components/reports/ScheduledDeliveryPanel';
import type { Domain } from '../types/domain';
import type { ReportConfig, ReportSchedule } from '../types/report';

interface ReportsPageContentProps {
  domain: Domain;
  initialConfig: ReportConfig;
  schedule: ReportSchedule;
}

/** Keyed by domainId at the call site so it fully remounts (fresh local state) on domain switch. */
function ReportsPageContent({ domain, initialConfig, schedule }: ReportsPageContentProps) {
  const [config, setConfig] = useState<ReportConfig>(initialConfig);
  const saveConfigMutation = useSaveReportConfig(domain.id);

  function handleConfigChange(next: ReportConfig) {
    setConfig(next);
    saveConfigMutation.mutate(next);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-dark-tremor-content-strong">Reports</h1>
        <p className="text-sm text-gray-500 dark:text-dark-tremor-content">
          One report per domain, two ways to deliver it. Content configured below is shared by both modes, so a
          scheduled delivery always matches what an on-demand export would produce.
        </p>
      </div>

      <TabGroup>
        <TabList variant="solid">
          <Tab>One-time export</Tab>
          <Tab>Scheduled delivery</Tab>
        </TabList>

        <div className="mt-6 max-w-3xl space-y-6">
          <ReportConfigPanel categories={domain.categories} config={config} onChange={handleConfigChange} />
          <TabPanels>
            <TabPanel>
              <OnDemandPanel domainId={domain.id} />
            </TabPanel>
            <TabPanel>
              <ScheduledDeliveryPanel domainId={domain.id} schedule={schedule} />
            </TabPanel>
          </TabPanels>
        </div>
      </TabGroup>
    </div>
  );
}

export function ReportsPage() {
  const { domainId } = useParams();
  const domainQuery = useDomain(domainId);
  const configQuery = useReportConfig(domainId);
  const scheduleQuery = useReportSchedule(domainId);

  const isLoading = domainQuery.isLoading || configQuery.isLoading || scheduleQuery.isLoading;
  const isError = domainQuery.isError || configQuery.isError || scheduleQuery.isError;
  const error = domainQuery.error ?? configQuery.error ?? scheduleQuery.error;

  return (
    <QueryState isLoading={isLoading} isError={isError} error={error} loadingLabel="Loading report configuration…">
      {domainQuery.data && configQuery.data && scheduleQuery.data && (
        <ReportsPageContent
          key={domainId}
          domain={domainQuery.data}
          initialConfig={configQuery.data}
          schedule={scheduleQuery.data}
        />
      )}
    </QueryState>
  );
}
