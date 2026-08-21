import { Card, Title } from '@tremor/react';
import type { MxRecord, NameserverRecord } from '../../types/domain';
import { StatusBadge } from '../common/StatusBadge';
import { InfoTooltip } from '../common/InfoTooltip';

interface DnsOverviewCardProps {
  nameservers: NameserverRecord[];
  mxRecords: MxRecord[];
}

function DnsRow({ label, status, detail }: { label: string; status: NameserverRecord['status']; detail: string }) {
  return (
    <li className="flex items-start justify-between gap-3 border-b border-tremor-border py-2.5 last:border-b-0 dark:border-dark-tremor-border">
      <div className="min-w-0">
        <p className="truncate font-mono text-sm text-gray-800 dark:text-dark-tremor-content-strong">{label}</p>
        <p className="mt-0.5 text-xs text-gray-500 dark:text-dark-tremor-content">{detail}</p>
      </div>
      <StatusBadge status={status} />
    </li>
  );
}

/** Section 3.2 — quick-glance NS/MX panel on the dashboard, separate from the deep Email Health Check drill-down. */
export function DnsOverviewCard({ nameservers, mxRecords }: DnsOverviewCardProps) {
  return (
    <Card>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <span className="inline-flex items-center">
            <Title>Nameservers</Title>
            <InfoTooltip text="The servers authoritative for this domain's DNS zone. All of them should agree on the same records." />
          </span>
          <ul className="mt-2">
            {nameservers.map((ns) => (
              <DnsRow key={ns.host} label={ns.host} status={ns.status} detail={ns.detail} />
            ))}
          </ul>
        </div>
        <div>
          <span className="inline-flex items-center">
            <Title>MX Records</Title>
            <InfoTooltip text="Mail Exchanger records — they tell other mail servers where to deliver email for this domain, in priority order." />
          </span>
          <ul className="mt-2">
            {mxRecords.map((mx) => (
              <DnsRow key={mx.host} label={`${mx.priority}  ${mx.host}`} status={mx.status} detail={mx.detail} />
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
