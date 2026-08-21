import { Card, DateRangePicker, Select, SelectItem, Switch, Text, Textarea, TextInput, Title } from '@tremor/react';
import clsx from 'clsx';
import type { CategoryStatus } from '../../types/domain';
import type { ReportAudience, ReportConfig, ReportingPeriodPreset, ReportSectionId } from '../../types/report';
import { StatusBadge } from '../common/StatusBadge';
import { InfoTooltip } from '../common/InfoTooltip';
import { FIXED_SECTION_LABELS } from './reportSections';

interface ReportConfigPanelProps {
  categories: CategoryStatus[];
  config: ReportConfig;
  onChange: (config: ReportConfig) => void;
}

const PERIOD_LABELS: Record<ReportingPeriodPreset, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  custom: 'Custom range',
};

function AudienceToggle({ value, onChange }: { value: ReportAudience; onChange: (v: ReportAudience) => void }) {
  return (
    <div className="inline-flex rounded-tremor-default border border-tremor-border p-0.5 dark:border-dark-tremor-border">
      {(['client', 'technical'] as ReportAudience[]).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={clsx(
            'rounded-tremor-small px-3 py-1.5 text-sm font-medium transition-colors',
            value === option
              ? 'bg-tremor-brand-faint text-tremor-brand-emphasis dark:bg-dark-tremor-brand-muted dark:text-dark-tremor-brand-emphasis'
              : 'text-gray-500 hover:text-gray-800 dark:text-dark-tremor-content dark:hover:text-dark-tremor-content-strong',
          )}
        >
          {option === 'client' ? 'Client-friendly' : 'Technical'}
        </button>
      ))}
    </div>
  );
}

export function ReportConfigPanel({ categories, config, onChange }: ReportConfigPanelProps) {
  function toggleSection(id: ReportSectionId, checked: boolean) {
    onChange({ ...config, sections: { ...config.sections, [id]: checked } });
  }

  function setPeriodPreset(preset: ReportingPeriodPreset) {
    if (preset === 'custom') {
      onChange({ ...config, period: { ...config.period, preset } });
      return;
    }
    const days = preset === '7d' ? 6 : preset === '30d' ? 29 : 89;
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    onChange({
      ...config,
      period: { preset, startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) },
    });
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Title>Report Content</Title>
          <Text className="mt-1">
            Shared by both delivery modes — what a client receives on a schedule is identical to what an
            on-demand export produces.
          </Text>
        </div>
        <AudienceToggle
          value={config.audience}
          onChange={(audience) => onChange({ ...config, audience })}
        />
      </div>

      <div className="mt-5 space-y-1">
        {categories.map((category) => (
          <label
            key={category.id}
            className="flex items-center justify-between gap-3 rounded-tremor-small px-2 py-2 hover:bg-gray-50 dark:hover:bg-dark-tremor-background-subtle"
          >
            <span className="inline-flex items-center text-sm font-medium text-gray-800 dark:text-dark-tremor-content-strong">
              {category.label}
              <InfoTooltip text={category.whatIsThis} />
              <span className="ml-2">
                <StatusBadge status={category.status} />
              </span>
            </span>
            <Switch
              checked={config.sections[category.id]}
              onChange={(checked) => toggleSection(category.id, checked)}
            />
          </label>
        ))}
        {(['score-trend', 'recommended-actions'] as ReportSectionId[]).map((id) => (
          <label
            key={id}
            className="flex items-center justify-between gap-3 rounded-tremor-small px-2 py-2 hover:bg-gray-50 dark:hover:bg-dark-tremor-background-subtle"
          >
            <span className="text-sm font-medium text-gray-800 dark:text-dark-tremor-content-strong">
              {FIXED_SECTION_LABELS[id]}
            </span>
            <Switch checked={config.sections[id]} onChange={(checked) => toggleSection(id, checked)} />
          </label>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <Text className="mb-1">Client name</Text>
          <TextInput
            value={config.branding.clientName}
            onValueChange={(clientName) => onChange({ ...config, branding: { ...config.branding, clientName } })}
          />
        </div>
        <div>
          <Text className="mb-1">Prepared by</Text>
          <TextInput
            value={config.branding.preparedBy}
            onValueChange={(preparedBy) => onChange({ ...config, branding: { ...config.branding, preparedBy } })}
          />
        </div>
        <div className="sm:col-span-2">
          <Text className="mb-1">Note (optional)</Text>
          <Textarea
            value={config.branding.note}
            onValueChange={(note) => onChange({ ...config, branding: { ...config.branding, note } })}
            placeholder="Anything you'd like to add for this delivery — context, a call to action, etc."
          />
        </div>
      </div>

      <div className="mt-6">
        <Text className="mb-1">Reporting period</Text>
        <div className="flex flex-wrap gap-3">
          <Select
            value={config.period.preset}
            onValueChange={(value) => setPeriodPreset(value as ReportingPeriodPreset)}
            className="w-48"
            enableClear={false}
          >
            {(Object.keys(PERIOD_LABELS) as ReportingPeriodPreset[]).map((preset) => (
              <SelectItem key={preset} value={preset}>
                {PERIOD_LABELS[preset]}
              </SelectItem>
            ))}
          </Select>
          {config.period.preset === 'custom' && (
            <DateRangePicker
              value={{
                from: config.period.startDate ? new Date(config.period.startDate) : undefined,
                to: config.period.endDate ? new Date(config.period.endDate) : undefined,
              }}
              onValueChange={(range) =>
                onChange({
                  ...config,
                  period: {
                    preset: 'custom',
                    startDate: range.from ? range.from.toISOString().slice(0, 10) : config.period.startDate,
                    endDate: range.to ? range.to.toISOString().slice(0, 10) : config.period.endDate,
                  },
                })
              }
              className="w-72"
              enableSelect={false}
            />
          )}
        </div>
      </div>
    </Card>
  );
}
