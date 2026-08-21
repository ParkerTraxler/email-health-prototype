import type { CategoryStatus, Domain, DnsOverview } from '../types/domain';
import { buildScoreHistory, isoDatetimeNDaysAgo } from './generators';

/**
 * NOTE / assumption: the frontend treats `score` as an opaque number handed down
 * by the (mock) API. It does not re-derive it from the category weights below —
 * weight is shown purely for "why does this category matter" transparency, per
 * Section 4.2. Real weighted aggregation is a backend concern.
 */

const contosoCategories: CategoryStatus[] = [
  {
    id: 'blacklist',
    label: 'Blacklist',
    weight: 20,
    status: 'pass',
    summary: 'Not listed on any blacklist we checked.',
    whatIsThis:
      'Blacklists (DNSBLs) are shared lists that mail servers consult to reject known spam sources.',
    technicalDetail: [
      'Checked: Spamhaus ZEN, SpamCop, UCEPROTECTL3, Barracuda, SURBL, URIBL',
      '0 of 6 lists returned a listing for 203.0.113.10',
    ],
  },
  {
    id: 'dmarc',
    label: 'DMARC',
    weight: 20,
    status: 'pass',
    summary: 'DMARC policy is enforced and reports are being received.',
    whatIsThis:
      'DMARC tells receiving mail servers what to do with messages that fail SPF/DKIM, and asks them to send back reports.',
    technicalDetail: [
      'v=DMARC1; p=reject; rua=mailto:dmarc-reports@contoso.com; pct=100',
      'Policy: reject',
      'Alignment mode: strict',
    ],
  },
  {
    id: 'spf',
    label: 'SPF',
    weight: 10,
    status: 'pass',
    summary: 'SPF record is valid and well within the DNS lookup limit.',
    whatIsThis:
      'SPF lists which mail servers are allowed to send email for your domain.',
    technicalDetail: [
      'v=spf1 include:_spf.google.com -all',
      '6 of 10 allowed DNS lookups used',
    ],
  },
  {
    id: 'dkim',
    label: 'DKIM',
    weight: 10,
    status: 'pass',
    summary: 'DKIM signing is configured correctly and validates.',
    whatIsThis:
      "DKIM adds a digital signature to outgoing mail so receivers can confirm it wasn't altered in transit.",
    technicalDetail: [
      "Selector 'google' found at google._domainkey.contoso.com",
      'Signature algorithm: rsa-sha256 (2048-bit)',
    ],
  },
  {
    id: 'smtp-diagnostics',
    label: 'SMTP Diagnostics',
    weight: 10,
    status: 'pass',
    summary: 'Mail server rejects relay attempts and reverse DNS matches.',
    whatIsThis:
      'Checks whether your mail server can be abused to relay spam, and whether its IP resolves back to a matching hostname.',
    technicalDetail: [
      'Open relay test: rejected (expected)',
      'PTR record mail.contoso.com matches forward A record',
    ],
  },
  {
    id: 'email-health-check',
    label: 'Email Health Check',
    weight: 25,
    status: 'pass',
    summary: 'Web and DNS server configuration checks all passed.',
    whatIsThis:
      'A broader audit of your web server and DNS server setup that affects deliverability and domain reputation.',
    technicalDetail: ['11 of 11 checks passed — see Email Health Check page for detail'],
  },
  {
    id: 'mta-sts',
    label: 'MTA-STS',
    weight: 5,
    status: 'pass',
    summary: 'MTA-STS policy is published and enforced.',
    whatIsThis:
      'MTA-STS lets your domain require encrypted delivery, protecting mail in transit from downgrade attacks.',
    technicalDetail: [
      'TXT record present at _mta-sts.contoso.com',
      'Policy mode: enforce, max_age: 604800',
    ],
  },
];

