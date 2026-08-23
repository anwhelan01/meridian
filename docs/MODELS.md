# Models

All money figures in the engine are **millions of USD** unless a field is per-share. Percentages in the UI are displayed ×100; the store keeps decimals.

Source: [`src/lib/finance/`](../src/lib/finance/).

## DCF — `dcf.ts`

Five-year unlevered DCF. Year *t* revenue is last reported × the cumulative growth path.

```
Revenue_t  = Revenue_{t-1} × (1 + g_t)
EBIT_t     = Revenue_t × ebitMargin
D&A_t      = Revenue_t × daPct
EBITDA_t   = EBIT_t + D&A_t
NOPAT_t    = EBIT_t × (1 − taxRate)
Capex_t    = Revenue_t × capexPct
ΔNWC_t     = (Revenue_t − Revenue_{t-1}) × nwcPct
FCFF_t     = NOPAT_t + D&A_t − Capex_t − ΔNWC_t
DF_t       = 1 / (1 + WACC)^t
```

Two terminal values at t = 5:

| Method | Formula | Used when |
| --- | --- | --- |
| **Gordon** | `FCFF_5 × (1 + g) / (WACC − g)` | `WACC > g + 40bp` |
| **Exit multiple** | `EBITDA_5 × exitMultiple` | Always computed; Gordon falls back to this if WACC ≈ g |

```
EV      = Σ PV(FCFF) + PV(TV)
Equity  = EV − netDebt
/share  = Equity / sharesOut        (null if private / no shares)
Upside  = /share ÷ spot − 1         (null if no spot)
```

Sensitivity is a 5×5 grid: WACC and g each stepped −100 / −50 / 0 / +50 / +100 bp around the case. Cells where WACC ≤ g + 40bp print `n.m.` The mid cell is the case.

Football field (per share): Gordon ±8%, exit-multiple ±10%, trading-comps EV/EBITDA ±10%, spot, current EV/share.

## LBO — `lbo.ts`

Entry is on LTM EBITDA, not a traded price.

```
Entry EV     = LTM EBITDA × entryMultiple
Fees         = 2% of Entry EV
New debt     = Entry EV × debtPct
Equity check = Entry EV + Fees − New debt
```

Hold is 3–7 years (rounded). Each year:

```
Revenue_t  = LTM revenue × (1 + revCAGR)^t
EBITDA_t   = Revenue_t × ebitdaMargin
Interest_t = opening debt × debtRate
Tax_t      = max(0, EBITDA − interest) × taxRate
FCF_t      = (EBITDA − interest − tax) × fcfConversion
Paydown_t  = min(debt, max(0, FCF))     # cash sweep, no distribution
```

Exit:

```
Exit EV     = Year-N EBITDA × exitMultiple
Exit equity = max(0, Exit EV − remaining debt)
MOIC        = Exit equity / Equity check
IRR         = MOIC^(1/N) − 1
```

IRR here is **equity-in / equity-out**. Intermediate FCF retires debt; it is not a sponsor dividend. Sources always equal uses (debt + equity = purchase EV + fees).

Listed names are flagged as a hypothetical take-private.

## Comps — `comps.ts`

Subject is highlighted and **excluded** from the median.

```
EV/Sales    = EV / revenue
EV/EBITDA   = EV / EBITDA
EV/EBIT     = EV / EBIT
P/E         = market cap / net income
Implied EV  = peer-median multiple × subject statistic
Implied eq  = Implied EV − netDebt
Implied /sh = Implied eq / sharesOut
```

Medians ignore non-positive inputs.

## Three-statement — `statements.ts`

Same growth, EBIT margin, tax, D&A%, capex%, NWC% as the DCF. Debt is held constant. Cash is the residual.

```
COGS       = Revenue × (1 − grossMargin)
SG&A plug  = Gross profit − D&A − EBIT
Interest   = Debt × 4.5%
NI         = (EBIT − interest) − tax
CFO        = NI + D&A − ΔNWC
CFI        = −capex
Δ cash     = CFO + CFI
PPE        = PPE + capex − D&A
Equity     = Equity + NI
```

The balance-sheet check (`assets` vs `debt + equity`) is an identity residual, not a three-way plug. Use the DCF for valuation.

## Merger — `merger.ts`

```
Offer /sh      = target spot × (1 + premium)     # or LBO entry EV − net debt if private
Consideration  = Offer × target shares
Cash portion   = Consideration × cashPct
Stock portion  = Consideration − cash
New shares     = Stock portion / acquirer price
Synergy NI     = (rev synergies + cost synergies) × (1 − tax)
Extra interest = Cash portion × debtRate × (1 − tax)
Combined NI    = acquirer NI + target NI + synergy NI − extra interest
Combined EPS   = Combined NI / (acquirer shares + new shares)
Accretion      = Combined EPS / stand-alone EPS − 1
```

Cost synergies are **savings** (positive). A 100% cash deal issues no new shares.

## Notes — `notes.ts`

Local drafts are templates over the live snapshot (DCF, LBO, comps, last print). They do not invent financials.

- **Initiation** — rating from Gordon upside: >18% Overweight, >5% Equal-weight positive skew, >−8% Equal-weight, else Underweight.
- **Earnings** — last print vs street, takeaway, guide. Model unchanged until you rewrite Y1 growth.
- **IC memo** — PROCEED if IRR ≥ 20% and MOIC ≥ 2.0×; PROCEED WITH CONDITIONS if IRR ≥ 15%; else PASS.

“Rewrite with Grok” is user-initiated, one pass, `grok-4.5`, figures-only system prompt. No key → the button errors and the local note stays.

## KYC / GL / NAV — `kyc.ts`, `ops.ts`

KYC verdict is the worst flag: any `block` → do not onboard; else any `review` → review; else clear.

```
GL break = admin − GP
NAV LP   = GP NAV + sum(adjustments)
```

Open GL items are `status === "open"`. Waived items stay on the pack with the IC paper date.

## Persistence

[`src/lib/store.ts`](../src/lib/store.ts) — Zustand + `persist`, key `meridian.desk.v1`, `skipHydration` then `rehydrate()` on mount (SSR-safe). Stores per-ticker DCF/LBO assumptions, notes, and the merger pair.
