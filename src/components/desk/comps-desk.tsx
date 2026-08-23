import { fmtMoney, fmtMult, fmtPct, fmtShare } from "@/lib/format";
import { useModel } from "@/lib/finance/use-model";
import { Panel, Stat } from "./cells";
import { cn } from "@/lib/utils";

export function CompsDesk({ ticker }: { ticker: string }) {
  const { company: c, comps } = useModel(ticker);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat
          label="Peer EV/EBITDA"
          value={fmtMult(comps.median.evEbitda)}
          hint="Median of peers"
        />
        <Stat
          label="Implied / sh"
          value={
            comps.impliedShare.ebitda != null ? fmtShare(comps.impliedShare.ebitda) : "—"
          }
          hint="Median × LTM EBITDA"
        />
        <Stat label="Peer EV/Sales" value={fmtMult(comps.median.evSales)} />
        <Stat label="Peer P/E" value={fmtMult(comps.median.pe)} />
      </div>

      <Panel title="Trading multiples">
        <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[40rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Name", "EV", "EV/Sales", "EV/EBITDA", "EV/EBIT", "P/E", "EBITDA mg"].map(
                  (h, i) => (
                    <th
                      key={h}
                      className={cn(
                        "py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-subtle",
                        i === 0 ? "text-left pr-3" : "text-right px-2",
                      )}
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {comps.rows.map((r) => (
                <tr
                  key={r.row.ticker}
                  className={cn(
                    "border-b border-hairline",
                    r.isSubject && "bg-elevated/60",
                  )}
                >
                  <td className="py-2.5 pr-3">
                    <span className="font-mono text-xs text-accent">{r.row.ticker}</span>
                    <span className="ml-2 text-fg">{r.row.name}</span>
                    {r.isSubject ? (
                      <span className="ml-2 text-[11px] uppercase tracking-wider text-subtle">
                        subject
                      </span>
                    ) : null}
                  </td>
                  <td className="px-2 text-right font-mono tabular">{fmtMoney(r.row.evM)}</td>
                  <td className="px-2 text-right font-mono tabular">{fmtMult(r.evSales)}</td>
                  <td className="px-2 text-right font-mono tabular">{fmtMult(r.evEbitda)}</td>
                  <td className="px-2 text-right font-mono tabular">{fmtMult(r.evEbit)}</td>
                  <td className="px-2 text-right font-mono tabular">{fmtMult(r.pe)}</td>
                  <td className="px-2 text-right font-mono tabular">{fmtPct(r.ebitdaMargin)}</td>
                </tr>
              ))}
              <tr className="border-t border-border">
                <td className="py-2.5 pr-3 font-medium">Peer median</td>
                <td />
                <td className="px-2 text-right font-mono tabular">{fmtMult(comps.median.evSales)}</td>
                <td className="px-2 text-right font-mono tabular">{fmtMult(comps.median.evEbitda)}</td>
                <td className="px-2 text-right font-mono tabular">{fmtMult(comps.median.evEbit)}</td>
                <td className="px-2 text-right font-mono tabular">{fmtMult(comps.median.pe)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Implied value of subject">
        <div className="grid gap-4 sm:grid-cols-3">
          <Implied
            method="EV / Sales"
            ev={comps.impliedEv.sales}
            share={comps.impliedShare.sales}
            spot={c.price}
          />
          <Implied
            method="EV / EBITDA"
            ev={comps.impliedEv.ebitda}
            share={comps.impliedShare.ebitda}
            spot={c.price}
          />
          <Implied
            method="EV / EBIT"
            ev={comps.impliedEv.ebit}
            share={comps.impliedShare.ebit}
            spot={c.price}
          />
        </div>
      </Panel>
    </div>
  );
}

function Implied({
  method,
  ev,
  share,
  spot,
}: {
  method: string;
  ev: number;
  share: number | null;
  spot: number | null;
}) {
  return (
    <div className="rounded-md border border-border bg-elevated p-4">
      <div className="text-[11px] uppercase tracking-[0.14em] text-subtle">{method}</div>
      <div className="mt-2 font-mono text-xl tabular">{share != null ? fmtShare(share) : "—"}</div>
      <div className="mt-1 text-xs text-muted">EV {fmtMoney(ev)}</div>
      {share != null && spot != null ? (
        <div className={cn("mt-2 text-xs", share >= spot ? "text-up" : "text-down")}>
          {(((share - spot) / spot) * 100).toFixed(1)}% vs spot
        </div>
      ) : null}
    </div>
  );
}