const fabrikamCategories: CategoryStatus[] = [
  {
    id: 'blacklist',
    label: 'Blacklist',
    weight: 20,
    status: 'pass',
    summary: 'Not listed on any blacklist we checked.',
    whatIsThis:
      'Blacklists (DNSBLs) are shared lists that mail servers consult to reject known spam sources.',
    technicalDetail: [
      'Checked: Spamhaus ZEN, SpamCop, UCEPROTECTL3, Barracuda, SURBL, URIBL',
      '0 of 6 lists returned a listing for 198.51.100.42',
    ],
  },
  {
    id: 'dmarc',
    label: 'DMARC',
    weight: 20,
    status: 'warn',
    summary: 'DMARC is in monitor-only mode — failing mail is not yet blocked.',
    whatIsThis:
      'DMARC tells receiving mail servers what to do with messages that fail SPF/DKIM, and asks them to send back reports.',
    technicalDetail: [
      'v=DMARC1; p=none; rua=mailto:dmarc@fabrikam-industries.com',
      'Policy: none (monitoring only, no enforcement)',
      'Recommendation: move to p=quarantine once source review is complete',
    ],
  },
  {
    id: 'spf',
    label: 'SPF',
    weight: 10,
    status: 'warn',
    summary: 'SPF record is valid but close to the 10-lookup limit.',
    whatIsThis:
      'SPF lists which mail servers are allowed to send email for your domain.',
    technicalDetail: [
      'v=spf1 include:_spf.google.com include:sendgrid.net include:spf.protection.outlook.com ~all',
      '8 of 10 allowed DNS lookups used — one more nested include could cause a PermError',
    ],
  },
  {
    id: 'dkim',
    label: 'DKIM',
    weight: 10,
    status: 'pass',
    summary: 'DKIM signing is configured correctly and validates.',
    whatIsThis:
      "DKIM adds a digital signature to outgoing mail so receivers can confirm it wasn't altered in transit.",
    technicalDetail: [
      "Selector 's1' found at s1._domainkey.fabrikam-industries.com",
      'Signature algorithm: rsa-sha256 (2048-bit)',
    ],
  },
  {
    id: 'smtp-diagnostics',
    label: 'SMTP Diagnostics',
    weight: 10,
    status: 'pass',
    summary: 'Mail server rejects relay attempts and reverse DNS matches.',
    whatIsThis:
      'Checks whether your mail server can be abused to relay spam, and whether its IP resolves back to a matching hostname.',
    technicalDetail: [
      'Open relay test: rejected (expected)',
      'PTR record mail.fabrikam-industries.com matches forward A record',
    ],
  },
  {
    id: 'email-health-check',
    label: 'Email Health Check',
    weight: 25,
    status: 'warn',
    summary: 'Most web/DNS server checks passed; two need attention.',
    whatIsThis:
      'A broader audit of your web server and DNS server setup that affects deliverability and domain reputation.',
    technicalDetail: ['9 of 11 checks passed — see Email Health Check page for detail'],
  },
  {
    id: 'mta-sts',
    label: 'MTA-STS',
    weight: 5,
    status: 'fail',
    summary: 'MTA-STS is not configured.',
    whatIsThis:
      'MTA-STS lets your domain require encrypted delivery, protecting mail in transit from downgrade attacks.',
    technicalDetail: [
      'No TXT record found at _mta-sts.fabrikam-industries.com',
      'No policy file reachable at https://mta-sts.fabrikam-industries.com/.well-known/mta-sts.txt',
    ],
  },
];

