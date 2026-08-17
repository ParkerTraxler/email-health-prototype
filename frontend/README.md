# Email Health Module — Frontend (First Draft)

A first-draft, runnable frontend for the Email Health Module, built against **mock data** per
[Initial_Prompt.md](../Initial_Prompt.md) and [Email_Health_Module_Design_Draft.md](../Email_Health_Module_Design_Draft.md).
See [../ASSUMPTIONS.md](../ASSUMPTIONS.md) for a list of interpretations/assumptions made where the design
doc didn't fully specify frontend behavior.

## Stack

React + TypeScript (Vite), [Tremor](https://tremor.so) for dashboard/chart components, TanStack Query for
data fetching, TanStack Table for the category-status and DMARC source tables, React Router for navigation,
Tailwind CSS (required by Tremor).

## Running it

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build
```

## Structure

- `src/types/` — domain types that mirror the shape the real API is expected to eventually return.
- `src/data/` — hand-written mock data (3 sample domains spanning healthy/needs-attention/critical bands).
- `src/api/` — a fake network layer (`simulateNetwork`) that adds artificial latency; this is the only
  layer that should need to change when a real backend exists.
- `src/hooks/` — TanStack Query hooks wrapping the fake API.
- `src/components/` — presentational components, grouped by feature area (`dashboard/`, `healthCheck/`,
  `dmarc/`, `layout/`, `common/`).
- `src/pages/` — one component per route.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
