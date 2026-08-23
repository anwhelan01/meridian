export const DESKS = [
  "coverage",
  "dcf",
  "lbo",
  "comps",
  "statements",
  "merger",
  "research",
  "ic",
  "kyc",
] as const;

export type DeskId = (typeof DESKS)[number];

export const DESK_META: Record<
  DeskId,
  { label: string; group: "desk" | "models" | "writing" | "ops"; hint: string }
> = {
  coverage: { label: "Coverage", group: "desk", hint: "Universe blotter" },
  dcf: { label: "DCF", group: "models", hint: "Unlevered DCF + sensitivity" },
  lbo: { label: "LBO", group: "models", hint: "Take-private returns" },
  comps: { label: "Comps", group: "models", hint: "Trading multiples" },
  statements: { label: "3-statement", group: "models", hint: "IS / BS / CF" },
  merger: { label: "Merger", group: "models", hint: "Accretion, CIM, buyers" },
  research: { label: "Research", group: "writing", hint: "Initiation + earnings" },
  ic: { label: "IC memo", group: "writing", hint: "Investment committee" },
  kyc: { label: "Ops", group: "ops", hint: "KYC, GL recon, NAV" },
};

export type CompRow = {
  ticker: string;
  name: string;
  evM: number;
  revenueM: number;
  ebitdaM: number;
  ebitM: number;
  niM: number;
  mktCapM: number;
};

export type Company = {
  ticker: string;
  name: string;
  sector: string;
  listing: "public" | "private";
  description: string;
  snapshot: string;
  currency: "USD";
  price: number | null;
  sharesOutM: number;
  netDebtM: number;
  cashM: number;
  debtM: number;
  financials: {
    fyLabel: string;
    revenueM: number;
    grossMargin: number;
    ebitMargin: number;
    ebitdaM: number;
    ebitM: number;
    niM: number;
    fcfM: number;
    daPctRev: number;
    capexPctRev: number;
    nwcPctRev: number;
    taxRate: number;
    interestM: number;
    equityBookM: number;
    ppeM: number;
  };
  dcf: {
    growth: number[];
    ebitMargin: number;
    wacc: number;
    terminalGrowth: number;
    exitEbitdaMultiple: number;
  };
  lbo: {
    entryMultiple: number;
    exitMultiple: number;
    holdYears: number;
    debtPct: number;
    debtRate: number;
    revenueCagr: number;
    ebitdaMargin: number;
    fcfConversion: number;
  };
  peers: CompRow[];
};

export type DcfAssumptions = {
  growth: number[];
  ebitMargin: number;
  daPct: number;
  capexPct: number;
  nwcPct: number;
  taxRate: number;
  wacc: number;
  terminalGrowth: number;
  exitMultiple: number;
};

export type LboAssumptions = {
  entryMultiple: number;
  exitMultiple: number;
  holdYears: number;
  debtPct: number;
  debtRate: number;
  revenueCagr: number;
  ebitdaMargin: number;
  fcfConversion: number;
  taxRate: number;
};

export type AssumptionBundle = {
  dcf: DcfAssumptions;
  lbo: LboAssumptions;
};

export function isDeskId(v: unknown): v is DeskId {
  return typeof v === "string" && (DESKS as readonly string[]).includes(v);
}
