import type { Company, DcfAssumptions } from "./types";

export type StatementYear = {
  label: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  sga: number;
  da: number;
  ebit: number;
  interest: number;
  ebt: number;
  tax: number;
  ni: number;
  capex: number;
  dnwc: number;
  cfo: number;
  cfi: number;
  cff: number;
  deltaCash: number;
  cash: number;
  nwc: number;
  ppe: number;
  debt: number;
  equity: number;
  totalAssets: number;
  totalLiabEq: number;
  balanced: boolean;
};

export type StatementsResult = {
  years: StatementYear[];
};

export function runStatements(c: Company, a: DcfAssumptions): StatementsResult {
  const years: StatementYear[] = [];
  let cash = c.cashM;
  let nwc = c.financials.revenueM * a.nwcPct;
  let ppe = c.financials.ppeM;
  let debt = c.debtM;
  let equity = c.financials.equityBookM;
  let rev = c.financials.revenueM;

  for (let t = 1; t <= 5; t++) {
    const g = a.growth[t - 1] ?? 0.04;
    const prevRev = rev;
    rev = prevRev * (1 + g);
    const cogs = rev * (1 - c.financials.grossMargin);
    const grossProfit = rev - cogs;
    const da = rev * a.daPct;
    const ebit = rev * a.ebitMargin;
    const sga = grossProfit - da - ebit;
    const interest = debt * 0.045;
    const ebt = ebit - interest;
    const tax = Math.max(0, ebt) * a.taxRate;
    const ni = ebt - tax;
    const capex = rev * a.capexPct;
    const nextNwc = rev * a.nwcPct;
    const dnwc = nextNwc - nwc;
    const cfo = ni + da - dnwc;
    const cfi = -capex;
    const cff = 0;
    const deltaCash = cfo + cfi + cff;
    cash += deltaCash;
    nwc = nextNwc;
    ppe = ppe + capex - da;
    equity += ni;
    const totalAssets = cash + nwc + ppe;
    const totalLiabEq = debt + equity;
    years.push({
      label: `Y${t}`,
      revenue: rev,
      cogs,
      grossProfit,
      sga,
      da,
      ebit,
      interest,
      ebt,
      tax,
      ni,
      capex,
      dnwc,
      cfo,
      cfi,
      cff,
      deltaCash,
      cash,
      nwc,
      ppe,
      debt,
      equity,
      totalAssets,
      totalLiabEq,
      balanced: Math.abs(totalAssets - totalLiabEq) < 1,
    });
  }
  return { years };
}
