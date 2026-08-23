import type { ReactNode } from "react";
import { footballField } from "@/lib/finance";
import { fmtMoney, fmtMult, fmtPct, fmtShare, fmtSignedPct, ingestPct } from "@/lib/format";
import { useDesk } from "@/lib/store";
import { useModel } from "@/lib/finance/use-model";
import { NumberField, Panel, Stat } from "./cells";
import { ModelTable } from "./table";
import { cn } from "@/lib/utils";

export function DcfDesk({ ticker }: { ticker: string }) {
  const { company: c, assumptions: a, dcf, comps } = useModel(ticker);
  const patchDcf = useDesk((s) => s.patchDcf);
  const setDcfGrowth = useDesk((s) => s.setDcfGrowth);
  const field = footballField(c, dcf, comps.median.evEbitda);
  const shareVals = field
    .map((f) => [f.low, f.mid, f.high])
    .flat()
    .filter((n): n is number => n != null && Number.isFinite(n));
  const min = Math.min(...shareVals);
  const max = Math.max(...shareVals);
  const span = max - min || 1;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat
          label="Implied · exit"
          value={dcf.perShareExit != null ? fmtShare(dcf.perShareExit) : "n.a."}
          hint={c.price != null ? `Spot ${fmtShare(c.price)}` : "Private"}
        />
        <Stat
          label="Upside · exit"
          value={dcf.upsideExit != null ? fmtSignedPct(dcf.upsideExit) : "—"}
          tone={dcf.upsideExit == null ? "muted" : dcf.upsideExit >= 0 ? "up" : "down"}
        />
        <Stat
          label="Implied · Gordon"
          value={dcf.perShareGordon != null ? fmtShare(dcf.perShareGordon) : "n.a."}
          hint="Perpetuity at WACC / g"
        />
        <Stat
          label="WACC / g"
          value={`${fmtPct(dcf.wacc)} / ${fmtPct(dcf.terminalGrowth)}`}
          hint={`Exit ${fmtMult(a.dcf.exitMultiple)} Y5 EBITDA`}
        />
      </div>

      <Panel title="Assumptions">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <Assume label="WACC">
            <NumberField
              value={a.dcf.wacc * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.1}
              onChange={(n) => patchDcf(ticker, { wacc: ingestPct(n) })}
            />
          </Assume>
          <Assume label="Terminal g">
            <NumberField
              value={a.dcf.terminalGrowth * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.1}
              onChange={(n) => patchDcf(ticker, { terminalGrowth: ingestPct(n) })}
            />
          </Assume>
          <Assume label="EBIT margin">
            <NumberField
              value={a.dcf.ebitMargin * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.5}
              onChange={(n) => patchDcf(ticker, { ebitMargin: ingestPct(n) })}
            />
          </Assume>
          <Assume label="Tax">
            <NumberField
              value={a.dcf.taxRate * 100}
              format={(n) => `${n.toFixed(0)}%`}
              step={1}
              onChange={(n) => patchDcf(ticker, { taxRate: ingestPct(n) })}
            />
          </Assume>
          <Assume label="D&A % sales">
            <NumberField
              value={a.dcf.daPct * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.1}
              onChange={(n) => patchDcf(ticker, { daPct: ingestPct(n) })}
            />
          </Assume>
          <Assume label="Capex % sales">
            <NumberField
              value={a.dcf.capexPct * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.1}
              onChange={(n) => patchDcf(ticker, { capexPct: ingestPct(n) })}
            />
          </Assume>
          <Assume label="NWC % sales">
            <NumberField
              value={a.dcf.nwcPct * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.5}
              onChange={(n) => patchDcf(ticker, { nwcPct: ingestPct(n) })}
            />
          </Assume>
          <Assume label="Exit multiple">
            <NumberField
              value={a.dcf.exitMultiple}
              format={(n) => `${n.toFixed(1)}x`}
              step={0.5}
              onChange={(n) => patchDcf(ticker, { exitMultiple: n })}
            />
          </Assume>
        </div>
      </Panel>

      <Panel title="Unlevered DCF">
        <ModelTable
          columns={["", ...dcf.years.map((y) => y.label)]}
          rows={[
            {
              label: "Revenue growth",
              tone: "emphasis",
              cells: dcf.years.map((y, i) => (
                <NumberField
                  key={y.label}
                  value={a.dcf.growth[i]! * 100}
                  format={(n) => `${n.toFixed(1)}%`}
                  step={0.5}
                  onChange={(n) => setDcfGrowth(ticker, i, ingestPct(n))}
                />
              )),
            },
            {
              label: "Revenue",
              cells: dcf.years.map((y) => fmtMoney(y.revenue)),
            },
            {
              label: "EBIT",
              cells: dcf.years.map((y) => fmtMoney(y.ebit)),
            },
            {
              label: "NOPAT",
              cells: dcf.years.map((y) => fmtMoney(y.nopat)),
            },
            {
              label: "D&A",
              cells: dcf.years.map((y) => fmtMoney(y.da)),
              tone: "muted",
            },
            {
              label: "Capex",
              cells: dcf.years.map((y) => fmtMoney(y.capex)),
              tone: "muted",
            },
            {
              label: "Δ NWC",
              cells: dcf.years.map((y) => fmtMoney(y.dnwc)),
              tone: "muted",
            },
            {
              label: "FCFF",
              tone: "total",
              cells: dcf.years.map((y) => fmtMoney(y.fcff)),
            },
            {
              label: "Discount factor",
              cells: dcf.years.map((y) => y.discountFactor.toFixed(3)),
              tone: "muted",
            },
            {
              label: "PV of FCFF",
              cells: dcf.years.map((y) => fmtMoney(y.pvFcff)),
            },
          ]}
        />
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-4">
          <Mini k="PV of FCFF" v={fmtMoney(dcf.pvFcff)} />
          <Mini k="PV of TV (Gordon)" v={fmtMoney(dcf.pvTvGordon)} />
          <Mini k="Equity value" v={fmtMoney(dcf.equityGordon)} />
          <Mini k="Implied TV multiple" v={fmtMult(dcf.impliedExitMultiple)} />
        </dl>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Sensitivity · share vs WACC / g">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[20rem] border-collapse text-xs">
              <thead>
                <tr>
                  <th className="py-1 pr-2 text-left text-subtle">WACC \ g</th>
                  {dcf.gAxis.map((g) => (
                    <th key={g} className="px-1 py-1 text-right font-mono tabular text-subtle">
                      {fmtPct(g)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dcf.waccAxis.map((w, ri) => (
                  <tr key={w}>
                    <th className="py-1 pr-2 text-left font-mono tabular text-muted">
                      {fmtPct(w)}
                    </th>
                    {dcf.gAxis.map((g, ci) => {
                      const cell = dcf.sensitivity[ri * dcf.gAxis.length + ci];
                      const mid = ri === 2 && ci === 2;
                      const val = cell?.perShare;
                      return (
                        <td
                          key={g}
                          className={cn(
                            "px-1 py-1.5 text-right font-mono tabular",
                            mid && "rounded-xs ring-1 ring-accent/40",
                          )}
                        >
                          {val == null ? (
                            <span className="text-subtle">n.m.</span>
                          ) : (
                            <span
                              className={
                                c.price != null && val >= c.price ? "text-up" : "text-down"
                              }
                            >
                              {fmtShare(val)}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Football field · per share">
          <div className="space-y-4">
            {field.map((row) => {
              if (row.mid == null) return null;
              const l = row.low ?? row.mid;
              const h = row.high ?? row.mid;
              const left = ((l - min) / span) * 100;
              const width = Math.max(2, ((h - l) / span) * 100);
              const mid = ((row.mid - min) / span) * 100;
              return (
                <div key={row.label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted">{row.label}</span>
                    <span className="font-mono tabular text-fg">
                      {fmtShare(row.mid)}
                    </span>
                  </div>
                  <div className="relative h-2 rounded-full bg-elevated">
                    <div
                      className="absolute top-0 h-2 rounded-full bg-accent/40"
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                    <div
                      className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
                      style={{ left: `${mid}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {c.price != null ? (
              <p className="text-xs text-subtle">
                Spot {fmtShare(c.price)}. Bars show low / mid / high around each method.
              </p>
            ) : null}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Assume({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-subtle">
        {label}
      </span>
      <div className="rounded-sm border border-border bg-elevated">{children}</div>
    </label>
  );
}

function Mini({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.12em] text-subtle">{k}</dt>
      <dd className="mt-1 font-mono tabular text-fg">{v}</dd>
    </div>
  );
}
