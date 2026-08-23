import type { Company, LboAssumptions } from "./types";

export type LboYear = {
  year: number;
  revenue: number;
  ebitda: number;
  interest: number;
  tax: number;
  fcf: number;
  paydown: number;
  debt: number;
  netDebt: number;
};

export type LboResult = {
  entryEbitda: number;
  entryEv: number;
  fees: number;
  newDebt: number;
  equityCheck: number;
  years: LboYear[];
  exitEbitda: number;
  exitEv: number;
  exitDebt: number;
  exitEquity: number;
  moic: number;
  irr: number;
  cumulativeFcf: number;
  sources: { label: string; value: number }[];
  uses: { label: string; value: number }[];
};

export function runLbo(c: Company, a: LboAssumptions): LboResult {
  const n = Math.max(3, Math.min(7, Math.round(a.holdYears)));
  const entryEbitda = c.financials.ebitdaM;
  const entryEv = entryEbitda * a.entryMultiple;
  const fees = entryEv * 0.02;
  const newDebt = entryEv * a.debtPct;
  const equityCheck = entryEv + fees - newDebt;
  const openingRev = c.financials.revenueM;

  const years: LboYear[] = [];
  let debt = newDebt;
  let rev = openingRev;
  let cumulativeFcf = 0;

  for (let t = 1; t <= n; t++) {
    rev = openingRev * (1 + a.revenueCagr) ** t;
    const ebitda = rev * a.ebitdaMargin;
    const interest = debt * a.debtRate;
    const ebt = Math.max(0, ebitda - interest);
    const tax = ebt * a.taxRate;
    const fcf = (ebitda - interest - tax) * a.fcfConversion;
    const paydown = Math.min(debt, Math.max(0, fcf));
    debt = Math.max(0, debt - paydown);
    cumulativeFcf += fcf;
    years.push({
      year: t,
      revenue: rev,
      ebitda,
      interest,
      tax,
      fcf,
      paydown,
      debt,
      netDebt: debt,
    });
  }

  const last = years[years.length - 1]!;
  const exitEbitda = last.ebitda;
  const exitEv = exitEbitda * a.exitMultiple;
  const exitDebt = last.debt;
  const exitEquity = Math.max(0, exitEv - exitDebt);
  const moic = equityCheck > 0 ? exitEquity / equityCheck : 0;
  const irr = moic > 0 ? moic ** (1 / n) - 1 : 0;

  return {
    entryEbitda,
    entryEv,
    fees,
    newDebt,
    equityCheck,
    years,
    exitEbitda,
    exitEv,
    exitDebt,
    exitEquity,
    moic,
    irr,
    cumulativeFcf,
    sources: [
      { label: "New debt", value: newDebt },
      { label: "Sponsor equity", value: equityCheck },
    ],
    uses: [
      { label: "Purchase EV", value: entryEv },
      { label: "Transaction fees", value: fees },
    ],
  };
}
