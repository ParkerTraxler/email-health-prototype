# Assumptions & Interpretations

This first-draft frontend was built from `Initial_Prompt.md` and
`Email_Health_Module_Design_Draft.md`. Both documents are explicit that frontend
design is an open item, so several implementation decisions below are
interpretations rather than direct requirements. Flagging them here per the
prompt's request, rather than silently guessing.

## Project layout

- The app lives in `frontend/` rather than the repo root, to keep the design
  docs and the runnable prototype cleanly separated.

## Scoring

- The design doc's Section 4.2 weight table is used purely as **display
  context** ("this category is worth 20 of 100 points") — the frontend does
  **not** recompute the overall 0-100 score from the category statuses. The
  `score` field on a domain is treated as an opaque value the (mock) API
  hands down, since real weighted aggregation is backend logic that doesn't
  exist yet.

## Tech stack version choices

- **Tremor v3** (`@tremor/react`) only declares a peer dependency on React 18,
  but Vite's current React template scaffolds React 19. Installed with
  `--legacy-peer-deps` rather than downgrading React, since Tremor's
  components work fine in practice under React 19. Worth revisiting once
  Tremor (or a fork/replacement) formally supports React 19.
- **TanStack Table** was pinned to the stable **v8** line. `@tanstack/react-table@latest`
  currently resolves to a brand-new **v9**, which has a materially different,
  sparsely-documented API (`useTable` instead of `useReactTable`, no
  `getCoreRowModel` export, etc.). v8 is what nearly all current TanStack
  Table documentation and examples refer to, so it's the safer choice for a
  first draft meant to be revised quickly.
- "TanStack Table for the larger result tables" (design doc Section 2) was
  interpreted to include the dashboard's **Category Status table** and the
  DMARC **per-source breakdown table**. The DMARC **forensic report view**
  was built as a plain chronological list (no table), matching Section 5.2's
  explicit wording ("get a simple chronological list ... not a chart").

## Navigation / multi-domain

- The design doc doesn't describe how a user moves between domains (domain
  switching is adjacent to the multi-tenancy question left open in Section
  7.2). A minimal dropdown **domain switcher** was added to the sidebar purely
  so the mock data's required spread of states (healthy / needs-attention /
  critical domains) is reachable and demoable — not meant to imply a decision
  on multi-tenancy.
- `/` redirects to the first mock domain's dashboard. There's no real
  login/landing page.
- Navigation was moved to a **left sidebar** (from an earlier top-bar +
  tab-strip layout) per design review feedback, and a **user menu** (avatar,
  name, "Log out") was added at the bottom of the sidebar. This is a **UI
  affordance only** — it toggles local component state, not a real session —
  since auth/multi-tenancy remains an open backend decision (Section 7.2).
