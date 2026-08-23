import type { Company, DcfAssumptions } from "./types";
import { enterpriseValueM } from "./universe";

export type DcfYear = {
  year: number;
  label: string;
  revenue: number;
  growth: number;
  ebit: number;
  ebitda: number;
  nopat: number;
  da: number;
  capex: number;
  dnwc: number;
  fcff: number;
  discountFactor: number;
  pvFcff: number;
};

export type DcfResult = {
  years: DcfYear[];
  tvGordon: number;
  tvExit: number;
  pvTvGordon: number;
  pvTvExit: number;
  pvFcff: number;
  evGordon: number;
  evExit: number;
  equityGordon: number;
  equityExit: number;
  perShareGordon: number | null;
  perShareExit: number | null;
  upsideGordon: number | null;
  upsideExit: number | null;
  impliedExitMultiple: number;
  wacc: number;
  terminalGrowth: number;
  ltmEbitda: number;
  ntmEbitda: number;
  sensitivity: { wacc: number; g: number; perShare: number | null }[];
  waccAxis: number[];
  gAxis: number[];
};

function df(wacc: number, t: number) {
  return 1 / (1 + wacc) ** t;
}

function buildYears(c: Company, a: DcfAssumptions): DcfYear[] {
  const years: DcfYear[] = [];
  let rev = c.financials.revenueM;
  for (let t = 1; t <= 5; t++) {
    const g = a.growth[t - 1] ?? a.growth[a.growth.length - 1] ?? 0.04;
    const prev = rev;
    rev = prev * (1 + g);
    const ebit = rev * a.ebitMargin;
    const da = rev * a.daPct;
    const ebitda = ebit + da;
    const nopat = ebit * (1 - a.taxRate);
    const capex = rev * a.capexPct;
    const dnwc = (rev - prev) * a.nwcPct;
    const fcff = nopat + da - capex - dnwc;
    const discountFactor = df(a.wacc, t);
    years.push({
      year: t,
      label: `Y${t}`,
      revenue: rev,
      growth: g,
      ebit,
      ebitda,
      nopat,
      da,
      capex,
      dnwc,
      fcff,
      discountFactor,
      pvFcff: fcff * discountFactor,
    });
  }
  return years;
}

function gordonTv(lastFcff: number, g: number, wacc: number) {
  if (wacc <= g + 0.004) return null;
  return (lastFcff * (1 + g)) / (wacc - g);
}

function perShare(equityM: number, sharesOutM: number): number | null {
  if (sharesOutM <= 0) return null;
  return equityM / sharesOutM;
}

export function runDcf(c: Company, a: DcfAssumptions): DcfResult {
  const years = buildYears(c, a);
  const last = years[years.length - 1]!;
  const pvFcff = years.reduce((s, y) => s + y.pvFcff, 0);
  const dfN = df(a.wacc, 5);

  const gTv = gordonTv(last.fcff, a.terminalGrowth, a.wacc);
  const tvGordon = gTv ?? last.ebitda * a.exitMultiple;
  const tvExit = last.ebitda * a.exitMultiple;
  const pvTvGordon = tvGordon * dfN;
  const pvTvExit = tvExit * dfN;

  const evGordon = pvFcff + pvTvGordon;
  const evExit = pvFcff + pvTvExit;
  const equityGordon = evGordon - c.netDebtM;
  const equityExit = evExit - c.netDebtM;
  const psG = perShare(equityGordon, c.sharesOutM);
  const psE = perShare(equityExit, c.sharesOutM);

  const waccAxis = [-0.01, -0.005, 0, 0.005, 0.01].map((d) =>
    Math.max(0.04, a.wacc + d),
  );
  const gAxis = [-0.01, -0.005, 0, 0.005, 0.01].map((d) =>
    Math.max(0, a.terminalGrowth + d),
  );

  const sensitivity: DcfResult["sensitivity"] = [];
  for (const w of waccAxis) {
    for (const g of gAxis) {
      const tv = gordonTv(last.fcff, g, w);
      if (tv == null) {
        sensitivity.push({ wacc: w, g, perShare: null });
        continue;
      }
      const ev = pvFcffRecalc(years, w) + tv * df(w, 5);
      const equity = ev - c.netDebtM;
      sensitivity.push({
        wacc: w,
        g,
        perShare: perShare(equity, c.sharesOutM),
      });
    }
  }

  const upside = (ps: number | null) =>
    ps != null && c.price != null && c.price > 0 ? ps / c.price - 1 : null;

  return {
    years,
    tvGordon,
    tvExit,
    pvTvGordon,
    pvTvExit,
    pvFcff,
    evGordon,
    evExit,
    equityGordon,
    equityExit,
    perShareGordon: psG,
    perShareExit: psE,
    upsideGordon: upside(psG),
    upsideExit: upside(psE),
    impliedExitMultiple: last.ebitda > 0 ? tvGordon / last.ebitda : NaN,
    wacc: a.wacc,
    terminalGrowth: a.terminalGrowth,
    ltmEbitda: c.financials.ebitdaM,
    ntmEbitda: years[0]!.ebitda,
    sensitivity,
    waccAxis,
    gAxis,
  };
}

function pvFcffRecalc(years: DcfYear[], wacc: number) {
  return years.reduce((s, y) => s + y.fcff * df(wacc, y.year), 0);
}

export function footballField(c: Company, dcf: DcfResult, compsEvEbitda: number) {
  const share = (ev: number) =>
    c.sharesOutM > 0 ? (ev - c.netDebtM) / c.sharesOutM : null;
  const tradingEv = compsEvEbitda * c.financials.ebitdaM;
  const currentEv = enterpriseValueM(c);
  return [
    {
      label: "DCF · Gordon",
      low: share(dcf.evGordon * 0.92),
      mid: share(dcf.evGordon),
      high: share(dcf.evGordon * 1.08),
    },
    {
      label: "DCF · Exit multiple",
      low: share(dcf.evExit * 0.9),
      mid: share(dcf.evExit),
      high: share(dcf.evExit * 1.1),
    },
    {
      label: "Trading comps",
      low: share(tradingEv * 0.9),
      mid: share(tradingEv),
      high: share(tradingEv * 1.1),
    },
    {
      label: "Spot",
      low: c.price,
      mid: c.price,
      high: c.price,
    },
    {
      label: "Current EV / sh",
      low: currentEv != null ? share(currentEv) : null,
      mid: currentEv != null ? share(currentEv) : null,
      high: currentEv != null ? share(currentEv) : null,
    },
  ];
}
