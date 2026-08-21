import type { CategoryId } from './domain';

/**
 * One report configuration per domain (not a library of saved report
 * "types") — shared by both delivery modes so they can never drift out of
 * sync on *what* the report contains, only *how/when* it's delivered.
 */

export type ReportSectionId = CategoryId | 'score-trend' | 'recommended-actions';

export type ReportAudience = 'client' | 'technical';

export type ReportingPeriodPreset = '7d' | '30d' | '90d' | 'custom';

export interface ReportingPeriod {
  preset: ReportingPeriodPreset;
  /** ISO dates. Always populated (even for presets) so the preview/export can show a concrete range. */
  startDate: string;
  endDate: string;
}

export interface ReportBranding {
  clientName: string;
  preparedBy: string;
  note: string;
}

export interface ReportConfig {
  domainId: string;
  sections: Record<ReportSectionId, boolean>;
  audience: ReportAudience;
  branding: ReportBranding;
  period: ReportingPeriod;
}

export interface RecommendedAction {
  categoryId: CategoryId;
  categoryLabel: string;
  actions: string[];
}

// --- Scheduled delivery -----------------------------------------------------

export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly';

export type DeliveryMethod = 'pdf' | 'link';

export interface ReportSchedule {
  domainId: string;
  isActive: boolean;
  frequency: ScheduleFrequency;
  /** 0 (Sunday) - 6 (Saturday). Only meaningful when frequency is 'weekly'. */
  dayOfWeek: number;
  /** 1-28. Only meaningful when frequency is 'monthly' or 'quarterly' (clamped to keep every month valid). */
  dayOfMonth: number;
  /** "HH:mm", 24-hour, in the schedule's `timezone`. */
  timeOfDay: string;
  /** IANA timezone name — stored/displayed only; see ASSUMPTIONS.md for the next-send calculation caveat. */
  timezone: string;
  recipients: string[];
  deliveryMethod: DeliveryMethod;
}

export type DeliveryStatus = 'sent' | 'failed' | 'pending';

export interface DeliveryHistoryEntry {
  id: string;
  sentAt: string; // ISO datetime
  recipients: string[];
  status: DeliveryStatus;
  failureReason?: string;
}
