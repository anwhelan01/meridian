/** `n` is in millions of USD unless noted. */

export function fmtMoney(millions: number, digits = 1): string {
  if (!Number.isFinite(millions)) return "—";
  const sign = millions < 0 ? "−" : "";
  const abs = Math.abs(millions);
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}tn`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(digits)}bn`;
  if (abs >= 10) return `${sign}$${abs.toFixed(0)}m`;
  if (abs >= 1) return `${sign}$${abs.toFixed(1)}m`;
  return `${sign}$${(abs * 1_000).toFixed(0)}k`;
}

export function fmtShare(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const sign = n < 0 ? "−" : "";
  return `${sign}$${Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function fmtPct(decimal: number, digits = 1): string {
  if (!Number.isFinite(decimal)) return "—";
  const sign = decimal < 0 ? "−" : "";
  return `${sign}${(Math.abs(decimal) * 100).toFixed(digits)}%`;
}

export function fmtSignedPct(decimal: number, digits = 1): string {
  if (!Number.isFinite(decimal)) return "—";
  const sign = decimal > 0 ? "+" : decimal < 0 ? "−" : "";
  return `${sign}${(Math.abs(decimal) * 100).toFixed(digits)}%`;
}

export function fmtMult(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return "—";
  return `${n.toFixed(digits)}x`;
}

export function fmtNum(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function parseNumeric(raw: string): number | null {
  const cleaned = raw.replace(/[%$,x×]/g, "").replace(/,/g, "").trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** If the user types 12, treat as 12%; if they type 0.12, keep as decimal. */
export function ingestPct(n: number) {
  return Math.abs(n) > 1 ? n / 100 : n;
}
