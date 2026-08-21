import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchDeliveryHistory,
  fetchRecommendedActions,
  fetchReportConfig,
  fetchReportSchedule,
  saveReportConfig,
  saveReportSchedule,
} from '../api/reports';
import type { ReportConfig, ReportSchedule } from '../types/report';
import { queryKeys } from '../lib/queryKeys';

export function useReportConfig(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.reportConfig(domainId ?? ''),
    queryFn: () => fetchReportConfig(domainId as string),
    enabled: Boolean(domainId),
  });
}

export function useSaveReportConfig(domainId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (config: ReportConfig) => saveReportConfig(config),
    onSuccess: (saved) => {
      if (domainId) queryClient.setQueryData(queryKeys.reportConfig(domainId), saved);
    },
  });
}

export function useRecommendedActions(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.recommendedActions(domainId ?? ''),
    queryFn: () => fetchRecommendedActions(domainId as string),
    enabled: Boolean(domainId),
  });
}

export function useReportSchedule(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.reportSchedule(domainId ?? ''),
    queryFn: () => fetchReportSchedule(domainId as string),
    enabled: Boolean(domainId),
  });
}

export function useSaveReportSchedule(domainId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (schedule: ReportSchedule) => saveReportSchedule(schedule),
    onSuccess: (saved) => {
      if (domainId) queryClient.setQueryData(queryKeys.reportSchedule(domainId), saved);
    },
  });
}

export function useDeliveryHistory(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.deliveryHistory(domainId ?? ''),
    queryFn: () => fetchDeliveryHistory(domainId as string),
    enabled: Boolean(domainId),
  });
}
