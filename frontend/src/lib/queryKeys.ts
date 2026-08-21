export const queryKeys = {
  domains: ['domains'] as const,
  domain: (domainId: string) => ['domains', domainId] as const,
  emailHealthCheck: (domainId: string) => ['domains', domainId, 'email-health-check'] as const,
  dmarcAggregate: (domainId: string) => ['domains', domainId, 'dmarc', 'aggregate'] as const,
  dmarcForensic: (domainId: string) => ['domains', domainId, 'dmarc', 'forensic'] as const,
  reportConfig: (domainId: string) => ['domains', domainId, 'report', 'config'] as const,
  recommendedActions: (domainId: string) => ['domains', domainId, 'report', 'recommended-actions'] as const,
  reportSchedule: (domainId: string) => ['domains', domainId, 'report', 'schedule'] as const,
  deliveryHistory: (domainId: string) => ['domains', domainId, 'report', 'delivery-history'] as const,
};
