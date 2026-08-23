import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  MERGER_PRESETS,
  UNIVERSE,
  buyersFor,
  cimFor,
  defaultMergerAssumptions,
  getCompany,
  runMerger,
  type MergerAssumptions,
} from "@/lib/finance";
import { fmtMoney, fmtPct, fmtShare, fmtSignedPct, ingestPct } from "@/lib/format";
import { useDesk } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { NumberField, Panel, Segmented, Stat } from "./cells";
import { cn } from "@/lib/utils";

export function MergerDesk() {
  const pair = useDesk((s) => s.merger);
  const setMerger = useDesk((s) => s.setMerger);
  const [a, setA] = useState<MergerAssumptions>(defaultMergerAssumptions);
  const [view, setView] = useState<"model" | "cim" | "buyers">("model");
  const acquirer = getCompany(pair.acquirer);
  const target = getCompany(pair.target);
  const result = useMemo(() => runMerger(acquirer, target, a), [acquirer, target, a]);
  const buyers = buyersFor(target.ticker);
  const cim = cimFor(target.ticker, target.name, target.description);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {MERGER_PRESETS.map((p) => {
          const on = p.acquirer === pair.acquirer && p.target === pair.target;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => setMerger({ acquirer: p.acquirer, target: p.target })}
              className={cn(
                "h-11 rounded-full border px-4 text-sm",
                on
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-elevated text-muted hover:text-fg",
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <SelectCo
          label="Acquirer"
          value={pair.acquirer}
          onChange={(t) => setMerger({ ...pair, acquirer: t })}
        />
        <SelectCo
          label="Target"
          value={pair.target}
          onChange={(t) => setMerger({ ...pair, target: t })}
        />
      </div>

      <Segmented
        value={view}
        onChange={setView}
        options={[
          { id: "model", label: "Accretion" },
          { id: "cim", label: "CIM teaser" },
          { id: "buyers", label: "Buyer list" },
        ]}
      />

      {view === "model" ? (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat
              label="Offer / sh"
              value={result.offerPrice != null ? fmtShare(result.offerPrice) : "n.a."}
              hint={target.price != null ? `Spot ${fmtShare(target.price)}` : "Private"}
            />
            <Stat
              label="Accretion"
              value={result.accretion != null ? fmtSignedPct(result.accretion) : "—"}
              tone={
                result.accretion == null ? "muted" : result.accretion >= 0 ? "up" : "down"
              }
              hint="Combined EPS vs stand-alone"
            />
            <Stat label="Consideration" value={fmtMoney(result.consideration)} />
            <Stat
              label="New shares"
              value={`${result.newShares.toFixed(0)}m`}
              hint={`${fmtPct(a.cashPct)} cash`}
            />
          </div>

          <Panel title="Deal terms">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <Assume label="Premium">
                <NumberField
                  value={a.premium * 100}
                  format={(n) => `${n.toFixed(0)}%`}
                  step={5}
                  onChange={(n) => setA({ ...a, premium: ingestPct(n) })}
                />
              </Assume>
              <Assume label="Cash mix">
                <NumberField
                  value={a.cashPct * 100}
                  format={(n) => `${n.toFixed(0)}%`}
                  step={5}
                  onChange={(n) => setA({ ...a, cashPct: Math.min(1, Math.max(0, ingestPct(n))) })}
                />
              </Assume>
              <Assume label="Cost synergies">
                <NumberField
                  value={a.synCost}
                  format={(n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}bn` : `${n.toFixed(0)}m`)}
                  step={50}
                  onChange={(n) => setA({ ...a, synCost: n })}
                />
              </Assume>
              <Assume label="Revenue synergies">
                <NumberField
                  value={a.synRev}
                  format={(n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}bn` : `${n.toFixed(0)}m`)}
                  step={50}
                  onChange={(n) => setA({ ...a, synRev: n })}
                />
              </Assume>
              <Assume label="New debt cost">
                <NumberField
                  value={a.debtRate * 100}
                  format={(n) => `${n.toFixed(1)}%`}
                  step={0.25}
                  onChange={(n) => setA({ ...a, debtRate: ingestPct(n) })}
                />
              </Assume>
              <Assume label="Tax">
                <NumberField
                  value={a.taxRate * 100}
                  format={(n) => `${n.toFixed(0)}%`}
                  step={1}
                  onChange={(n) => setA({ ...a, taxRate: ingestPct(n) })}
                />
              </Assume>
            </div>
          </Panel>

          <Panel title="EPS bridge">
            <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <Mini k={`${acquirer.ticker} NI`} v={fmtMoney(acquirer.financials.niM)} />
              <Mini k={`${target.ticker} NI`} v={fmtMoney(target.financials.niM)} />
              <Mini k="Synergies after tax" v={fmtMoney(result.synergyNi)} />
              <Mini k="After-tax interest" v={fmtMoney(result.extraInterest)} />
              <Mini k="Combined NI" v={fmtMoney(result.combinedNi)} />
              <Mini
                k="Stand-alone EPS"
                v={result.standAloneEps != null ? fmtShare(result.standAloneEps) : "—"}
              />
              <Mini
                k="Combined EPS"
                v={result.combinedEps != null ? fmtShare(result.combinedEps) : "—"}
              />
              <Mini k="Combined EV" v={fmtMoney(result.combinedEv)} />
            </dl>
          </Panel>
        </>
      ) : null}

      {view === "cim" ? (
        <Panel title={cim.title}>
          <article className="max-w-2xl whitespace-pre-wrap font-serif text-lg leading-relaxed text-fg">
            {cim.body}
          </article>
        </Panel>
      ) : null}

      {view === "buyers" ? (
        <Panel title={`Buyer list · ${target.name}`}>
          <ul className="divide-y divide-hairline">
            {buyers.map((b) => (
              <li key={b.name} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:gap-6">
                <div className="sm:w-52 shrink-0">
                  <div className="text-sm text-fg">{b.name}</div>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <Badge>{b.kind}</Badge>
                    <Badge
                      tone={
                        b.likelihood === "high" ? "up" : b.likelihood === "low" ? "down" : "warn"
                      }
                    >
                      {b.likelihood}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted">{b.rationale}</p>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}

function SelectCo({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (t: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-[0.12em] text-subtle">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-sm border border-border bg-elevated px-3 text-sm text-fg"
      >
        {UNIVERSE.map((c) => (
          <option key={c.ticker} value={c.ticker}>
            {c.ticker} — {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Assume({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-[0.12em] text-subtle">
        {label}
      </span>
      <div className="rounded-sm border border-border bg-elevated">{children}</div>
    </label>
  );
}

function Mini({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-[0.12em] text-subtle">{k}</dt>
      <dd className="mt-1 font-mono tabular text-fg">{v}</dd>
    </div>
  );
}
