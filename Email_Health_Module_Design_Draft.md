**Email Health Module Design Draft**

**For Internal Use Only**

**Version:** 0.1 (First Draft)
**Last Updated:** 8-05-2026
**Author:** Parker Traxler
**Owner:** Traxler Consulting — App Development Team

---

# Introduction

## Purpose & Scope

This draft exists to describe the design of a software tool that monitors and summarizes mail flow / email health for domains.

This document does not cover frontend design, database schema, or job queue topology in detail. Those remain open items.

## Audience

For use by:

- Technicians
- App Development Team

## Document Structure

The manual is organized as: system overview and tech stack, core functions, function-specific implementation notes, deployment model, known problems, and pending decisions.

---

# 2. System Overview & Tech Stack

## 2.1 Summary

The frontend is React + TypeScript. The backend is Node.js + TypeScript. Go was considered for its speed but was not chosen due to the reasons outlined in the table in 2.2.

Postgres handles relational + rolled-up time-series data, while Redis backs caching and the job queue.

## 2.2 Decision Points

| Tech | Reason |
|---|---|
| Frontend React + Tremor | Tremor is a wrapper around Recharts (charting engine) and functions as a complete dashboard framework. |
| Node.js | Chosen over Go for team familiarity and the software not needing hyper-efficiency at thousands of concurrent requests. |
| PostgreSQL | Team familiarity + smooth handling of rollups. |
| Redis | Reduces query volume to reduce risk of rate-limiting posed by blacklist providers. Also backs BullMQ. |
| BullMQ | Scheduled recurring check job + on-demand immediate runs and nightly rollup jobs. |
| Docker | Containerization standard. Single repo / single image. |

---

# 3. Core Functions

## 3.1 Summary

The software covers the standard set of email deliverability/health checks, consolidated into a singular intuitive interface and an aggregate health score:

- MX / DNS Lookup
- Blacklist (DNSBL) Monitoring
- SPF / DKIM Checks
- DMARC checks
- MTA-STS validation
- SMTP diagnostics (open relay test + reverse DNS test)
- Aggregate "Email Health Check" (inspired by mxtoolbox.com/emailhealth)

## 3.2 MX / DNS Lookup

Queries a domain's DNS records (MX, A, AAAA, TXT, NS, etc.) to show what mail servers and related infrastructure are configured.

## 3.3 Blacklist Monitoring

Checks whether a domain's sending IP(s) appear on any DNS-based blacklists (e.g., Spamhaus, Barracuda, SORBS) that receiving mail servers consult to filter spam.

