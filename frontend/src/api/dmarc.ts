import type { DmarcAggregateData, DmarcForensicData } from '../types/dmarc';
import { getDmarcAggregateByDomainId } from '../data/dmarcAggregate';
import { getDmarcForensicByDomainId } from '../data/dmarcForensic';
import { ApiNotFoundError, simulateNetwork } from './client';

/** GET /api/domains/:id/dmarc/aggregate */
export async function fetchDmarcAggregate(domainId: string): Promise<DmarcAggregateData> {
  const result = getDmarcAggregateByDomainId(domainId);
  if (!result) throw new ApiNotFoundError(`DMARC aggregate data for domain ${domainId}`);
  return simulateNetwork(result);
}

/** GET /api/domains/:id/dmarc/forensic */
export async function fetchDmarcForensic(domainId: string): Promise<DmarcForensicData> {
  const result = getDmarcForensicByDomainId(domainId);
  if (!result) throw new ApiNotFoundError(`DMARC forensic data for domain ${domainId}`);
  return simulateNetwork(result);
}
