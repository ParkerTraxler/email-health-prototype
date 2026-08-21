import type { StatusLevel } from './common';

/** Category ids fixed by the scoring model in design doc Section 4.2. */
export type CategoryId =
  | 'blacklist'
  | 'dmarc'
  | 'spf'
  | 'dkim'
  | 'smtp-diagnostics'
  | 'email-health-check'
  | 'mta-sts';

export interface CategoryStatus {
  id: CategoryId;
  label: string;
  /** Points this category contributes to the overall 0-100 score (Section 4.2). */
  weight: number;
  status: StatusLevel;
  /** One-sentence, non-technical explanation of the result for a client-facing reader. */
  summary: string;
  /** Short jargon-buster copy shown in a hover tooltip next to the category label. */
  whatIsThis: string;
  /** Technical detail shown on expand/drill-down — raw record values, reasons, etc. */
  technicalDetail: string[];
}

export interface ScoreHistoryPoint {
  date: string; // ISO date, one point per day
  score: number;
}

/** Section 3.2 — basic MX/DNS lookup, surfaced as a quick-glance panel on the scorecard. */
export interface NameserverRecord {
  host: string;
  status: StatusLevel;
  detail: string;
}

export interface MxRecord {
  priority: number;
  host: string;
  status: StatusLevel;
  detail: string;
}

export interface DnsOverview {
  nameservers: NameserverRecord[];
  mxRecords: MxRecord[];
}

export interface Domain {
  id: string;
  name: string;
  /** Overall 0-100 health score — one unified score per domain (Section 4.1). */
  score: number;
  lastCheckedAt: string; // ISO datetime
  categories: CategoryStatus[];
  scoreHistory: ScoreHistoryPoint[];
  dns: DnsOverview;
  /**
   * User-supplied DKIM selectors to probe in addition to the common ones
   * auto-tried by the backend, since selectors aren't DNS-discoverable
   * (design doc Section 3.4). Optional — most domains rely on auto-probing alone.
   */
  dkimSelectors?: string[];
}

/** True for a just-added domain where the first check hasn't run yet (every category is still 'unknown'). */
export function isPendingFirstCheck(domain: Pick<Domain, 'categories'>): boolean {
  return domain.categories.every((c) => c.status === 'unknown');
}