const northwindCategories: CategoryStatus[] = [
  {
    id: 'blacklist',
    label: 'Blacklist',
    weight: 20,
    status: 'fail',
    summary: 'Listed on 2 blacklists — this is likely blocking or delaying delivery.',
    whatIsThis:
      'Blacklists (DNSBLs) are shared lists that mail servers consult to reject known spam sources.',
    technicalDetail: [
      'Checked: Spamhaus ZEN, SpamCop, UCEPROTECTL3, Barracuda, SURBL, URIBL',
      'Listed on: Spamhaus ZEN (SBL), SpamCop for 203.0.113.99',
    ],
  },
  {
    id: 'dmarc',
    label: 'DMARC',
    weight: 20,
    status: 'fail',
    summary: 'No DMARC record was found for this domain.',
    whatIsThis:
      'DMARC tells receiving mail servers what to do with messages that fail SPF/DKIM, and asks them to send back reports.',
    technicalDetail: [
      'No TXT record found at _dmarc.northwind-traders.net',
      'Domain has no visibility into spoofing attempts using its name',
    ],
  },
  {
    id: 'spf',
    label: 'SPF',
    weight: 10,
    status: 'fail',
    summary: 'No SPF record was found for this domain.',
    whatIsThis:
      'SPF lists which mail servers are allowed to send email for your domain.',
    technicalDetail: ['No TXT record starting with "v=spf1" found at northwind-traders.net'],
  },
  {
    id: 'dkim',
    label: 'DKIM',
    weight: 10,
    status: 'warn',
    summary: "Couldn't confirm DKIM — no record found under common selector names.",
    whatIsThis:
      "DKIM adds a digital signature to outgoing mail so receivers can confirm it wasn't altered in transit.",
    technicalDetail: [
      'Probed selectors: google, selector1, selector2, default, k1, s1 — none resolved',
      'A custom selector may be in use; manual confirmation recommended',
    ],
  },
  {
    id: 'smtp-diagnostics',
    label: 'SMTP Diagnostics',
    weight: 10,
    status: 'fail',
    summary: 'Mail server appears to allow open relay — high abuse risk.',
    whatIsThis:
      'Checks whether your mail server can be abused to relay spam, and whether its IP resolves back to a matching hostname.',
    technicalDetail: [
      'Open relay test: relay accepted from unauthenticated external test client',
      'PTR record missing for 203.0.113.99',
    ],
  },
  {
    id: 'email-health-check',
    label: 'Email Health Check',
    weight: 25,
    status: 'fail',
    summary: 'Multiple web and DNS server configuration checks failed.',
    whatIsThis:
      'A broader audit of your web server and DNS server setup that affects deliverability and domain reputation.',
    technicalDetail: ['4 of 11 checks passed — see Email Health Check page for detail'],
  },
  {
    id: 'mta-sts',
    label: 'MTA-STS',
    weight: 5,
    status: 'fail',
    summary: 'MTA-STS is not configured.',
    whatIsThis:
      'MTA-STS lets your domain require encrypted delivery, protecting mail in transit from downgrade attacks.',
    technicalDetail: ['No TXT record found at _mta-sts.northwind-traders.net'],
  },
];

const contosoDns: DnsOverview = {
  nameservers: [
    { host: 'ns1.contoso.com', status: 'pass', detail: 'Responding, serial in sync with parent zone' },
    { host: 'ns2.contoso.com', status: 'pass', detail: 'Responding, serial in sync with parent zone' },
  ],
  mxRecords: [
    { priority: 10, host: 'aspmx.l.google.com', status: 'pass', detail: 'Resolves and accepts SMTP connections' },
    { priority: 20, host: 'alt1.aspmx.l.google.com', status: 'pass', detail: 'Resolves and accepts SMTP connections' },
  ],
};

const fabrikamDns: DnsOverview = {
  nameservers: [
    { host: 'ns1.fabrikam-industries.com', status: 'pass', detail: 'Responding, serial in sync with parent zone' },
    {
      host: 'ns2.fabrikam-industries.com',
      status: 'warn',
      detail: 'Responding, but serial is ~6 hours behind ns1 — replication lag',
    },
  ],
  mxRecords: [
    {
      priority: 10,
      host: 'fabrikam-industries-com.mail.protection.outlook.com',
      status: 'pass',
      detail: 'Resolves and accepts SMTP connections',
    },
  ],
};

const northwindDns: DnsOverview = {
  nameservers: [
    { host: 'ns1.northwind-traders.net', status: 'fail', detail: 'No response to queries (timeout)' },
    {
      host: 'ns2.northwind-traders.net',
      status: 'warn',
      detail: 'Responding, but serial does not match the parent NS delegation',
    },
  ],
  mxRecords: [
    {
      priority: 10,
      host: 'mail.northwind-traders.net',
      status: 'fail',
      detail: 'MX host does not resolve to an A/AAAA record',
    },
  ],
};

export const DOMAINS: Domain[] = [
  {
    id: 'contoso-com',
    name: 'contoso.com',
    score: 96,
    lastCheckedAt: isoDatetimeNDaysAgo(0),
    categories: contosoCategories,
    scoreHistory: buildScoreHistory(1, 91, 96),
    dns: contosoDns,
  },
  {
    id: 'fabrikam-industries-com',
    name: 'fabrikam-industries.com',
    score: 78,
    lastCheckedAt: isoDatetimeNDaysAgo(0),
    categories: fabrikamCategories,
    scoreHistory: buildScoreHistory(2, 86, 78),
    dns: fabrikamDns,
  },
  {
    id: 'northwind-traders-net',
    name: 'northwind-traders.net',
    score: 42,
    lastCheckedAt: isoDatetimeNDaysAgo(0),
    categories: northwindCategories,
    scoreHistory: buildScoreHistory(3, 67, 42),
    dns: northwindDns,
  },
];

export function getDomainById(id: string): Domain | undefined {
  return DOMAINS.find((d) => d.id === id);
}
