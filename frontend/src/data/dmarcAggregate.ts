import type { DmarcAggregateData, DmarcSourceRow } from '../types/dmarc';
import { buildDmarcTrend, isoDateNDaysAgo } from './generators';

function sumVolume(rows: DmarcSourceRow[]): { volume: number; pass: number } {
  return rows.reduce(
    (acc, r) => ({ volume: acc.volume + r.volume, pass: acc.pass + r.passCount }),
    { volume: 0, pass: 0 },
  );
}

const contosoSources: DmarcSourceRow[] = [
  {
    id: 'src-1',
    sourceIp: '35.190.247.10',
    sourceName: 'Google Workspace',
    volume: 18420,
    passCount: 18390,
    failCount: 30,
    spfAligned: true,
    dkimAligned: true,
    isUnrecognized: false,
  },
  {
    id: 'src-2',
    sourceIp: '198.51.100.20',
    sourceName: 'SendGrid (transactional)',
    volume: 4210,
    passCount: 4205,
    failCount: 5,
    spfAligned: true,
    dkimAligned: true,
    isUnrecognized: false,
  },
];

const fabrikamSources: DmarcSourceRow[] = [
  {
    id: 'src-1',
    sourceIp: '40.92.90.14',
    sourceName: 'Microsoft 365',
    volume: 12340,
    passCount: 12100,
    failCount: 240,
    spfAligned: true,
    dkimAligned: true,
    isUnrecognized: false,
  },
  {
    id: 'src-2',
    sourceIp: '167.89.14.22',
    sourceName: 'SendGrid (marketing)',
    volume: 5620,
    passCount: 5450,
    failCount: 170,
    spfAligned: true,
    dkimAligned: false,
    isUnrecognized: false,
  },
  {
    id: 'src-3',
    sourceIp: '203.0.113.77',
    sourceName: 'Unknown sender (no rDNS)',
    volume: 640,
    passCount: 12,
    failCount: 628,
    spfAligned: false,
    dkimAligned: false,
    isUnrecognized: true,
  },
];

const northwindSources: DmarcSourceRow[] = [
  {
    id: 'src-1',
    sourceIp: '203.0.113.99',
    sourceName: 'northwind-traders.net mail server',
    volume: 3020,
    passCount: 1780,
    failCount: 1240,
    spfAligned: false,
    dkimAligned: false,
    isUnrecognized: false,
  },
  {
    id: 'src-2',
    sourceIp: '185.220.101.5',
    sourceName: 'Unknown sender (Tor exit node range)',
    volume: 1180,
    passCount: 0,
    failCount: 1180,
    spfAligned: false,
    dkimAligned: false,
    isUnrecognized: true,
  },
  {
    id: 'src-3',
    sourceIp: '45.33.12.201',
    sourceName: 'Unknown sender (bulk mail host)',
    volume: 860,
    passCount: 40,
    failCount: 820,
    spfAligned: false,
    dkimAligned: false,
    isUnrecognized: true,
  },
];

function buildAggregate(domainId: string, sources: DmarcSourceRow[], seed: number): DmarcAggregateData {
  const { volume, pass } = sumVolume(sources);
  const passRate = volume === 0 ? 0 : pass / volume;
  return {
    summary: {
      domainId,
      rangeStart: isoDateNDaysAgo(29),
      rangeEnd: isoDateNDaysAgo(0),
      totalVolume: volume,
      passRate,
      uniqueSourceCount: sources.length,
      unrecognizedSourceCount: sources.filter((s) => s.isUnrecognized).length,
    },
    trend: buildDmarcTrend(seed, Math.round(volume / 30), passRate),
    sources,
  };
}

export const DMARC_AGGREGATE: Record<string, DmarcAggregateData> = {
  'contoso-com': buildAggregate('contoso-com', contosoSources, 11),
  'fabrikam-industries-com': buildAggregate('fabrikam-industries-com', fabrikamSources, 12),
  'northwind-traders-net': buildAggregate('northwind-traders-net', northwindSources, 13),
};

export function getDmarcAggregateByDomainId(domainId: string): DmarcAggregateData | undefined {
  return DMARC_AGGREGATE[domainId];
}
