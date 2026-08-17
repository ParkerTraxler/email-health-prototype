import type { EmailHealthCheckResult } from '../types/healthCheck';
import { getHealthCheckByDomainId } from '../data/healthChecks';
import { ApiNotFoundError, simulateNetwork } from './client';

/** GET /api/domains/:id/email-health-check */
export async function fetchEmailHealthCheck(domainId: string): Promise<EmailHealthCheckResult> {
  const result = getHealthCheckByDomainId(domainId);
  if (!result) throw new ApiNotFoundError(`email health check for domain ${domainId}`);
  return simulateNetwork(result);
}
