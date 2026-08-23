import { useState } from "react";
import {
  FUND_PACKS,
  KYC_PROFILES,
  glBreak,
  glOpenCount,
  kycVerdict,
  navGp,
  navLp,
  type FundPack,
  type KycProfile,
} from "@/lib/finance";
import { fmtMoney } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Panel, Segmented, Stat } from "./cells";
import { cn } from "@/lib/utils";

const TONE = {
  clear: "up" as const,
  review: "warn" as const,
  block: "down" as const,
  tied: "up" as const,
  open: "warn" as const,
  waived: "muted" as const,
};

const LABEL = {
  clear: "Clear",
  review: "Review",
  block: "Do not onboard",
};

export function KycDesk() {
  const [view, setView] = useState<"kyc" | "gl" | "nav">("kyc");

  return (
    <div className="space-y-5">
      <header className="max-w-xl">
        <p className="text-xs uppercase tracking-[0.18em] text-subtle">Operations</p>
        <h1 className="mt-1 font-serif text-3xl text-fg">
          {view === "kyc" ? "KYC screen" : view === "gl" ? "GL reconciliation" : "NAV tie-out"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Onboarding flags, general-ledger breaks, and NAV bridges. Desk checklists — not a
          live sanctions or custodian feed.
        </p>
      </header>

      <Segmented
        value={view}
        onChange={setView}
        options={[
          { id: "kyc", label: "KYC" },
          { id: "gl", label: "GL recon" },
          { id: "nav", label: "NAV" },
        ]}
      />

      {view === "kyc" ? <KycPanel /> : <FundPanel view={view} />}
    </div>
  );
}

function KycPanel() {
  const [id, setId] = useState(KYC_PROFILES[0]!.id);
  const profile = KYC_PROFILES.find((p) => p.id === id) ?? KYC_PROFILES[0]!;
  const verdict = kycVerdict(profile);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {KYC_PROFILES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setId(p.id)}
            className={cn(
              "h-11 rounded-full border px-4 text-sm",
              p.id === id
                ? "border-accent bg-accent text-accent-fg"
                : "border-border bg-elevated text-muted hover:text-fg",
            )}
          >
            {p.name}
          </button>
        ))}
      </div>

      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl text-fg">{profile.name}</h2>
            <p className="mt-1 text-sm text-muted">
              {labelType(profile)} · {profile.domicile}
            </p>
            <p className="mt-2 max-w-lg text-sm text-fg">{profile.business}</p>
          </div>
          <Badge tone={TONE[verdict]}>{LABEL[verdict]}</Badge>
        </div>
      </Panel>

      <div className="grid gap-3">
        {profile.flags.map((f) => (
          <div
            key={f.code}
            className="flex gap-4 rounded-md border border-border bg-surface p-4"
          >
            <div className="w-14 shrink-0 font-mono text-xs text-accent">{f.code}</div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-fg">{f.title}</h3>
                <Badge tone={TONE[f.severity]}>{f.severity}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted">{f.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function FundPanel({ view }: { view: "gl" | "nav" }) {
  const [id, setId] = useState(FUND_PACKS[0]!.id);
  const pack = FUND_PACKS.find((p) => p.id === id) ?? FUND_PACKS[0]!;
  const open = glOpenCount(pack);
  const gp = navGp(pack);
  const lp = navLp(pack);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {FUND_PACKS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setId(p.id)}
            className={cn(
              "h-11 rounded-full border px-4 text-sm",
              p.id === id
                ? "border-accent bg-accent text-accent-fg"
                : "border-border bg-elevated text-muted hover:text-fg",
            )}
          >
            {p.id === "harborline" ? "Harborline portco" : "Northwind IV"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Period" value={pack.period} />
        <Stat
          label="Open GL items"
          value={String(open)}
          tone={open === 0 ? "up" : "down"}
        />
        <Stat label="GP NAV" value={fmtMoney(gp)} />
        <Stat
          label="LP NAV"
          value={fmtMoney(lp)}
          hint={`Bridge ${fmtMoney(lp - gp)}`}
          tone={Math.abs(lp - gp) < 0.05 ? "up" : "down"}
        />
      </div>

      <p className="text-sm leading-relaxed text-muted">{pack.commentary}</p>

      {view === "gl" ? <GlTable pack={pack} /> : <NavTable pack={pack} />}
    </>
  );
}

function GlTable({ pack }: { pack: FundPack }) {
  return (
    <Panel title="GP pack vs administrator">
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              {["Acct", "Name", "GP", "Admin", "Break", "Status"].map((h, i) => (
                <th
                  key={h}
                  className={cn(
                    "py-2 text-xs font-medium uppercase tracking-[0.14em] text-subtle",
                    i <= 1 ? "text-left pr-3" : "text-right px-2",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pack.gl.map((line) => {
              const br = glBreak(line);
              return (
                <tr key={line.code} className="border-b border-hairline">
                  <td className="py-2.5 pr-3 font-mono text-xs text-accent">{line.code}</td>
                  <td className="py-2.5 pr-3">
                    <div className="text-fg">{line.account}</div>
                    <div className="mt-0.5 text-xs text-subtle">{line.note}</div>
                  </td>
                  <td className="px-2 text-right font-mono tabular">{fmtMoney(line.gp)}</td>
                  <td className="px-2 text-right font-mono tabular">{fmtMoney(line.admin)}</td>
                  <td
                    className={cn(
                      "px-2 text-right font-mono tabular",
                      Math.abs(br) < 0.05 ? "text-muted" : "text-down",
                    )}
                  >
                    {fmtMoney(br)}
                  </td>
                  <td className="px-2 text-right">
                    <Badge
                      tone={
                        line.status === "tied"
                          ? "up"
                          : line.status === "open"
                            ? "warn"
                            : "neutral"
                      }
                    >
                      {line.status}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function NavTable({ pack }: { pack: FundPack }) {
  return (
    <Panel title="NAV bridge">
      <ul className="divide-y divide-hairline">
        {pack.nav.map((row) => (
          <li
            key={row.label}
            className={cn(
              "flex items-baseline justify-between gap-4 py-2.5 text-sm",
              row.kind === "end" && "font-medium",
            )}
          >
            <span className={row.kind === "end" ? "text-fg" : "text-muted"}>{row.label}</span>
            <span
              className={cn(
                "font-mono tabular",
                row.kind === "end"
                  ? "text-fg"
                  : row.amount < 0
                    ? "text-down"
                    : row.kind === "adj"
                      ? "text-warn"
                      : "text-fg",
              )}
            >
              {fmtMoney(row.amount)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function labelType(p: KycProfile) {
  if (p.type === "fund") return "Fund";
  if (p.type === "individual") return "Individual";
  return "Corporate";
}
