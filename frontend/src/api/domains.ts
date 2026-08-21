import type { Domain } from '../types/domain';
import type { CreateDomainInput } from '../data/domains';
import { addDomain, DOMAINS, domainNameExists, getDomainById } from '../data/domains';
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

/** POST /api/domains — registers a new domain for monitoring; the first check is queued, not run inline. */
export async function createDomain(input: CreateDomainInput): Promise<Domain> {
  if (domainNameExists(input.name)) {
    throw new Error(`${input.name} is already being monitored.`);
  }
  return simulateNetwork(addDomain(input), 600);
}
