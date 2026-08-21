import { useState } from 'react';
import {
  Badge,
  Button,
  Callout,
  Card,
  Divider,
  Select,
  SelectItem,
  Switch,
  Text,
  Title,
} from '@tremor/react';
import { useDeliveryHistory, useSaveReportSchedule } from '../../hooks/useReportQueries';
import type { DeliveryMethod, ReportSchedule, ScheduleFrequency } from '../../types/report';
import { computeNextSend, WEEKDAY_OPTIONS } from '../../lib/scheduling';
import { RecipientListEditor } from './RecipientListEditor';
import { DeliveryHistoryTable } from './DeliveryHistoryTable';

interface ScheduledDeliveryPanelProps {
  domainId: string;
  schedule: ReportSchedule;
}

const TIMEZONE_OPTIONS = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Australia/Sydney',
];

const FREQUENCY_LABELS: Record<ScheduleFrequency, string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
};

const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  pdf: 'PDF attachment',
  link: 'Secure link',
};

export function ScheduledDeliveryPanel({ domainId, schedule }: ScheduledDeliveryPanelProps) {
  const [draft, setDraft] = useState<ReportSchedule>(schedule);
  const saveMutation = useSaveReportSchedule(domainId);
  const { data: history, isLoading: historyLoading } = useDeliveryHistory(domainId);

  const nextSend = draft.isActive ? computeNextSend(draft) : null;

  function update<K extends keyof ReportSchedule>(key: K, value: ReportSchedule[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Title>Scheduled Delivery</Title>
            <Text className="mt-1">
              Sends the same report configured above, automatically, to the recipients below.
            </Text>
          </div>
          <label className="flex items-center gap-2">
            <Text>{draft.isActive ? 'Active' : 'Paused'}</Text>
            <Switch checked={draft.isActive} onChange={(checked) => update('isActive', checked)} />
          </label>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Text className="mb-1">Frequency</Text>
            <Select
              value={draft.frequency}
              onValueChange={(value) => update('frequency', value as ScheduleFrequency)}
              enableClear={false}
            >
              {(Object.keys(FREQUENCY_LABELS) as ScheduleFrequency[]).map((freq) => (
                <SelectItem key={freq} value={freq}>
                  {FREQUENCY_LABELS[freq]}
                </SelectItem>
              ))}
            </Select>
          </div>

          {draft.frequency === 'weekly' && (
            <div>
              <Text className="mb-1">Day of week</Text>
              <Select
                value={String(draft.dayOfWeek)}
                onValueChange={(value) => update('dayOfWeek', Number(value))}
                enableClear={false}
              >
                {WEEKDAY_OPTIONS.map((day) => (
                  <SelectItem key={day.value} value={String(day.value)}>
                    {day.label}
                  </SelectItem>
                ))}
              </Select>
            </div>
          )}

          {(draft.frequency === 'monthly' || draft.frequency === 'quarterly') && (
            <div>
              <Text className="mb-1">Day of month</Text>
              <Select
                value={String(draft.dayOfMonth)}
                onValueChange={(value) => update('dayOfMonth', Number(value))}
                enableClear={false}
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                  <SelectItem key={day} value={String(day)}>
                    {day}
                  </SelectItem>
                ))}
              </Select>
            </div>
          )}

          <div>
            <Text className="mb-1">Time</Text>
            <input
              type="time"
              value={draft.timeOfDay}
              onChange={(e) => update('timeOfDay', e.target.value)}
              className="w-full rounded-tremor-default border border-tremor-border bg-tremor-background px-3 py-2 text-tremor-default text-gray-800 shadow-tremor-input focus:outline-none focus:ring-2 focus:ring-violet-300 dark:border-dark-tremor-border dark:bg-dark-tremor-background dark:text-dark-tremor-content-strong"
            />
          </div>

          <div>
            <Text className="mb-1">Timezone</Text>
            <Select value={draft.timezone} onValueChange={(value) => update('timezone', value)} enableClear={false}>
              {TIMEZONE_OPTIONS.map((tz) => (
                <SelectItem key={tz} value={tz}>
                  {tz}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div>
            <Text className="mb-1">Delivery method</Text>
            <Select
              value={draft.deliveryMethod}
              onValueChange={(value) => update('deliveryMethod', value as DeliveryMethod)}
              enableClear={false}
            >
              {(Object.keys(DELIVERY_METHOD_LABELS) as DeliveryMethod[]).map((method) => (
                <SelectItem key={method} value={method}>
                  {DELIVERY_METHOD_LABELS[method]}
                </SelectItem>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-5">
          <Text className="mb-1">Recipients</Text>
          <RecipientListEditor recipients={draft.recipients} onChange={(recipients) => update('recipients', recipients)} />
        </div>

        <Divider />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Text>Next send</Text>
            <p className="text-sm font-medium text-gray-800 dark:text-dark-tremor-content-strong">
              {draft.isActive ? (
                <>
                  {nextSend?.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-gray-400 dark:text-dark-tremor-content-subtle">
                    ({draft.timezone}, browser-local estimate)
                  </span>
                </>
              ) : (
                <Badge color="gray">Paused — no sends until reactivated</Badge>
              )}
            </p>
          </div>
          <Button onClick={() => saveMutation.mutate(draft)} loading={saveMutation.isPending}>
            Save schedule
          </Button>
        </div>

        {saveMutation.isSuccess && (
          <Callout className="mt-4" title="Schedule saved" color="emerald">
            Recipients and delivery settings are up to date.
          </Callout>
        )}
        {saveMutation.isError && (
          <Callout className="mt-4" title="Couldn't save the schedule" color="red">
            {saveMutation.error instanceof Error ? saveMutation.error.message : 'Unexpected error.'}
          </Callout>
        )}
      </Card>

      <Card>
        <Title>Delivery History</Title>
        <Text className="mt-1">Past sends of this schedule.</Text>
        <div className="mt-4">
          {historyLoading ? (
            <Text>Loading…</Text>
          ) : (
            <DeliveryHistoryTable entries={history ?? []} />
          )}
        </div>
      </Card>
    </div>
  );
}
