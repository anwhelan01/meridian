export type EarningsPrint = {
  ticker: string;
  period: string;
  reportDate: string;
  revActualM: number;
  revEstM: number;
  epsActual: number | null;
  epsEst: number | null;
  guide: string;
  takeaway: string;
  listing: "public" | "private";
};

export const EARNINGS: Record<string, EarningsPrint> = {
  NVDA: {
    ticker: "NVDA",
    period: "Q2 FY27",
    reportDate: "27 Aug 2026",
    revActualM: 46700,
    revEstM: 45200,
    epsActual: 1.08,
    epsEst: 1.01,
    guide: "Q3 revenue $49.0bn vs $47.8bn street. Data-center called out as still supply-constrained.",
    takeaway: "Beat and raise. Inference mix lifted gross margin; China residual is the only miss versus the internal plan.",
    listing: "public",
  },
  AAPL: {
    ticker: "AAPL",
    period: "Q3 FY26",
    reportDate: "31 Jul 2026",
    revActualM: 94800,
    revEstM: 94100,
    epsActual: 1.64,
    epsEst: 1.61,
    guide: "September quarter revenue $99–102bn. Services growth held at low-double-digits.",
    takeaway: "iPhone units in-line; Services and Wearables carried the print. China units still the open question into the launch.",
    listing: "public",
  },
  MSFT: {
    ticker: "MSFT",
    period: "Q4 FY26",
    reportDate: "30 Jul 2026",
    revActualM: 76400,
    revEstM: 74800,
    epsActual: 3.48,
    epsEst: 3.39,
    guide: "Azure growth 34% cc. Capex reiterated — no cut, no raise.",
    takeaway: "Cloud and Copilot seats beat. Office commercial was the quiet driver. Capex cadence is the debate, not demand.",
    listing: "public",
  },
  COST: {
    ticker: "COST",
    period: "Q4 FY26",
    reportDate: "24 Sep 2026",
    revActualM: 79400,
    revEstM: 78100,
    epsActual: 5.42,
    epsEst: 5.28,
    guide: "Membership fee income +11%. Renewal 90.4% US/Canada.",
    takeaway: "Traffic and fee income did the work. Merchandise margin still thin; the membership flywheel is the model.",
    listing: "public",
  },
  ADBE: {
    ticker: "ADBE",
    period: "Q3 FY26",
    reportDate: "11 Sep 2026",
    revActualM: 5980,
    revEstM: 6120,
    epsActual: 4.72,
    epsEst: 4.91,
    guide: "FY26 revenue cut $180m. Net new ARR $420m vs $510m prior guide.",
    takeaway: "Miss on net new ARR. Creative Cloud seats held; Firefly attach and Document Cloud were light. Multiple already discounted it.",
    listing: "public",
  },
  CAT: {
    ticker: "CAT",
    period: "Q2 2026",
    reportDate: "6 Aug 2026",
    revActualM: 16840,
    revEstM: 17120,
    epsActual: 5.18,
    epsEst: 5.35,
    guide: "FY26 sales now −2% to +2% (was +0–4%). Services still +8%.",
    takeaway: "Construction and mining OE missed; services and aftermarket held. Dealer inventories are the 2H swing factor.",
    listing: "public",
  },
  SBUX: {
    ticker: "SBUX",
    period: "Q3 FY26",
    reportDate: "29 Jul 2026",
    revActualM: 9100,
    revEstM: 9380,
    epsActual: 0.62,
    epsEst: 0.74,
    guide: "US comp −3% to −1% for Q4. China sequential improvement, still negative.",
    takeaway: "US traffic still down. Ticket up on mix. The operating plan is a 2027 story; 2026 is the trough.",
    listing: "public",
  },
  HBL: {
    ticker: "HBL",
    period: "FY2025 pack",
    reportDate: "12 Feb 2026",
    revActualM: 1840,
    revEstM: 1790,
    epsActual: null,
    epsEst: null,
    guide: "Sponsor case: 8% top-line, 18% EBITDA margin by FY27. No public print.",
    takeaway: "Contracted revenue beat budget. Terminal utilization 91%. Union labor cost +4.2% — in the case.",
    listing: "private",
  },
};

export function getEarnings(ticker: string): EarningsPrint {
  return EARNINGS[ticker.toUpperCase()] ?? EARNINGS.NVDA!;
}

export function beat(actual: number, est: number): number | null {
  if (!Number.isFinite(actual) || !Number.isFinite(est) || est === 0) return null;
  return actual / est - 1;
}
