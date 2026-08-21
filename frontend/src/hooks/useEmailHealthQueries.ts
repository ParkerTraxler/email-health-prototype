import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createDomain, fetchDomain, fetchDomains } from '../api/domains';
import { fetchEmailHealthCheck } from '../api/healthCheck';
import { fetchDmarcAggregate, fetchDmarcForensic } from '../api/dmarc';
import { queryKeys } from '../lib/queryKeys';

export function useDomains() {
  return useQuery({ queryKey: queryKeys.domains, queryFn: fetchDomains });
}

export function useDomain(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.domain(domainId ?? ''),
    queryFn: () => fetchDomain(domainId as string),
    enabled: Boolean(domainId),
  });
}

export function useAddDomain() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDomain,
    onSuccess: (domain) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.domains });
      queryClient.setQueryData(queryKeys.domain(domain.id), domain);
    },
  });
}

export function useEmailHealthCheck(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.emailHealthCheck(domainId ?? ''),
    queryFn: () => fetchEmailHealthCheck(domainId as string),
    enabled: Boolean(domainId),
  });
}

export function useDmarcAggregate(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.dmarcAggregate(domainId ?? ''),
    queryFn: () => fetchDmarcAggregate(domainId as string),
    enabled: Boolean(domainId),
  });
}

export function useDmarcForensic(domainId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.dmarcForensic(domainId ?? ''),
    queryFn: () => fetchDmarcForensic(domainId as string),
    enabled: Boolean(domainId),
  });
}
