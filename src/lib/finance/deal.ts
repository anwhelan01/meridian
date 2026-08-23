export type Buyer = {
  name: string;
  kind: "strategic" | "financial";
  rationale: string;
  likelihood: "high" | "medium" | "low";
};

export type CimTeaser = {
  ticker: string;
  title: string;
  body: string;
};

const BUYERS: Record<string, Buyer[]> = {
  HBL: [
    { name: "XPO", kind: "strategic", rationale: "Density in intermodal + contract logistics; Harborline fills the Midwest terminal gap.", likelihood: "high" },
    { name: "Old Dominion", kind: "strategic", rationale: "Service-sensitive LTL looking for contracted, asset-backed volume.", likelihood: "medium" },
    { name: "C.H. Robinson", kind: "strategic", rationale: "Asset-light 3PL; Harborline would be a reverse-course on the asset model.", likelihood: "low" },
    { name: "Northwind Capital IV", kind: "financial", rationale: "Incumbent conversation. Knows the quality of earnings; wants a 2027 exit.", likelihood: "high" },
    { name: "Advent International", kind: "financial", rationale: "Transportation sleeve. Comfortable with union labor and terminal capex.", likelihood: "medium" },
    { name: "Blackstone Infrastructure", kind: "financial", rationale: "Terminal real estate and contracted cash flow fit the infra box if leverage is modest.", likelihood: "medium" },
  ],
  ADBE: [
    { name: "Microsoft", kind: "strategic", rationale: "Creative Cloud next to Copilot and Designer. Antitrust is the binding constraint.", likelihood: "medium" },
    { name: "Salesforce", kind: "strategic", rationale: "Experience Cloud sits next to Marketing Cloud. Overlap is messy.", likelihood: "low" },
    { name: "Autodesk", kind: "strategic", rationale: "Creative + design adjacency. Balance sheet can carry it; culture cannot.", likelihood: "low" },
    { name: "Thoma Bravo", kind: "financial", rationale: "Software compounding, cost programme, and a known Playbook on mature SaaS.", likelihood: "high" },
    { name: "Silver Lake", kind: "financial", rationale: "Large-cap tech take-privates. Would need a consortium on this ticket.", likelihood: "medium" },
    { name: "Vista Equity", kind: "financial", rationale: "Margin expansion via product discipline. Firefly investment would be cut, not doubled.", likelihood: "medium" },
  ],
  NVDA: [
    { name: "SoftBank Vision", kind: "financial", rationale: "Scale ticket, semiconductor thesis. Governance and export-control risk.", likelihood: "low" },
    { name: "TSMC", kind: "strategic", rationale: "Customer-supplier combination. Politically impossible in the current regime.", likelihood: "low" },
    { name: "Broadcom", kind: "strategic", rationale: "Custom silicon + networking. Size and overlap make it a thought experiment.", likelihood: "low" },
  ],
  MSFT: [
    { name: "Apple", kind: "strategic", rationale: "Cloud + devices. Regulatory non-starter; listed as a teaching case only.", likelihood: "low" },
    { name: "Oracle", kind: "strategic", rationale: "Database and cloud. Cultural mismatch, overlapping government work.", likelihood: "low" },
  ],
  CAT: [
    { name: "Deere", kind: "strategic", rationale: "Overlapping dealers, complementary mining vs ag. Antitrust on construction.", likelihood: "low" },
    { name: "Brookfield", kind: "financial", rationale: "Equipment + finance arm. Ticket is large; infra sleeve could take terminals and power.", likelihood: "medium" },
    { name: "Cummins", kind: "strategic", rationale: "Power systems adjacency. Too small to be the buyer of record.", likelihood: "low" },
  ],
  SBUX: [
    { name: "Nestlé", kind: "strategic", rationale: "Already the CPG partner. Would be a brand-and-system combination.", likelihood: "medium" },
    { name: "JAB Holding", kind: "financial", rationale: "Coffee platform (Keurig, Peet's, Pret). Knows the category; US traffic is the issue.", likelihood: "high" },
    { name: "McDonald's", kind: "strategic", rationale: "McCafé overlap. Franchise politics make it unlikely.", likelihood: "low" },
  ],
  COST: [
    { name: "Walmart", kind: "strategic", rationale: "Membership vs supercenter. Overlap and culture — a case-room idea, not a live one.", likelihood: "low" },
    { name: "Berkshire Hathaway", kind: "financial", rationale: "Forever-hold retailer. Capital is not the constraint; willingness is.", likelihood: "medium" },
  ],
  AAPL: [
    { name: "—", kind: "strategic", rationale: "No credible strategic. Size, cash and regulation put this outside a live process.", likelihood: "low" },
  ],
};

const CIM: Record<string, CimTeaser> = {
  HBL: {
    ticker: "HBL",
    title: "Confidential information memorandum — Harborline Logistics LLC",
    body: `Process. North American intermodal and contract logistics. Sponsor-owned. Dual-track: sale or recap. CIM for qualified buyers under NDA.

The company. Harborline runs a contracted terminal network across the Midwest and Southeast, moving container and trailer freight for a concentrated set of shippers on 3–5 year contracts. FY2025A revenue $1.84bn, EBITDA $312m (17.0% margin), FCF $168m. Utilization on the owned terminals was 91% in the pack.

Investment thesis. (1) Contracted revenue with CPI-linked rate reopeners. (2) Terminal scarcity in two catchments that are otherwise capacity-tight. (3) A identifiable cost programme — shop labor, empty miles, and a TMS cutover — that the next owner can underwrite. (4) A financeable asset base (terminals + rolling stock) that supports 5.0–5.5x entry leverage in the current market.

Use of proceeds. Sale of 100% of the equity. Management rollover is expected (15–20% of the continuing vehicle). No dividend recap in the base case.

Key risks. Union labor (IAM and two regional Teamsters locals). Customer concentration (top 10 = 41% of revenue). A 2027 balloon on a term loan B. Diesel and rail-service disruption.

Next step. Management presentation in Chicago, week of 14 September. Data room opens on signed NDA. Final bids targeted late October.`,
  },
  ADBE: {
    ticker: "ADBE",
    title: "Confidential discussion materials — Adobe Inc.",
    body: `Process. Hypothetical take-private materials for teaching the desk. Adobe is a listed company; this is not a live mandate.

The company. Creative Cloud, Document Cloud, Experience Cloud. Subscription software, FY2026A revenue $23.2bn, EBITDA $10.2bn, FCF $8.0bn. Net new ARR missed in Q3; the multiple has compressed to a software-average.

Angle. A financial buyer underwrites (a) a cost programme on GTM and overlapping cloud spend, (b) a slower Firefly investment cycle, and (c) a 16x exit on a still-growing maintenance base. A strategic (Microsoft) is a different conversation and a different regulator.

Risks. Seat growth, AI attach, and the residual of the Figma episode. Any live process would be a consortium.`,
  },
};

export function buyersFor(ticker: string): Buyer[] {
  return BUYERS[ticker.toUpperCase()] ?? [
    {
      name: "Open auction",
      kind: "financial",
      rationale: "No specialist coverage on this name. Run a standard strategic + sponsor screen.",
      likelihood: "medium",
    },
  ];
}

export function cimFor(ticker: string, name: string, description: string): CimTeaser {
  const known = CIM[ticker.toUpperCase()];
  if (known) return known;
  return {
    ticker,
    title: `Discussion materials — ${name}`,
    body: `${description}\n\nThese pages are a desk teaser, not a live CIM. Pull the DCF, LBO and comps on this blotter before a process letter.`,
  };
}
