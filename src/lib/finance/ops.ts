export type GlLine = {
  account: string;
  code: string;
  gp: number;
  admin: number;
  note: string;
  status: "tied" | "open" | "waived";
};

export type NavBridge = {
  label: string;
  amount: number;
  kind: "start" | "flow" | "fee" | "adj" | "end";
};

export type FundPack = {
  id: string;
  name: string;
  period: string;
  currency: "USD";
  gl: GlLine[];
  nav: NavBridge[];
  commentary: string;
};

export const FUND_PACKS: FundPack[] = [
  {
    id: "harborline",
    name: "Harborline Logistics LLC — portco pack",
    period: "Jul 2026",
    currency: "USD",
    commentary:
      "Two open items. Cash is a timing break versus the lockbox (clears T+2). FX on the CAD terminal is unmarked in the GP pack — admin has the month-end rate.",
    gl: [
      { code: "1100", account: "Cash — operating", gp: 62.4, admin: 61.1, note: "Lockbox receipts 1.3m in transit, T+2.", status: "open" },
      { code: "1200", account: "AR — trade", gp: 148.2, admin: 148.2, note: "Tied to the subledger.", status: "tied" },
      { code: "1510", account: "PPE — terminals", gp: 890.0, admin: 890.0, note: "Tied. No additions in July.", status: "tied" },
      { code: "2100", account: "AP — trade", gp: 41.6, admin: 41.6, note: "Tied.", status: "tied" },
      { code: "2200", account: "Accrued compensation", gp: 18.4, admin: 19.1, note: "Union overtime accrual 0.7m booked by admin only.", status: "open" },
      { code: "3100", account: "Term loan B", gp: 472.0, admin: 472.0, note: "Tied to agent notice.", status: "tied" },
      { code: "4100", account: "Revenue — contracted", gp: 154.0, admin: 154.0, note: "Tied to TMS billing.", status: "tied" },
      { code: "5200", account: "FX — CAD terminal", gp: 0, admin: -1.1, note: "Month-end CAD unmarked in GP pack.", status: "open" },
    ],
    nav: [
      { label: "Opening GP NAV", amount: 3124, kind: "start" },
      { label: "Net income", amount: 11.4, kind: "flow" },
      { label: "Unrealized PPE", amount: 0, kind: "flow" },
      { label: "Owner distribution", amount: 0, kind: "flow" },
      { label: "Closing GP NAV", amount: 3135.4, kind: "end" },
      { label: "Lockbox timing", amount: -1.3, kind: "adj" },
      { label: "Union overtime accrual", amount: -0.7, kind: "adj" },
      { label: "CAD FX mark", amount: -1.1, kind: "adj" },
      { label: "Admin / LP NAV", amount: 3132.3, kind: "end" },
    ],
  },
  {
    id: "northwind",
    name: "Northwind Capital Partners IV",
    period: "Q2 2026",
    currency: "USD",
    commentary:
      "Fund-level NAV. Carry accrual is the only material bridge item versus the GP package. One waived item — a 2019 feeder alias — is documented in the AML file, not reopened here.",
    gl: [
      { code: "1000", account: "Cash — fund", gp: 84.2, admin: 84.2, note: "Tied to custodian.", status: "tied" },
      { code: "1400", account: "Investments at FV", gp: 1864.0, admin: 1861.5, note: "Harborline pack $2.5m below GP mark (see portco).", status: "open" },
      { code: "1450", account: "Unrealized FX", gp: 6.1, admin: 6.1, note: "Tied.", status: "tied" },
      { code: "2100", account: "Mgmt fee payable", gp: 5.25, admin: 5.25, note: "2.0% on remaining cost. Tied.", status: "tied" },
      { code: "2200", account: "Carry accrual", gp: 112.0, admin: 118.4, note: "Admin uses deal-by-deal; GP uses whole-fund. Policy difference.", status: "open" },
      { code: "2500", account: "Recallable distributions", gp: 0, admin: 0, note: "None this quarter.", status: "tied" },
      { code: "9000", account: "Feeder alias (2011)", gp: 0, admin: 0, note: "AML alias. Waived with IC paper 14 May 2026.", status: "waived" },
    ],
    nav: [
      { label: "Opening NAV", amount: 1988, kind: "start" },
      { label: "Contributions", amount: 0, kind: "flow" },
      { label: "Distributions", amount: -40, kind: "flow" },
      { label: "Investment income", amount: 18.6, kind: "flow" },
      { label: "Unrealized", amount: 22.0, kind: "flow" },
      { label: "Management fee", amount: -5.25, kind: "fee" },
      { label: "Closing GP NAV", amount: 1983.35, kind: "end" },
      { label: "Harborline mark", amount: -2.5, kind: "adj" },
      { label: "Carry policy (deal vs fund)", amount: -6.4, kind: "adj" },
      { label: "Admin / LP NAV", amount: 1974.45, kind: "end" },
    ],
  },
];

export function glBreak(line: GlLine): number {
  return line.admin - line.gp;
}

export function glOpenCount(pack: FundPack): number {
  return pack.gl.filter((l) => l.status === "open").length;
}

export function navGp(pack: FundPack): number {
  const row = [...pack.nav].reverse().find((r) => r.kind === "end" && r.label.toLowerCase().includes("gp"));
  return row?.amount ?? 0;
}

export function navLp(pack: FundPack): number {
  const row = [...pack.nav].reverse().find((r) => r.kind === "end" && r.label.toLowerCase().includes("lp"));
  return row?.amount ?? 0;
}
