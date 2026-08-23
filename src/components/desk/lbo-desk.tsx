import type { ReactNode } from "react";
import { fmtMoney, fmtMult, fmtPct, ingestPct } from "@/lib/format";
import { useDesk } from "@/lib/store";
import { useModel } from "@/lib/finance/use-model";
import { NumberField, Panel, Stat } from "./cells";
import { ModelTable } from "./table";

export function LboDesk({ ticker }: { ticker: string }) {
  const { company: c, assumptions: a, lbo } = useModel(ticker);
  const patchLbo = useDesk((s) => s.patchLbo);

  return (
    <div className="space-y-5">
      {c.listing === "public" ? (
        <p className="rounded-md border border-border bg-elevated px-4 py-3 text-sm text-muted">
          Hypothetical take-private on a listed name. Treat the entry multiple as an offer,
          not a traded price.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat
          label="IRR"
          value={fmtPct(lbo.irr)}
          tone={lbo.irr >= 0.2 ? "up" : lbo.irr >= 0.15 ? undefined : "down"}
          hint={`${lbo.years.length}-year hold`}
        />
        <Stat label="MOIC" value={`${lbo.moic.toFixed(2)}x`} hint="Exit equity / check" />
        <Stat label="Equity check" value={fmtMoney(lbo.equityCheck)} />
        <Stat
          label="Entry / exit"
          value={`${fmtMult(a.lbo.entryMultiple)} → ${fmtMult(a.lbo.exitMultiple)}`}
          hint="EV / EBITDA"
        />
      </div>

      <Panel title="Deal case">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <Assume label="Entry multiple">
            <NumberField
              value={a.lbo.entryMultiple}
              format={(n) => `${n.toFixed(1)}x`}
              step={0.5}
              onChange={(n) => patchLbo(ticker, { entryMultiple: n })}
            />
          </Assume>
          <Assume label="Exit multiple">
            <NumberField
              value={a.lbo.exitMultiple}
              format={(n) => `${n.toFixed(1)}x`}
              step={0.5}
              onChange={(n) => patchLbo(ticker, { exitMultiple: n })}
            />
          </Assume>
          <Assume label="Hold (yrs)">
            <NumberField
              value={a.lbo.holdYears}
              format={(n) => n.toFixed(0)}
              step={1}
              onChange={(n) => patchLbo(ticker, { holdYears: Math.round(n) })}
            />
          </Assume>
          <Assume label="Debt % EV">
            <NumberField
              value={a.lbo.debtPct * 100}
              format={(n) => `${n.toFixed(0)}%`}
              step={5}
              onChange={(n) => patchLbo(ticker, { debtPct: ingestPct(n) })}
            />
          </Assume>
          <Assume label="Debt rate">
            <NumberField
              value={a.lbo.debtRate * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.25}
              onChange={(n) => patchLbo(ticker, { debtRate: ingestPct(n) })}
            />
          </Assume>
          <Assume label="Rev CAGR">
            <NumberField
              value={a.lbo.revenueCagr * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.5}
              onChange={(n) => patchLbo(ticker, { revenueCagr: ingestPct(n) })}
            />
          </Assume>
          <Assume label="EBITDA mg">
            <NumberField
              value={a.lbo.ebitdaMargin * 100}
              format={(n) => `${n.toFixed(1)}%`}
              step={0.5}
              onChange={(n) => patchLbo(ticker, { ebitdaMargin: ingestPct(n) })}
            />
          </Assume>
          <Assume label="FCF conv.">
            <NumberField
              value={a.lbo.fcfConversion * 100}
              format={(n) => `${n.toFixed(0)}%`}
              step={5}
              onChange={(n) => patchLbo(ticker, { fcfConversion: ingestPct(n) })}
            />
          </Assume>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Sources & uses">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-subtle">Sources</p>
              <ul className="space-y-2 text-sm">
                {lbo.sources.map((s) => (
                  <li key={s.label} className="flex justify-between gap-3">
                    <span className="text-muted">{s.label}</span>
                    <span className="font-mono tabular">{fmtMoney(s.value)}</span>
                  </li>
                ))}
                <li className="flex justify-between border-t border-border pt-2 font-medium">
                  <span>Total</span>
                  <span className="font-mono tabular">
                    {fmtMoney(lbo.sources.reduce((x, s) => x + s.value, 0))}
                  </span>
                </li>
              </ul>
            </div>
            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-subtle">Uses</p>
              <ul className="space-y-2 text-sm">
                {lbo.uses.map((s) => (
                  <li key={s.label} className="flex justify-between gap-3">
                    <span className="text-muted">{s.label}</span>
                    <span className="font-mono tabular">{fmtMoney(s.value)}</span>
                  </li>
                ))}
                <li className="flex justify-between border-t border-border pt-2 font-medium">
                  <span>Total</span>
                  <span className="font-mono tabular">
                    {fmtMoney(lbo.uses.reduce((x, s) => x + s.value, 0))}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </Panel>

        <Panel title="Returns bridge">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <Mini k="Entry EV" v={fmtMoney(lbo.entryEv)} />
            <Mini k="New debt" v={fmtMoney(lbo.newDebt)} />
            <Mini k="Exit EV" v={fmtMoney(lbo.exitEv)} />
            <Mini k="Exit debt" v={fmtMoney(lbo.exitDebt)} />
            <Mini k="Exit equity" v={fmtMoney(lbo.exitEquity)} />
            <Mini k="Cumulative FCF" v={fmtMoney(lbo.cumulativeFcf)} />
          </dl>
        </Panel>
      </div>

      <Panel title="Hold-period forecast">
        <ModelTable
          columns={["", ...lbo.years.map((y) => `Y${y.year}`)]}
          rows={[
            { label: "Revenue", cells: lbo.years.map((y) => fmtMoney(y.revenue)) },
            { label: "EBITDA", cells: lbo.years.map((y) => fmtMoney(y.ebitda)) },
            { label: "Cash interest", cells: lbo.years.map((y) => fmtMoney(y.interest)), tone: "muted" },
            { label: "Tax", cells: lbo.years.map((y) => fmtMoney(y.tax)), tone: "muted" },
            { label: "FCF", cells: lbo.years.map((y) => fmtMoney(y.fcf)), tone: "total" },
            { label: "Debt paydown", cells: lbo.years.map((y) => fmtMoney(y.paydown)) },
            { label: "Ending debt", cells: lbo.years.map((y) => fmtMoney(y.debt)) },
          ]}
        />
      </Panel>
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