- **All Domains overview** — added as the new `/` landing page (a domain-agnostic
  grid of every monitored domain's score/band, linking into each dashboard),
  per design-review feedback asking for a "global view for administrators."
  It reuses the existing `fetchDomains` mock endpoint, so no new API surface
  was needed — just a new page and a route restructure.
- **Basic DNS info on the scorecard** — Section 3.2 ("MX/DNS Lookup") was in
  scope as a *core function* but wasn't called out as its own dashboard panel
  in the original build list. Added a `DnsOverviewCard` (nameservers + MX
  records, each with a status) directly below the score hero row per
  follow-up feedback, sourced from a new `dns` field on the mock `Domain`
  type. This is a quick-glance summary, deliberately separate from the more
  exhaustive per-check drill-down on the Email Health Check page.
- **Dark mode** — implemented as a manual toggle (persisted to
  `localStorage`, defaulting to the OS preference on first visit) rather than
  following the OS preference live. This was a deliberate choice: Tremor's
  components already ship `dark:` variants keyed off Tailwind's `class`
  strategy, and a manual toggle avoids the app silently flipping appearance
  out from under a user mid-session if their OS theme changes.

## Email Health Check (Section 3.8)

- The design doc names the feature and says it covers "web server + DNS
  server audit results," inspired by mxtoolbox.com/emailhealth, but doesn't
  enumerate specific checks. The following were invented as representative,
  plausible checks for a first draft:
  - **Web Server**: HTTPS enforced, valid SSL certificate, modern-TLS-only,
    HSTS header present, security headers present.
  - **DNS Server**: nameserver consistency, SOA record valid, glue records
    present, zone transfer (AXFR) restricted, DNSSEC enabled, nameserver
    diversity.
  - These are illustrative placeholders for whatever the real probing logic
    ends up checking — the important thing validated here is the **grouping
    and drill-down UI pattern**, not the specific check list.

## DMARC visualization

- **Unrecognized source detection** (Section 5.2) is modeled as a precomputed
  boolean (`isUnrecognized`) on each mock source row, standing in for the
  backend's real SPF/DKIM cross-reference logic. The frontend only visualizes
  the flag.
- **Forensic report redaction** is implemented as a client-side "reveal /
  hide" toggle per entry, redacted by default. This is a **UI affordance**
  only — the mock API already returns full (fake) message metadata to the
  client. Section 5.2 flags real role-based access control (technician vs.
  client-facing view) as a future decision; this draft doesn't implement any
  actual access control, since that depends on the still-open
  multi-tenancy/auth decision (Section 7.2).

## Adding a domain

- **Entry point** — a new `/domains/new` page (`AddDomainPage`), reached via
  an "Add Domain" button on the All Domains page. It sits alongside
  `AllDomainsPage` under the root layout route (no `domainId` in scope yet),
  not nested under `/domains/:domainId`.
- **Form fields** — the design doc doesn't enumerate what an admin enters
  when onboarding a domain, so this was kept to the minimum the backend
  actually needs to start monitoring: the domain name (validated as a
  hostname, checked client-side against existing domains for duplicates),
  plus an optional list of DKIM selectors. The selector field isn't
  invented — Section 3.4 explicitly calls out that selectors aren't
  DNS-discoverable and that "a list of common selectors should be
  maintained for auto-probing **in addition to user-supplied selectors**,"
  so this is the one piece of real per-domain config the design doc asks
  for. It's stored as an optional `dkimSelectors` field on `Domain`.
- **Post-add state** — a newly added domain has no check results yet, so it's
  seeded with every category at `status: 'unknown'`, an empty DNS overview,
  and `score: 0`. Rather than let the existing 90/70 score-band thresholds
  (Section 4.1) paint a just-added domain red as "Critical" — which would be
  actively misleading — the dashboard hero and the All Domains card both
  special-case this "pending first check" state (via `isPendingFirstCheck`
  in `types/domain.ts`) to show a neutral "Pending first check" badge and
  suppress the score/last-checked copy instead. This is presentation-only;
  it doesn't add a fourth score band to the Section 4.1 model.
- **No real backend** — "adding" a domain pushes into the same in-memory
  mock array the rest of the app reads from (`data/domains.ts`), so it does
  not survive a full page reload. There's no actual check-scheduling; a
  real implementation would enqueue the first BullMQ check job here.

## Visual system

- Tremor v3 has no built-in generic hover-tooltip component, so a small
  custom `InfoTooltip` was built for the "hover to explain jargon" requirement.
- The 90/70 score-band color rule (Section 4.1) is defined for the *overall*
  domain score. The same green/amber/red vocabulary was reused for individual
  category and Email-Health-Check-item statuses (pass/warn/fail) for visual
  consistency across the app, even though the design doc only specifies bands
  for the single overall score.
- Tremor's chart/badge color props construct Tailwind class names dynamically
  at runtime (e.g. `` `fill-${color}-500` ``), which Tailwind's static content
  scanner can't detect from source. A safelist was added in
  `tailwind.config.js` covering the color palette this app actually uses.

## Mock data

- All mock data (score histories, DMARC trends) is generated with a small
  seeded PRNG for deterministic-but-varied 30-day series, rather than using
  `Math.random()`, so the UI looks the same on every reload during review.
