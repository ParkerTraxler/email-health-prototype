import type { Domain } from '../types/domain';
import { DOMAINS, getDomainById } from '../data/domains';
import { ApiNotFoundError, simulateNetwork } from './client';

/** GET /api/domains — list view (e.g. for a future domain switcher/picker). */
export async function fetchDomains(): Promise<Domain[]> {
  return simulateNetwork(DOMAINS);
}

/** GET /api/domains/:id */
export async function fetchDomain(domainId: string): Promise<Domain> {
  const domain = getDomainById(domainId);
  if (!domain) throw new ApiNotFoundError(`domain ${domainId}`);
  return simulateNetwork(domain);
}
