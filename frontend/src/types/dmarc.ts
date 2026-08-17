/** Section 5 — DMARC Visualization types. Neither report type feeds the overall score. */

export interface DmarcAggregateSummary {
  domainId: string;
  rangeStart: string; // ISO date
  rangeEnd: string; // ISO date
  totalVolume: number;
  passRate: number; // 0-1
  uniqueSourceCount: number;
  unrecognizedSourceCount: number;
}

export interface DmarcTrendPoint {
  date: string; // ISO date
  passVolume: number;
  failVolume: number;
}

/**
 * One row per sending source, already aggregated server-side from raw per-record
 * entries (Section 5.2 "Source Aggregation") — the UI never sees raw records.
 */
export interface DmarcSourceRow {
  id: string;
  sourceIp: string;
  sourceName: string; // best-effort reverse DNS / known-provider label
  volume: number;
  passCount: number;
  failCount: number;
  spfAligned: boolean;
  dkimAligned: boolean;
  /** True when this source is not accounted for in SPF/DKIM authorized senders. */
  isUnrecognized: boolean;
}

export interface DmarcAggregateData {
  summary: DmarcAggregateSummary;
  trend: DmarcTrendPoint[];
  sources: DmarcSourceRow[];
}

export interface DmarcForensicEntry {
  id: string;
  timestamp: string; // ISO datetime
  sourceIp: string;
  failureReason: string;
  /** Redacted by default in the UI; raw value still delivered by the (mock) API. */
  subject: string;
  headers: Record<string, string>;
}

export interface DmarcForensicData {
  domainId: string;
  entries: DmarcForensicEntry[];
}
