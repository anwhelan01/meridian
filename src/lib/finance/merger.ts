import type { Company } from "./types";

export type MergerAssumptions = {
  premium: number;
  cashPct: number;
  synRev: number;
  synCost: number;
  debtRate: number;
  taxRate: number;
};

export type MergerResult = {
  offerPrice: number | null;
  equityValue: number;
  consideration: number;
  cashPortion: number;
  stockPortion: number;
  newShares: number;
  synergyNi: number;
  extraInterest: number;
  combinedNi: number;
  standAloneEps: number | null;
  combinedEps: number | null;
  accretion: number | null;
  combinedEv: number;
};

export function defaultMergerAssumptions(): MergerAssumptions {
  return {
    premium: 0.2,
    cashPct: 0.4,
    synRev: 0,
    synCost: 800,
    debtRate: 0.055,
    taxRate: 0.2,
  };
}

export function runMerger(
  acquirer: Company,
  target: Company,
  a: MergerAssumptions,
): MergerResult {
  const offerPrice =
    target.price != null ? target.price * (1 + a.premium) : null;
  const targetEquity =
    offerPrice != null
      ? offerPrice * target.sharesOutM
      : target.financials.ebitdaM * target.lbo.entryMultiple - target.netDebtM;
  const cashPortion = targetEquity * a.cashPct;
  const stockPortion = targetEquity - cashPortion;
  const acqPrice = acquirer.price ?? 1;
  const newShares = acqPrice > 0 ? stockPortion / acqPrice : 0;
  const synergyNi = (a.synRev + a.synCost) * (1 - a.taxRate);
  const extraInterest = cashPortion * a.debtRate * (1 - a.taxRate);
  const combinedNi =
    acquirer.financials.niM + target.financials.niM + synergyNi - extraInterest;
  const standAloneEps =
    acquirer.sharesOutM > 0
      ? acquirer.financials.niM / acquirer.sharesOutM
      : null;
  const combinedShares = acquirer.sharesOutM + newShares;
  const combinedEps =
    combinedShares > 0 ? combinedNi / combinedShares : null;
  const accretion =
    standAloneEps != null && combinedEps != null && standAloneEps !== 0
      ? combinedEps / standAloneEps - 1
      : null;

  const acqEv =
    (acquirer.price != null
      ? acquirer.price * acquirer.sharesOutM
      : acquirer.financials.ebitdaM * acquirer.lbo.entryMultiple) +
    acquirer.netDebtM;
  const tgtEv = targetEquity + target.netDebtM;

  return {
    offerPrice,
    equityValue: targetEquity,
    consideration: targetEquity,
    cashPortion,
    stockPortion,
    newShares,
    synergyNi,
    extraInterest,
    combinedNi,
    standAloneEps,
    combinedEps,
    accretion,
    combinedEv: acqEv + tgtEv,
  };
}
