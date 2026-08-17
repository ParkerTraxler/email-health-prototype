import type { DmarcForensicData } from '../types/dmarc';
import { isoDatetimeNDaysAgo } from './generators';

export const DMARC_FORENSIC: Record<string, DmarcForensicData> = {
  // Healthy domain — no forensic failure samples in range. Exercises the empty state.
  'contoso-com': {
    domainId: 'contoso-com',
    entries: [],
  },
  'fabrikam-industries-com': {
    domainId: 'fabrikam-industries-com',
    entries: [
      {
        id: 'fz-1',
        timestamp: isoDatetimeNDaysAgo(2),
        sourceIp: '203.0.113.77',
        failureReason: 'SPF fail, DKIM fail — sender not authorized for this domain',
        subject: 'Re: Q3 Marketing Assets - Final Review',
        headers: {
          From: 'newsletter@fabrikam-industries.com',
          To: 'redacted-recipient@example.com',
          'Message-ID': '<a1b2c3@unknown-sender.example>',
        },
      },
      {
        id: 'fz-2',
        timestamp: isoDatetimeNDaysAgo(9),
        sourceIp: '167.89.14.22',
        failureReason: 'DKIM fail — signature present but did not validate',
        subject: 'Your invoice is ready',
        headers: {
          From: 'billing@fabrikam-industries.com',
          To: 'redacted-recipient@example.com',
          'Message-ID': '<d4e5f6@sendgrid.net>',
        },
      },
    ],
  },
  'northwind-traders-net': {
    domainId: 'northwind-traders-net',
    entries: [
      {
        id: 'fz-1',
        timestamp: isoDatetimeNDaysAgo(1),
        sourceIp: '185.220.101.5',
        failureReason: 'SPF fail, DKIM fail — likely spoofed sender',
        subject: 'URGENT: Wire transfer approval needed',
        headers: {
          From: 'ceo@northwind-traders.net',
          To: 'redacted-recipient@example.com',
          'Message-ID': '<spoof001@185-220-101-5.example>',
        },
      },
      {
        id: 'fz-2',
        timestamp: isoDatetimeNDaysAgo(3),
        sourceIp: '45.33.12.201',
        failureReason: 'SPF fail, DKIM fail — likely spoofed sender',
        subject: 'Invoice attached - please process',
        headers: {
          From: 'accounts@northwind-traders.net',
          To: 'redacted-recipient@example.com',
          'Message-ID': '<spoof002@45-33-12-201.example>',
        },
      },
      {
        id: 'fz-3',
        timestamp: isoDatetimeNDaysAgo(6),
        sourceIp: '203.0.113.99',
        failureReason: 'DKIM fail — no valid signature found',
        subject: 'Weekly status update',
        headers: {
          From: 'ops@northwind-traders.net',
          To: 'redacted-recipient@example.com',
          'Message-ID': '<g7h8i9@northwind-traders.net>',
        },
      },
      {
        id: 'fz-4',
        timestamp: isoDatetimeNDaysAgo(11),
        sourceIp: '185.220.101.5',
        failureReason: 'SPF fail, DKIM fail — likely spoofed sender',
        subject: 'Password reset requested',
        headers: {
          From: 'it-support@northwind-traders.net',
          To: 'redacted-recipient@example.com',
          'Message-ID': '<spoof003@185-220-101-5.example>',
        },
      },
    ],
  },
};

export function getDmarcForensicByDomainId(domainId: string): DmarcForensicData | undefined {
  return DMARC_FORENSIC[domainId];
}
