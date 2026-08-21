import type { CategoryId } from '../types/domain';
import type {
  DeliveryHistoryEntry,
  RecommendedAction,
  ReportConfig,
  ReportSchedule,
  ReportSectionId,
} from '../types/report';
import { isoDatetimeNDaysAgo } from './generators';

const ALL_SECTIONS: ReportSectionId[] = [
  'email-health-check',
  'blacklist',
  'dmarc',
  'spf',
  'dkim',
  'smtp-diagnostics',
  'mta-sts',
  'score-trend',
  'recommended-actions',
];

function allSectionsEnabled(): Record<ReportSectionId, boolean> {
  return Object.fromEntries(ALL_SECTIONS.map((id) => [id, true])) as Record<ReportSectionId, boolean>;
}

function defaultConfig(domainId: string, clientName: string): ReportConfig {
  return {
    domainId,
    sections: allSectionsEnabled(),
    audience: 'client',
    branding: {
      clientName,
      preparedBy: 'Traxler Consulting',
      note: '',
    },
    period: {
      preset: '30d',
      startDate: isoDatetimeNDaysAgo(29).slice(0, 10),
      endDate: isoDatetimeNDaysAgo(0).slice(0, 10),
    },
  };
}

export const REPORT_CONFIGS: Record<string, ReportConfig> = {
  'contoso-com': defaultConfig('contoso-com', 'Contoso'),
  'fabrikam-industries-com': defaultConfig('fabrikam-industries-com', 'Fabrikam Industries'),
  'northwind-traders-net': defaultConfig('northwind-traders-net', 'Northwind Traders'),
};

export function getReportConfig(domainId: string): ReportConfig | undefined {
  return REPORT_CONFIGS[domainId];
}

export function setReportConfig(config: ReportConfig): ReportConfig {
  REPORT_CONFIGS[config.domainId] = config;
  return config;
}

// --- Recommended actions (feeds the "Recommended Actions" report section) --

const RECOMMENDED_ACTIONS: Record<string, RecommendedAction[]> = {
  // Healthy domain: intentionally empty — exercises the "nothing outstanding" state.
  'contoso-com': [],
  'fabrikam-industries-com': [
    {
      categoryId: 'spf',
      categoryLabel: 'SPF',
      actions: ['Consolidate SPF includes or flatten the record before hitting the 10-lookup limit.'],
    },
    {
      categoryId: 'dmarc',
      categoryLabel: 'DMARC',
      actions: ['Move DMARC policy from p=none to p=quarantine once source review is complete.'],
    },
    {
      categoryId: 'mta-sts',
      categoryLabel: 'MTA-STS',
      actions: ['Publish an MTA-STS policy to enforce encrypted delivery.'],
    },
    {
      categoryId: 'email-health-check',
      categoryLabel: 'Email Health Check',
      actions: ['Enable DNSSEC.', 'Add the missing security response headers on the web server.'],
    },
  ],
  'northwind-traders-net': [
    {
      categoryId: 'blacklist',
      categoryLabel: 'Blacklist',
      actions: ['Request delisting from Spamhaus ZEN and SpamCop after resolving the abuse source.'],
    },
    {
      categoryId: 'dmarc',
      categoryLabel: 'DMARC',
      actions: ['Publish a DMARC record starting in monitor mode (p=none) to begin gaining visibility.'],
    },
    {
      categoryId: 'spf',
      categoryLabel: 'SPF',
      actions: ['Publish an SPF record authorizing your legitimate sending infrastructure.'],
    },
    {
      categoryId: 'smtp-diagnostics',
      categoryLabel: 'SMTP Diagnostics',
      actions: ['Disable open mail relay.', 'Configure a matching PTR record for the sending IP.'],
    },
    {
      categoryId: 'mta-sts',
      categoryLabel: 'MTA-STS',
      actions: ['Publish an MTA-STS policy to enforce encrypted delivery.'],
    },
  ],
};

export function getRecommendedActions(domainId: string): RecommendedAction[] {
  return RECOMMENDED_ACTIONS[domainId] ?? [];
}

// --- Schedules ---------------------------------------------------------------

export const REPORT_SCHEDULES: Record<string, ReportSchedule> = {
  'contoso-com': {
    domainId: 'contoso-com',
    isActive: true,
    frequency: 'weekly',
    dayOfWeek: 1, // Monday
    dayOfMonth: 1,
    timeOfDay: '08:00',
    timezone: 'America/New_York',
    recipients: ['ops@contoso.com', 'cxo@contoso.com'],
    deliveryMethod: 'pdf',
  },
  'fabrikam-industries-com': {
    domainId: 'fabrikam-industries-com',
    isActive: false, // paused
    frequency: 'monthly',
    dayOfWeek: 1,
    dayOfMonth: 1,
    timeOfDay: '09:00',
    timezone: 'America/Chicago',
    recipients: ['it-lead@fabrikam-industries.com'],
    deliveryMethod: 'link',
  },
  'northwind-traders-net': {
    domainId: 'northwind-traders-net',
    isActive: true,
    frequency: 'daily',
    dayOfWeek: 1,
    dayOfMonth: 1,
    timeOfDay: '07:30',
    timezone: 'UTC',
    recipients: [], // configured but nobody added yet — exercises the empty-recipients state
    deliveryMethod: 'pdf',
  },
};

export function getReportSchedule(domainId: string): ReportSchedule | undefined {
  return REPORT_SCHEDULES[domainId];
}

export function setReportSchedule(schedule: ReportSchedule): ReportSchedule {
  REPORT_SCHEDULES[schedule.domainId] = schedule;
  return schedule;
}

// --- Delivery history ---------------------------------------------------------

export const DELIVERY_HISTORY: Record<string, DeliveryHistoryEntry[]> = {
  'contoso-com': [
    {
      id: 'dh-1',
      sentAt: isoDatetimeNDaysAgo(1),
      recipients: ['ops@contoso.com', 'cxo@contoso.com'],
      status: 'sent',
    },
    {
      id: 'dh-2',
      sentAt: isoDatetimeNDaysAgo(8),
      recipients: ['ops@contoso.com', 'cxo@contoso.com'],
      status: 'sent',
    },
    {
      id: 'dh-3',
      sentAt: isoDatetimeNDaysAgo(15),
      recipients: ['ops@contoso.com', 'cxo@contoso.com'],
      status: 'sent',
    },
  ],
  'fabrikam-industries-com': [
    {
      id: 'dh-1',
      sentAt: isoDatetimeNDaysAgo(3),
      recipients: ['it-lead@fabrikam-industries.com'],
      status: 'failed',
      failureReason: 'SMTP relay rejected the message (550 mailbox unavailable).',
    },
    {
      id: 'dh-2',
      sentAt: isoDatetimeNDaysAgo(33),
      recipients: ['it-lead@fabrikam-industries.com'],
      status: 'sent',
    },
  ],
  // Schedule was just configured — nothing sent yet.
  'northwind-traders-net': [],
};

export function getDeliveryHistory(domainId: string): DeliveryHistoryEntry[] {
  return DELIVERY_HISTORY[domainId] ?? [];
}

export const REPORT_SECTION_ORDER = ALL_SECTIONS;

export const CATEGORY_SECTION_IDS: CategoryId[] = [
  'email-health-check',
  'blacklist',
  'dmarc',
  'spf',
  'dkim',
  'smtp-diagnostics',
  'mta-sts',
];
