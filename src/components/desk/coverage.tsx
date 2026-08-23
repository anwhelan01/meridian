import { useNavigate } from "@tanstack/react-router";
import {
  UNIVERSE,
  defaultAssumptions,
  runDcf,
  enterpriseValueM,
  beat,
  getEarnings,
  type DeskId,
} from "@/lib/finance";
import { fmtMoney, fmtMult, fmtShare, fmtSignedPct } from "@/lib/format";
import { Tone } from "./cells";
import { cn } from "@/lib/utils";

const COMMANDS: { cmd: string; desk: DeskId; hint: string }[] = [
  { cmd: "/dcf", desk: "dcf", hint: "Unlevered DCF, WACC / g grid, football field" },
  { cmd: "/lbo", desk: "lbo", hint: "Sources & uses, hold-period, IRR / MOIC" },
  { cmd: "/comps", desk: "comps", hint: "Trading multiples vs the peer set" },
  { cmd: "/3-statement", desk: "statements", hint: "Linked IS / BS / CF roll-forward" },
  { cmd: "/merger", desk: "merger", hint: "Accretion, CIM teaser, buyer list" },
  { cmd: "/earnings", desk: "research", hint: "Last print vs street, post-earnings note" },
  { cmd: "/ic-memo", desk: "ic", hint: "Investment-committee memorandum" },
  { cmd: "/kyc", desk: "kyc", hint: "Onboarding screen, GL recon, NAV tie-out" },
];

export function CoverageDesk({ ticker }: { ticker: string }) {
  const navigate = useNavigate();
  const rows = UNIVERSE.map((c) => {
    const dcf = runDcf(c, defaultAssumptions(c).dcf);
    const ev = enterpriseValueM(c);
    const evEbitda = ev != null && c.financials.ebitdaM > 0 ? ev / c.financials.ebitdaM : NaN;
    const print = getEarnings(c.ticker);
    const revBeat = beat(print.revActualM, print.revEstM);
    return { c, dcf, ev, evEbitda, print, revBeat };
  }).sort((a, b) => (b.dcf.upsideExit ?? -99) - (a.dcf.upsideExit ?? -99));

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.18em] text-subtle">Coverage universe</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-fg sm:text-4xl">
          The Wall Street workflow, on one blotter.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          DCF, LBO, comps, three-statement, merger math, CIMs, earnings notes, IC memos,
          KYC, GL recon, NAV tie-outs. Figures are an illustrative close, not a live feed.
          Not advice.
        </p>
      </header>

      <section>
        <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-subtle">
          Commands
        </h2>
        <ul className="divide-y divide-hairline border-y border-hairline">
          {COMMANDS.map((row) => (
            <li key={row.cmd}>
              <button
                type="button"
                onClick={() =>
                  navigate({ to: "/", search: { t: ticker, desk: row.desk } })
                }
                className="flex w-full items-baseline gap-4 py-3 text-left transition-colors duration-150 hover:bg-elevated/50"
              >
                <span className="w-28 shrink-0 font-mono text-sm text-accent">{row.cmd}</span>
                <span className="text-sm text-muted">{row.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[48rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              {["Name", "Last", "Print", "EV", "EV/EBITDA", "DCF / sh", "Upside"].map((h) => (
                <th
                  key={h}
                  className={cn(
                    "py-2 text-xs font-medium uppercase tracking-[0.14em] text-subtle",
                    h === "Name" ? "text-left pr-3" : "text-right px-2",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, dcf, ev, evEbitda, print, revBeat }) => (
              <tr
                key={c.ticker}
                className="cursor-pointer border-b border-hairline transition-colors duration-150 hover:bg-elevated/70"
                onClick={() =>
                  navigate({
                    to: "/",
                    search: { t: c.ticker, desk: "dcf" },
                  })
                }
              >
                <td className="py-3 pr-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xs text-accent">{c.ticker}</span>
                    <span className="text-fg">{c.name}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-subtle">
                    {c.sector}
                    {c.listing === "private" ? " · private" : ""}
                  </div>
                </td>
                <td className="px-2 text-right font-mono tabular">
                  {c.price != null ? fmtShare(c.price) : "—"}
                </td>
                <td className="px-2 text-right">
                  <Tone n={revBeat}>
                    {revBeat != null ? fmtSignedPct(revBeat, 1) : "—"}
                  </Tone>
                  <div className="text-xs text-subtle">{print.period}</div>
                </td>
                <td className="px-2 text-right font-mono tabular text-muted">
                  {ev != null ? fmtMoney(ev) : "—"}
                </td>
                <td className="px-2 text-right font-mono tabular text-muted">
                  {Number.isFinite(evEbitda) ? fmtMult(evEbitda) : "—"}
                </td>
                <td className="px-2 text-right font-mono tabular">
                  {dcf.perShareExit != null ? fmtShare(dcf.perShareExit) : "—"}
                </td>
                <td className="px-2 text-right">
                  <Tone n={dcf.upsideExit}>
                    {dcf.upsideExit != null ? fmtSignedPct(dcf.upsideExit) : "—"}
                  </Tone>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
