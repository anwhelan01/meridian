import type { Company } from "./types";
import type { DcfResult } from "./dcf";
import type { LboResult } from "./lbo";
import type { CompsResult } from "./comps";
import { beat, getEarnings } from "./earnings";
import { fmtMoney, fmtMult, fmtPct, fmtShare, fmtSignedPct } from "@/lib/format";

function rating(upside: number | null) {
  if (upside == null) return "Not rated";
  if (upside > 0.18) return "Overweight";
  if (upside > 0.05) return "Equal-weight, positive skew";
  if (upside > -0.08) return "Equal-weight";
  return "Underweight";
}

export function localResearchNote(
  c: Company,
  dcf: DcfResult,
  comps: CompsResult,
): string {
  const r = rating(dcf.upsideGordon);
  const px = c.price != null ? fmtShare(c.price) : "n.a.";
  const tgt = dcf.perShareGordon != null ? fmtShare(dcf.perShareGordon) : "n.a.";
  const up =
    dcf.upsideGordon != null ? fmtSignedPct(dcf.upsideGordon) : "n.a.";
  return `${c.ticker} — ${r}

Headline. ${c.name} (${c.ticker}) prints ${fmtMoney(c.financials.revenueM)} of ${c.financials.fyLabel} revenue at a ${fmtPct(c.financials.ebitMargin)} EBIT margin. The unlevered DCF (WACC ${fmtPct(dcf.wacc)}, g ${fmtPct(dcf.terminalGrowth)}) lands at ${tgt} versus a spot of ${px} (${up}). Peer median EV/EBITDA is ${fmtMult(comps.median.evEbitda)}.

Thesis. ${c.description} The forward path in the model uses year-one growth of ${fmtPct(dcf.years[0]?.growth ?? 0)} fading to ${fmtPct(dcf.years[4]?.growth ?? 0)}, with EBIT margin held at ${fmtPct(c.dcf.ebitMargin)}. Cash conversion is ${fmtPct(c.financials.fcfM / c.financials.niM)} of net income on the last reported year.

Valuation. Gordon terminal value is ${fmtMoney(dcf.tvGordon)} (${fmtMult(dcf.impliedExitMultiple)} on Y5 EBITDA). Exit-multiple DCF at ${fmtMult(c.dcf.exitEbitdaMultiple)} implies ${dcf.perShareExit != null ? fmtShare(dcf.perShareExit) : "n.a."} per share. Trading comps on EBITDA imply ${comps.impliedShare.ebitda != null ? fmtShare(comps.impliedShare.ebitda) : "n.a."}.

Risks. (1) Margin mean-reversion versus the ${fmtPct(c.dcf.ebitMargin)} steady-state used here. (2) WACC: a 100bp move is in the sensitivity grid. (3) Multiple compression if the peer set rerates. (4) Illustrative inputs — this is a desk snapshot, not a live feed.

Catalysts. Next print versus the Y1 revenue of ${fmtMoney(dcf.years[0]?.revenue ?? 0)}; any change in cash return policy; and, for the private names, a process that would clear the ${fmtMult(c.lbo.entryMultiple)} entry multiple.

Rating. ${r}. Not investment advice. ${c.snapshot}.`;
}

export function localEarningsNote(c: Company, dcf: DcfResult): string {
  const p = getEarnings(c.ticker);
  const revBeat = beat(p.revActualM, p.revEstM);
  const epsBeat =
    p.epsActual != null && p.epsEst != null ? beat(p.epsActual, p.epsEst) : null;
  const r = rating(dcf.upsideGordon);
  const printKind = p.listing === "private" ? "sponsor pack" : "earnings print";

  return `${c.ticker} — ${p.period} ${printKind}

Headline. ${c.name} ${p.listing === "private" ? "sponsor pack" : "reported"} ${p.period} on ${p.reportDate}. Revenue ${fmtMoney(p.revActualM)} vs ${fmtMoney(p.revEstM)} ${revBeat != null ? `(${fmtSignedPct(revBeat)})` : ""}. ${
    p.epsActual != null && p.epsEst != null
      ? `EPS ${p.epsActual.toFixed(2)} vs ${p.epsEst.toFixed(2)} ${epsBeat != null ? `(${fmtSignedPct(epsBeat)})` : ""}.`
      : "No public EPS."
  }

Takeaway. ${p.takeaway}

Guide. ${p.guide}

Model. The desk DCF is unchanged pending a full model update. Implied ${dcf.perShareExit != null ? fmtShare(dcf.perShareExit) : "n.a."} on the exit-multiple case (WACC ${fmtPct(dcf.wacc)}). Rating stays ${r} until the Y1 growth path is rewritten.

Not investment advice. ${c.snapshot}.`;
}

