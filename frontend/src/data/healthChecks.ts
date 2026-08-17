import type { EmailHealthCheckResult, HealthCheckItem } from '../types/healthCheck';
import { isoDatetimeNDaysAgo } from './generators';

function webServerItems(overrides: Record<string, HealthCheckItem['status']>): HealthCheckItem[] {
  const base: HealthCheckItem[] = [
    {
      id: 'https-enforced',
      label: 'HTTPS enforced',
      status: 'pass',
      summary: 'HTTP requests are redirected to HTTPS.',
      whatIsThis: 'Confirms plain-HTTP traffic to your site is upgraded to an encrypted connection.',
      technicalDetail: ['GET http://{domain}/ -> 301 -> https://{domain}/'],
    },
    {
      id: 'ssl-certificate-valid',
      label: 'Valid SSL certificate',
      status: 'pass',
      summary: 'Certificate is valid, trusted, and matches the hostname.',
      whatIsThis: 'Checks that visitors see no browser security warnings when connecting to your site.',
      technicalDetail: ['Issuer: trusted public CA', 'Expires: in 62 days', 'SAN matches requested hostname'],
    },
    {
      id: 'tls-modern',
      label: 'Modern TLS only',
      status: 'pass',
      summary: 'Only modern, secure TLS versions are accepted.',
      whatIsThis: 'Legacy TLS versions (1.0/1.1) are outdated and considered insecure by most browsers.',
      technicalDetail: ['TLS 1.0: disabled', 'TLS 1.1: disabled', 'TLS 1.2: enabled', 'TLS 1.3: enabled'],
    },
    {
      id: 'hsts-present',
      label: 'HSTS header present',
      status: 'pass',
      summary: 'Server tells browsers to always use HTTPS for this domain.',
      whatIsThis: 'HSTS (Strict-Transport-Security) prevents downgrade attacks by refusing plain-HTTP connections in the browser.',
      technicalDetail: ['Strict-Transport-Security: max-age=31536000; includeSubDomains'],
    },
    {
      id: 'security-headers',
      label: 'Security headers present',
      status: 'pass',
      summary: 'Standard hardening headers are present on responses.',
      whatIsThis: 'Headers like X-Content-Type-Options and X-Frame-Options reduce common web attack surface.',
      technicalDetail: ['X-Content-Type-Options: nosniff', 'X-Frame-Options: DENY'],
    },
  ];
  return base.map((item) => (overrides[item.id] ? { ...item, status: overrides[item.id] } : item));
}

function dnsServerItems(overrides: Record<string, HealthCheckItem['status']>): HealthCheckItem[] {
  const base: HealthCheckItem[] = [
    {
      id: 'ns-consistency',
      label: 'Nameservers respond consistently',
      status: 'pass',
      summary: 'All authoritative nameservers return matching answers.',
      whatIsThis: 'Inconsistent nameserver answers can cause intermittent, hard-to-diagnose mail delivery failures.',
      technicalDetail: ['4 of 4 authoritative nameservers queried', '0 discrepancies found'],
    },
    {
      id: 'soa-valid',
      label: 'SOA record valid',
      status: 'pass',
      summary: 'Zone SOA record has sane refresh/retry/expire values.',
      whatIsThis: 'The SOA record controls how secondary nameservers stay in sync with the primary zone.',
      technicalDetail: ['Serial format: YYYYMMDDnn', 'Refresh: 3600s, Retry: 900s, Expire: 1209600s'],
    },
    {
      id: 'glue-records',
      label: 'Glue records present',
      status: 'pass',
      summary: 'In-bailiwick nameservers have correct glue records.',
      whatIsThis: 'Glue records let resolvers find your nameservers even when they live inside your own domain.',
      technicalDetail: ['ns1/ns2 glue A records present at parent zone'],
    },
    {
      id: 'zone-transfer-restricted',
      label: 'Zone transfer (AXFR) restricted',
      status: 'pass',
      summary: 'Full zone transfers are restricted to authorized servers.',
      whatIsThis: 'An open zone transfer can leak your entire DNS zone (an information-disclosure risk) to anyone who asks.',
      technicalDetail: ['AXFR from test client: REFUSED (expected)'],
    },
    {
      id: 'dnssec-enabled',
      label: 'DNSSEC enabled',
      status: 'pass',
      summary: 'DNS responses are cryptographically signed and validate.',
      whatIsThis: 'DNSSEC protects against DNS spoofing/cache-poisoning attacks that could redirect your mail or web traffic.',
      technicalDetail: ['DS record present at parent', 'RRSIG validates against published DNSKEY'],
    },
    {
      id: 'ns-diversity',
      label: 'Nameserver diversity',
      status: 'pass',
      summary: 'Nameservers are spread across independent networks.',
      whatIsThis: 'Diverse nameservers avoid a single point of failure (e.g., one ISP outage taking down all DNS resolution).',
      technicalDetail: ['4 nameservers across 2 distinct ASNs'],
    },
  ];
  return base.map((item) => (overrides[item.id] ? { ...item, status: overrides[item.id] } : item));
}

export const HEALTH_CHECKS: Record<string, EmailHealthCheckResult> = {
  'contoso-com': {
    domainId: 'contoso-com',
    generatedAt: isoDatetimeNDaysAgo(0),
    groups: [
      {
        id: 'web-server',
        label: 'Web Server',
        description: "Checks the domain's web-facing HTTPS configuration.",
        items: webServerItems({}),
      },
      {
        id: 'dns-server',
        label: 'DNS Server',
        description: "Checks the health of the domain's authoritative DNS setup.",
        items: dnsServerItems({}),
      },
    ],
  },
  'fabrikam-industries-com': {
    domainId: 'fabrikam-industries-com',
    generatedAt: isoDatetimeNDaysAgo(0),
    groups: [
      {
        id: 'web-server',
        label: 'Web Server',
        description: "Checks the domain's web-facing HTTPS configuration.",
        items: webServerItems({ 'security-headers': 'warn' }),
      },
      {
        id: 'dns-server',
        label: 'DNS Server',
        description: "Checks the health of the domain's authoritative DNS setup.",
        items: dnsServerItems({ 'dnssec-enabled': 'warn' }),
      },
    ],
  },
  'northwind-traders-net': {
    domainId: 'northwind-traders-net',
    generatedAt: isoDatetimeNDaysAgo(0),
    groups: [
      {
        id: 'web-server',
        label: 'Web Server',
        description: "Checks the domain's web-facing HTTPS configuration.",
        items: webServerItems({
          'https-enforced': 'fail',
          'tls-modern': 'fail',
          'hsts-present': 'fail',
          'security-headers': 'fail',
        }),
      },
      {
        id: 'dns-server',
        label: 'DNS Server',
        description: "Checks the health of the domain's authoritative DNS setup.",
        items: dnsServerItems({
          'glue-records': 'fail',
          'zone-transfer-restricted': 'fail',
          'dnssec-enabled': 'fail',
        }),
      },
    ],
  },
};

export function getHealthCheckByDomainId(domainId: string): EmailHealthCheckResult | undefined {
  return HEALTH_CHECKS[domainId];
}
