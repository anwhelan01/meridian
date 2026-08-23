import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kycVerdict, KYC_PROFILES } from "./kyc.ts";
import { beat, getEarnings } from "./earnings.ts";
import { FUND_PACKS, glBreak, glOpenCount, navGp, navLp } from "./ops.ts";
import { buyersFor, cimFor } from "./deal.ts";

describe("kyc / earnings / ops / deal", () => {
  it("KYC verdicts follow the worst flag", () => {
    const harbor = KYC_PROFILES.find((p) => p.id === "harborline")!;
    const vesper = KYC_PROFILES.find((p) => p.id === "vesper")!;
    const north = KYC_PROFILES.find((p) => p.id === "northwind")!;
    assert.equal(kycVerdict(harbor), "clear");
    assert.equal(kycVerdict(vesper), "block");
    assert.equal(kycVerdict(north), "review");
  });

  it("earnings beat is actual/est − 1", () => {
    const p = getEarnings("NVDA");
    const b = beat(p.revActualM, p.revEstM);
    assert.ok(b != null && b > 0);
    const miss = getEarnings("ADBE");
    const m = beat(miss.revActualM, miss.revEstM);
    assert.ok(m != null && m < 0);
  });

  it("GL open items match status and NAV LP is GP plus adjustments", () => {
    const pack = FUND_PACKS[0]!;
    assert.equal(glOpenCount(pack), pack.gl.filter((l) => l.status === "open").length);
    const cash = pack.gl.find((l) => l.code === "1100")!;
    assert.ok(Math.abs(glBreak(cash) - (cash.admin - cash.gp)) < 1e-9);
    const gp = navGp(pack);
    const lp = navLp(pack);
    const adj = pack.nav.filter((r) => r.kind === "adj").reduce((n, r) => n + r.amount, 0);
    assert.ok(Math.abs(lp - (gp + adj)) < 1e-6);
  });

  it("Harborline has a CIM and a mixed buyer list", () => {
    const buyers = buyersFor("HBL");
    assert.ok(buyers.some((b) => b.kind === "strategic"));
    assert.ok(buyers.some((b) => b.kind === "financial"));
    const cim = cimFor("HBL", "Harborline", "x");
    assert.ok(cim.body.includes("Harborline"));
  });
});