export function localIcMemo(c: Company, lbo: LboResult, dcf: DcfResult): string {
  const rec =
    lbo.irr >= 0.2 && lbo.moic >= 2
      ? "PROCEED"
      : lbo.irr >= 0.15
        ? "PROCEED WITH CONDITIONS"
        : "PASS";
  return `INVESTMENT COMMITTEE MEMORANDUM
${c.name} (${c.ticker}) · ${c.listing === "private" ? "Primary LBO" : "Hypothetical take-private"}

1. Situation
${c.description} Last twelve months: revenue ${fmtMoney(c.financials.revenueM)}, EBITDA ${fmtMoney(c.financials.ebitdaM)} (${fmtPct(c.financials.ebitdaM / c.financials.revenueM)} margin), FCF ${fmtMoney(c.financials.fcfM)}.

2. Entry
Entry EV ${fmtMoney(lbo.entryEv)} at ${fmtMult(lbo.entryEv / lbo.entryEbitda)} LTM EBITDA. Sources: new debt ${fmtMoney(lbo.newDebt)} (${fmtPct(lbo.newDebt / lbo.entryEv)} of EV) and sponsor equity ${fmtMoney(lbo.equityCheck)}. Fees ${fmtMoney(lbo.fees)}.

3. Hold-period plan
Revenue CAGR and EBITDA margin follow the case. Cash sweep retires debt from ${fmtMoney(lbo.newDebt)} to ${fmtMoney(lbo.exitDebt)} by exit. Cumulative FCF ${fmtMoney(lbo.cumulativeFcf)}.

4. Returns
Exit EV ${fmtMoney(lbo.exitEv)} at the assumed exit multiple. Exit equity ${fmtMoney(lbo.exitEquity)}. MOIC ${lbo.moic.toFixed(2)}x. IRR ${fmtPct(lbo.irr)}. DCF cross-check (Gordon EV) ${fmtMoney(dcf.evGordon)}.

5. Risks
Cycle, rate path on floating debt, multiple compression at exit, and labor / contract concentration (relevant for ${c.sector.toLowerCase()}). Model is illustrative.

6. Recommendation
${rec} — hurdle is 20% IRR / 2.0x MOIC on this desk. ${c.snapshot}.`;
}

export function modelSnapshot(c: Company, dcf: DcfResult, lbo: LboResult, comps: CompsResult) {
  const p = getEarnings(c.ticker);
  return {
    ticker: c.ticker,
    name: c.name,
    sector: c.sector,
    listing: c.listing,
    description: c.description,
    price: c.price,
    sharesOutM: c.sharesOutM,
    netDebtM: c.netDebtM,
    fy: c.financials.fyLabel,
    revenueM: c.financials.revenueM,
    ebitdaM: c.financials.ebitdaM,
    ebitMargin: c.financials.ebitMargin,
    fcfM: c.financials.fcfM,
    lastPrint: {
      period: p.period,
      revActualM: p.revActualM,
      revEstM: p.revEstM,
      epsActual: p.epsActual,
      epsEst: p.epsEst,
      takeaway: p.takeaway,
      guide: p.guide,
    },
    dcf: {
      wacc: dcf.wacc,
      g: dcf.terminalGrowth,
      evGordon: dcf.evGordon,
      perShare: dcf.perShareGordon,
      upside: dcf.upsideGordon,
      y1rev: dcf.years[0]?.revenue,
      y5rev: dcf.years[4]?.revenue,
    },
    lbo: {
      entryEv: lbo.entryEv,
      equityCheck: lbo.equityCheck,
      irr: lbo.irr,
      moic: lbo.moic,
    },
    comps: {
      medianEvEbitda: comps.median.evEbitda,
      impliedShare: comps.impliedShare.ebitda,
    },
    disclaimer: c.snapshot,
  };
}
