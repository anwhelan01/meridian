# Data

Illustrative close **21 Aug 2026**. Not a live feed. Replace before you use a cell.

Universe: [`src/lib/finance/universe.ts`](../src/lib/finance/universe.ts).
Prints: [`earnings.ts`](../src/lib/finance/earnings.ts).
Buyers / CIM: [`deal.ts`](../src/lib/finance/deal.ts).
KYC: [`kyc.ts`](../src/lib/finance/kyc.ts).
GL / NAV: [`ops.ts`](../src/lib/finance/ops.ts).

## Names

| Ticker | Listing | Sector | Role on the desk |
| --- | --- | --- | --- |
| NVDA | Public | Semiconductors | Default coverage name. Beat-and-raise print. |
| AAPL | Public | Consumer tech | Quality / low-WACC DCF. |
| MSFT | Public | Software | Default acquirer (Microsoft / Adobe). |
| COST | Public | Retail | Membership model, thin merchandise margin. |
| ADBE | Public | Software | Missed print. Software LBO / CIM teaching case. |
| CAT | Public | Industrials | Cycle. Acquirer for Harborline. |
| SBUX | Public | Restaurants | Turnaround; US traffic still down. |
| HBL | **Private** | Transportation | Portco: LBO, CIM, buyer list, KYC, GL, NAV. |

Each name carries: price (null if private), shares, cash / debt / net debt, FY P&L and FCF, DCF path (5 growth rates, WACC, g, exit multiple), LBO case, and a peer set.

Net debt is cash-positive for several mega-caps (negative net debt). Equity value = EV − netDebt, so a cash pile lifts equity value.

## Earnings prints

Used on Coverage (Print column), the company band, and Research → Earnings.

| Ticker | Period | Versus street (revenue) |
| --- | --- | --- |
| NVDA | Q2 FY27 | Beat |
| AAPL | Q3 FY26 | Slight beat |
| MSFT | Q4 FY26 | Beat (Azure) |
| COST | Q4 FY26 | Beat (fees / traffic) |
| ADBE | Q3 FY26 | **Miss** — net new ARR light, FY cut |
| CAT | Q2 2026 | Miss (OE); services held |
| SBUX | Q3 FY26 | Miss (US traffic) |
| HBL | FY2025 pack | Beat budget (private — no EPS) |

Beat = actual / estimate − 1.

## Merger presets

| Pair | Use |
| --- | --- |
| Microsoft / Adobe | Large-cap software, antitrust as the binding constraint. |
| Caterpillar / Harborline | Strategic + private target. CIM and buyer list are written for HBL. |
| Costco / Starbucks | Teaching case; culture / overlap. |
| Apple / Adobe | Size-of-ticket thought experiment. |

Buyer lists mix strategic and financial with a high / medium / low likelihood. Harborline’s list is the live one (XPO, ODFL, CHRW, Northwind IV, Advent, Blackstone Infra). Adobe’s is a take-private screen (Thoma Bravo, Silver Lake, Vista, Microsoft). Mega-caps that are not in a process get a short “no credible strategic” note.

## Ops packs

### KYC counterparties

| Id | Name | Verdict | Why |
| --- | --- | --- | --- |
| harborline | Harborline Logistics LLC | **Clear** | COI, UBO, sanctions, SoW all clean. |
| northwind | Northwind Capital Partners LP | **Review** | PEP-adjacent GP member; feeder alias needs a second pass. |
| vesper | Vesper Trade GmbH | **Block** | Lapsed licence, sectoral-sanctions ID on an 18% holder, nominee UBO. |
| ellison | M. Ellison Family Office | **Clear** | ID, SoW, PEP, sanctions clean. |

Flags are a desk checklist, not a live OFAC feed.

### GL / NAV

Two packs:

1. **Harborline portco — Jul 2026.** Open items: lockbox cash T+2 ($1.3m), union overtime accrual ($0.7m), CAD FX unmarked in the GP pack ($1.1m). LP NAV = GP NAV + those marks.
2. **Northwind IV — Q2 2026.** Open: Harborline mark $2.5m below GP; carry policy (deal-by-deal vs whole-fund) $6.4m. One waived AML alias (2011 feeder), IC paper 14 May 2026.

## What is hard-coded on purpose

- No market-data API. The close does not move.
- No filings parser. Earnings takeaways are desk copy.
- No sanctions API. KYC flags are authored.
- No GP portal. GL/NAV lines are authored so the recon math is testable.

To put a real name on the blotter, add a `Company` in `universe.ts`, a print in `earnings.ts`, and peers. Keep the same units (millions, decimals).