This will query DNSBLs including Spamhaus [ZEN](https://www.spamhaus.org/blocklists/zen-blocklist/) (encapsulates their SBL, XBL, and PBL blocklists), [SpamCop](https://www.spamcop.net/bl.shtml), [Uceprotectl3](https://mxtoolbox.com/problem/blacklist/uceprotectl3) (not used by most email providers anymore, but including anyway), [Barracuda](https://www.barracudacentral.org/lookups), [SURBL](https://www.surbl.org/), <https://uribl.com/>.

Spamhaus returns 127.255.255.x once you reach their rate limit, which must be explicitly detected and handled. Spamhaus [DQS](https://www.spamhaus.com/data-access/real-time-dns-blocklists/) (paid) may need to be considered at some point.

## 3.4 SPF / DKIM Check

Validates what servers are authorized to send mail, syntax, as well as the 10-DNS-lookup limit.

DKIM requires querying selector._domainkey.domain.com. Selector is not DNS-discoverable, so a list of common selectors should be maintained for auto-probing in addition to user-supplied selectors.

## 3.5 DMARC Check

Two parts — record/policy validation and aggregate/forensic report ingestion over time. Report ingestion will require an inbound mail pipeline.

This step presumes access to the client domain's DNS records.

## 3.6 MTA-STS Validation

Two parts — the TXT record at mta-sts.domain.com and fetching of the policy file at <https://mta-sts.domain.com/.well-known/mta-sts.txt> (validate mode, MX match, max_age, etc.). This tool will also require the same timeout discipline as the SMTP/blacklist probes.

## 3.7 SMTP Diagnostics

Directly connects to a domain's mail server to test whether it can be abused to relay third-party mail, and whether its sending IP has a properly matching reverse-DNS hostname (both common deliverability/reputation factors).

## 3.8 Email Health Check

An aggregate, unified view of domain health directly inspired by mxtoolbox.com/emailhealth, minus redundant DNS/MX lookup and blacklist checks.

---

# 4. Overall Domain Health Score

## 4.1 Summary

The main dashboard's 0–100 score, backed by a score_history table for trend charts. Built from the core deliverability functions. There is only one score per domain.

Score bands will drive the status color — 90–100 is "healthy" (green), 70–89 is "needs attention" (amber/yellow), below 70 is critical (red).

## 4.2 Metrics & Weights

| Category | Weight | Explanation |
|---|---|---|
| Blacklist status | 20 | Massive delivery impact — listings silently block mail |
| DMARC | 20 | Policy strength matters, not just presence |
| SPF | 10 | Core auth mechanism |
| DKIM | 10 | Core auth mechanism |
| SMTP Diagnostics | 10 | Open-relay/PTR mismatches |
| Email Health Check | 25 | Tests domain-health signals with DNS server configurations |
| MTA-STS | 5 | Important but emerging standard |

---

# 5. DMARC Visualization

## 5.1 Summary

Aggregate reports are periodic rollups and are visualized as a dashboard — volume/pass-rate summary, a 30-day trend chart, and a per-source table.

Forensic reports are individual per-message failure samples and are much more sensitive (contains real message metadata). They get a simple chronological list with redactions, not a chart, since they are much rarer.

Neither report type feeds the overall health domain score (for now).

## 5.2 Features

- **Aggregate Report Dashboard** — summary metric cards (total volume, pass rate, unique sending sources) in plain language. 30-day volume trend chart below stacked by pass/fail, then a per-source breakdown table.
- **Unrecognized Source Detection** — highest-value feature of the aggregate view — cross-reference each report's sending IPs against SPF/DKIM and flag those not accounted for.
- **Source Aggregation** — a report contains many raw records (one per unique source IP + auth-result combination); these need to be grouped by sending source in the backend before display — the table shows one row per source, not one row per raw record.
- **Forensic Report List** — chronological list with one entry per failed message (timestamp, source IP, failure reason, subject line/full headers redacted behind an expand/reveal action). Needs a clear empty state since these are much rarer.
- **Access/Sensitivity** — forensic report detail (subject, headers) is real message metadata from real mail. Treat as sensitive by default — relevant if/when role-based access levels are introduced (technician view vs. client-facing view).

---

# 6. Deployment

## 6.1 Summary

Containerizing each function as workers independently is deferred for the current stage due to the present lack of scalability requirements. Instead, the project is organized as:

- One code repository
- One build
- Multiple processes split where resource/failure profiles differ

## 6.2 Layers

For now, there is one codebase and one image. Docker Compose can run these separate services from one Dockerfile, or even a single container if necessary.

- **API** — HTTP/dashboard data layer, responsive regardless of worker load.
- **Worker: 'checks'** — BullMQ worker(s) for DNS/blacklist/SMTP probing with concurrency limits.
- **Worker: 'report parsing'** — BullMQ worker for DMARC parsing, kept separate from the checks worker since it is potentially CPU-bound.
- **Mail receiver** — an inbound MTA (receives mail reports, decompresses, hands XML to parser)

---

# 7. Anticipated Problems & Open Decisions

## 7.1 Risk Areas

Three major risk areas have been identified:

| Risk | Mitigation |
|---|---|
| Blacklist rate limits | Self-limiting query volume, detecting 127.255.255.x, (potentially) move to paid DQS before hitting thresholds |
| User rate-limiting | Shared rate limiter/priority queue across on-demand and scheduled checks |
| Database storage growth | Raw data retained 30 days, hourly rollups after 30 days, daily rollups after 90 days. DMARC reports follow a separate, lower-volume retention curve. |

## 7.2 Open Decisions

- Multi-tenancy/auth model — internal single-org tool vs. SaaS with strict client isolation (affects Postgres schema)
- Alerting/notification — likely includes email, but could include Teams
- Postgres schema — domains, checks, results, rollups, etc.
- BullMQ job topology

---

# 8. Document Control

## 8.1 Version

| Version | Date | Description | Author |
|---|---|---|---|
| 0.1 | 8-5-2026 | Initial draft | Traxler Consulting |

## 8.2 Document Ownership

Document Owner: Traxler Consulting — App Development Team