# Implementation Prompt — Email Health Module (First Draft)

Attached: `Email_Health_Module_Design_Draft.md` — the full design doc for this project. Read it in full before starting; it's the source of truth for scope, the scoring model, and the DMARC visualization requirements.

## Objective

Build a first-draft, runnable implementation of the frontend for this Email Health Module. This pass is explicitly **frontend-first**: the goal is a working UI we can review and iterate on, not a production backend. Most of the feedback on this draft will be about refining the interface — so optimize for a clean, modular UI that's easy to revise quickly, not for backend completeness.

## Scope for this pass

**Build:**
- The main dashboard: overall domain health score (0–100, score bands per Section 4.1 of the design doc), a 30-day score trend chart, and the flat per-category status table (SPF, DKIM, DMARC, Blacklist, MTA-STS, SMTP Diagnostics, Email Health Check).
- The Email Health Check section (web server + DNS server audit results), per Section 3.8.
- The DMARC Visualization views, per Section 5: the aggregate report dashboard (summary metric cards, 30-day volume/pass-rate trend chart, per-source breakdown table, unrecognized-source flagging) and the forensic report list (chronological, redacted-by-default detail, clear empty state).

**Do not build yet:**
- Real DNS/blacklist/SMTP/MTA-STS probing logic, the mail receiver/inbound MTA pipeline, BullMQ workers, or the Postgres schema. These require real infrastructure and aren't needed to validate the interface.
- Auth, multi-tenancy, or alerting — all listed as open decisions in Section 7.2 of the design doc and out of scope here.

Use realistic **mock/sample data** in place of a real backend — structure it to closely mirror what the real API responses will eventually look like (see "Data layer" below), so swapping in the real backend later is a data-source change, not a rewrite.

## Design principles to hold to

These come from earlier design discussion and should guide every screen:

- Serves two audiences at once: a non-technical client should understand "is something wrong?" at a glance; a technician should be able to drill into technical detail from the same screen.
- Plain-language summaries paired with optional technical depth — hover tooltips explaining jargon (e.g., what SPF/DKIM/DMARC are), and expand/click-through for raw detail. Depth should be optional, not forced on the landing view.
- Sleek and uncluttered — avoid MXToolbox's exhaustive, wall-of-checks style on the landing view. Save exhaustive detail (e.g., every individual DNS server audit check) for drill-down.
- One unified score, not competing/parallel scores. Color bands: 90–100 green, 70–89 amber, below 70 red.

## Tech stack

Match the design doc (Section 2): React + TypeScript, Tremor for dashboard/chart components, TanStack Query for data fetching (even against mock data — build a fake async data layer, not static props, so the query layer is real), TanStack Table for the larger result tables.

## Mock data guidance

Include a realistic spread of states, not just the happy path:
- At least one domain scoring in each band (healthy/needs attention/critical).
- At least one category failing or warning, to exercise the color/status system.
- At least one unrecognized sending source in the DMARC aggregate data, to exercise that flagging feature.
- An empty forensic report list for at least one domain, to exercise the empty state.

## Deliverable

A runnable frontend project (component structure, mock data layer, and the views listed above wired together). Flag any place you had to make an assumption or interpret something in the design doc that wasn't fully specified, rather than silently guessing — those are exactly the kinds of things this first draft is meant to surface.