# Architecture

TanStack Start (React 19) + Vite + Tailwind v4 + Zustand. Auth and the database are **off**. The desk is a client model with one optional server function.

```
src/
  routes/index.tsx          search: { t, desk }
  components/shell.tsx      blotter, tabs, company band
  components/desk/*         one surface per desk
  components/command-palette.tsx
  lib/finance/*             pure model code + authored data
  lib/store.ts              assumptions, notes, merger pair
  lib/draft-ai.ts           createServerFn → xAI (user-initiated)
  lib/format.ts             $ / % / multiple / ingestPct
```

## Routing

Single route `/`. Search params:

- `t` — ticker, uppercased, must be in the universe (else NVDA).
- `desk` — one of `coverage | dcf | lbo | comps | statements | merger | research | ic | kyc`.

Changing a name or a tab is a navigation, so the URL is shareable (`/?t=HBL&desk=lbo`).

## Model pipeline

```
getCompany(ticker)
  → useAssumptions(ticker)     # store, else file defaults
  → runDcf / runLbo / runComps / runStatements
```

[`use-model.ts`](../src/lib/finance/use-model.ts) memoises that bundle per ticker. Desks read it; they do not re-derive FCFF.

Finance modules are framework-free. Ops / KYC / earnings tests run under `node --experimental-strip-types` with `.ts` extensions. DCF/LBO/merger are exercised through the UI and `tsc`.

## State

Zustand persist, key `meridian.desk.v1`:

- `assumptions[ticker]` — DCF + LBO case
- `notes[kind:ticker]` — local or Grok draft
- `merger` — `{ acquirer, target }`

`skipHydration: true` + `rehydrate()` in a `useEffect` so SSR does not fight localStorage.

## AI

[`draft-ai.ts`](../src/lib/draft-ai.ts) is the only server call. POST, user click, `max_tokens: 1400`, snapshot JSON only. `XAI_API_KEY` is server-side. Missing key returns `{ ok: false }` — the local note stays on the blotter.

## Formatting

[`format.ts`](../src/lib/format.ts): millions → `$12.4bn` / `$312m` / `$840k`. `ingestPct` treats `12` as 12% and `0.12` as 12% so a user can type either.

## Platform notes

This tree also contains Grok App Builder wiring (PWA injector, preview host bridge, auth helpers that are unused, PGLite). The desk does not import `@/lib/db` and does not mount auth routes. Do not add `og:*` tags to `__root.tsx` — the injector owns those.

Tests: `src/lib/finance/finance.test.ts` (KYC verdicts, earnings beat, GL/NAV identity, Harborline CIM).
