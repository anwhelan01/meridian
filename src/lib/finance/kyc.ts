export type KycFlag = {
  code: string;
  title: string;
  detail: string;
  severity: "clear" | "review" | "block";
};

export type KycProfile = {
  id: string;
  name: string;
  type: "corporate" | "fund" | "individual";
  domicile: string;
  business: string;
  flags: KycFlag[];
};

export const KYC_PROFILES: KycProfile[] = [
  {
    id: "harborline",
    name: "Harborline Logistics LLC",
    type: "corporate",
    domicile: "Delaware, US",
    business: "Intermodal freight and contract logistics",
    flags: [
      { code: "COI", title: "Certificate of incorporation", detail: "Delaware file 7844121 on record.", severity: "clear" },
      { code: "UBO", title: "UBO register", detail: "Four natural persons, each <25%. No PEP.", severity: "clear" },
      { code: "SAN", title: "Sanctions screen", detail: "OFAC / EU / UN — no hits on entity or UBOs.", severity: "clear" },
      { code: "SOW", title: "Source of wealth", detail: "Operating cash flow 2019–2025. Banked at two US GSIBs.", severity: "clear" },
    ],
  },
  {
    id: "northwind",
    name: "Northwind Capital Partners LP",
    type: "fund",
    domicile: "Cayman Islands",
    business: "Closed-end PE fund IV, $2.1bn commitments",
    flags: [
      { code: "PPM", title: "PPM / LPA", detail: "Fund IV LPA on file. GP is Delaware LLC.", severity: "clear" },
      { code: "AML", title: "AML policy", detail: "Administrator is a registered Cayman admin. Last independent AML review 11 months ago.", severity: "clear" },
      { code: "UBO", title: "GP control", detail: "Two managing members. One former ministerial adviser (left office 2014) — PEP-adjacent.", severity: "review" },
      { code: "SAN", title: "Sanctions screen", detail: "No current hits. Alias of a 2011 feeder vehicle needs a second pass.", severity: "review" },
    ],
  },
  {
    id: "vesper",
    name: "Vesper Trade GmbH",
    type: "corporate",
    domicile: "Vienna, AT",
    business: "Commodity brokerage — metals and energy",
    flags: [
      { code: "LIC", title: "Licence", detail: "Austrian trade licence lapsed 4 months ago. Renewal in progress.", severity: "block" },
      { code: "SAN", title: "Sanctions screen", detail: "Minority shareholder (18%) matches a sectoral-sanctions ID — needs legal.", severity: "block" },
      { code: "SOW", title: "Source of wealth", detail: "Large incoming wires from a nested correspondent. Incomplete trail.", severity: "review" },
      { code: "UBO", title: "UBO register", detail: "Nominee director in Cyprus. Natural-person UBO not attested.", severity: "block" },
    ],
  },
  {
    id: "ellison",
    name: "M. Ellison Family Office",
    type: "individual",
    domicile: "Singapore",
    business: "Single-family office, listed-equity and PE co-invest",
    flags: [
      { code: "ID", title: "Identity", detail: "Passport + proof of address verified.", severity: "clear" },
      { code: "SOW", title: "Source of wealth", detail: "Sale of a regional logistics group in 2019. SPA and bank letters on file.", severity: "clear" },
      { code: "PEP", title: "PEP screen", detail: "No PEP. Relative holds a municipal post — below threshold.", severity: "clear" },
      { code: "SAN", title: "Sanctions screen", detail: "Clear.", severity: "clear" },
    ],
  },
];

export function kycVerdict(profile: KycProfile): "clear" | "review" | "block" {
  if (profile.flags.some((f) => f.severity === "block")) return "block";
  if (profile.flags.some((f) => f.severity === "review")) return "review";
  return "clear";
}
