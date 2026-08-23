import type { Company, CompRow } from "./types";

export type CompStats = {
  row: CompRow;
  evSales: number;
  evEbitda: number;
  evEbit: number;
  pe: number;
  ebitdaMargin: number;
  isSubject: boolean;
};

export type CompsResult = {
  rows: CompStats[];
  peers: CompStats[];
  median: { evSales: number; evEbitda: number; evEbit: number; pe: number };
  impliedEv: { sales: number; ebitda: number; ebit: number };
  impliedEquity: { sales: number; ebitda: number; ebit: number };
  impliedShare: {
    sales: number | null;
    ebitda: number | null;
    ebit: number | null;
  };
};

function median(values: number[]) {
  const v = values.filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
  if (!v.length) return NaN;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid]! : (v[mid - 1]! + v[mid]!) / 2;
}

export function rowMultiples(row: CompRow): Omit<CompStats, "row" | "isSubject"> {
  return {
    evSales: row.revenueM > 0 ? row.evM / row.revenueM : NaN,
    evEbitda: row.ebitdaM > 0 ? row.evM / row.ebitdaM : NaN,
    evEbit: row.ebitM > 0 ? row.evM / row.ebitM : NaN,
    pe: row.niM > 0 ? row.mktCapM / row.niM : NaN,
    ebitdaMargin: row.revenueM > 0 ? row.ebitdaM / row.revenueM : NaN,
  };
}

export function runComps(c: Company): CompsResult {
  const rows: CompStats[] = c.peers.map((row) => ({
    row,
    ...rowMultiples(row),
    isSubject: row.ticker === c.ticker,
  }));
  const peers = rows.filter((r) => !r.isSubject);
  const med = {
    evSales: median(peers.map((p) => p.evSales)),
    evEbitda: median(peers.map((p) => p.evEbitda)),
    evEbit: median(peers.map((p) => p.evEbit)),
    pe: median(peers.map((p) => p.pe)),
  };
  const impliedEv = {
    sales: med.evSales * c.financials.revenueM,
    ebitda: med.evEbitda * c.financials.ebitdaM,
    ebit: med.evEbit * c.financials.ebitM,
  };
  const toEq = (ev: number) => ev - c.netDebtM;
  const toSh = (eq: number) => (c.sharesOutM > 0 ? eq / c.sharesOutM : null);
  const impliedEquity = {
    sales: toEq(impliedEv.sales),
    ebitda: toEq(impliedEv.ebitda),
    ebit: toEq(impliedEv.ebit),
  };
  return {
    rows,
    peers,
    median: med,
    impliedEv,
    impliedEquity,
    impliedShare: {
      sales: toSh(impliedEquity.sales),
      ebitda: toSh(impliedEquity.ebitda),
      ebit: toSh(impliedEquity.ebit),
    },
  };
}
