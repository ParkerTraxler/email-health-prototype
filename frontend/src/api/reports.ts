import type {
  DeliveryHistoryEntry,
  RecommendedAction,
  ReportConfig,
  ReportSchedule,
} from '../types/report';
import {
  getDeliveryHistory,
  getRecommendedActions,
  getReportConfig,
  getReportSchedule,
  setReportConfig,
  setReportSchedule,
} from '../data/reports';
import { ApiNotFoundError, simulateNetwork } from './client';

/** GET /api/domains/:id/report/config */
export async function fetchReportConfig(domainId: string): Promise<ReportConfig> {
  const config = getReportConfig(domainId);
  if (!config) throw new ApiNotFoundError(`report config for domain ${domainId}`);
  return simulateNetwork(config);
}

/** PUT /api/domains/:id/report/config */
export async function saveReportConfig(config: ReportConfig): Promise<ReportConfig> {
  return simulateNetwork(setReportConfig(config));
}

/** GET /api/domains/:id/report/recommended-actions */
export async function fetchRecommendedActions(domainId: string): Promise<RecommendedAction[]> {
  return simulateNetwork(getRecommendedActions(domainId));
}

/** GET /api/domains/:id/report/schedule */
export async function fetchReportSchedule(domainId: string): Promise<ReportSchedule> {
  const schedule = getReportSchedule(domainId);
  if (!schedule) throw new ApiNotFoundError(`report schedule for domain ${domainId}`);
  return simulateNetwork(schedule);
}

/** PUT /api/domains/:id/report/schedule */
export async function saveReportSchedule(schedule: ReportSchedule): Promise<ReportSchedule> {
  return simulateNetwork(setReportSchedule(schedule));
}

/** GET /api/domains/:id/report/delivery-history */
export async function fetchDeliveryHistory(domainId: string): Promise<DeliveryHistoryEntry[]> {
  return simulateNetwork(getDeliveryHistory(domainId));
}

/**
 * POST /api/domains/:id/report/export — stands in for real PDF rendering,
 * which is a backend/BullMQ concern out of scope for this pass (see
 * ASSUMPTIONS.md). Returns a fake generated-file descriptor only.
 */
export async function requestPdfExport(domainId: string): Promise<{ fileName: string; generatedAt: string }> {
  return simulateNetwork(
    {
      fileName: `${domainId}-email-health-report-${new Date().toISOString().slice(0, 10)}.pdf`,
      generatedAt: new Date().toISOString(),
    },
    900,
  );
}

/** POST /api/domains/:id/report/share-link — mock token, no real access control behind it yet. */
export async function requestShareableLink(domainId: string): Promise<{ url: string }> {
  const token = Math.random().toString(36).slice(2, 10);
  return simulateNetwork({ url: `https://email-health.example/reports/${domainId}/${token}` }, 500);
}
