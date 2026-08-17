import type { StatusLevel } from './common';

/** Section 3.8 — aggregate Email Health Check, split into web server and DNS server audits. */
export type HealthCheckGroupId = 'web-server' | 'dns-server';

export interface HealthCheckItem {
  id: string;
  label: string;
  status: StatusLevel;
  summary: string;
  whatIsThis: string;
  technicalDetail: string[];
}

export interface HealthCheckGroup {
  id: HealthCheckGroupId;
  label: string;
  description: string;
  items: HealthCheckItem[];
}

export interface EmailHealthCheckResult {
  domainId: string;
  generatedAt: string;
  groups: HealthCheckGroup[];
}
