import { fmtMoney } from "@/lib/format";
import { useModel } from "@/lib/finance/use-model";
import { Panel } from "./cells";
import { ModelTable } from "./table";

export function StatementsDesk({ ticker }: { ticker: string }) {
  const { statements } = useModel(ticker);
  const y = statements.years;

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm text-muted">
        Linked three-statement roll-forward using the same growth, margin, tax, capex and NWC
        path as the DCF. Cash is the residual. Debt is held constant.
      </p>
      <Panel title="Income statement">
        <ModelTable
          columns={["", ...y.map((r) => r.label)]}
          rows={[
            { label: "Revenue", cells: y.map((r) => fmtMoney(r.revenue)) },
            { label: "COGS", cells: y.map((r) => fmtMoney(r.cogs)), tone: "muted" },
            { label: "Gross profit", cells: y.map((r) => fmtMoney(r.grossProfit)) },
            { label: "SG&A (plug)", cells: y.map((r) => fmtMoney(r.sga)), tone: "muted" },
            { label: "D&A", cells: y.map((r) => fmtMoney(r.da)), tone: "muted" },
            { label: "EBIT", cells: y.map((r) => fmtMoney(r.ebit)), tone: "emphasis" },
            { label: "Interest", cells: y.map((r) => fmtMoney(r.interest)), tone: "muted" },
            { label: "Tax", cells: y.map((r) => fmtMoney(r.tax)), tone: "muted" },
            { label: "Net income", cells: y.map((r) => fmtMoney(r.ni)), tone: "total" },
          ]}
        />
      </Panel>
      <Panel title="Cash flow">
        <ModelTable
          columns={["", ...y.map((r) => r.label)]}
          rows={[
            { label: "Net income", cells: y.map((r) => fmtMoney(r.ni)) },
            { label: "D&A", cells: y.map((r) => fmtMoney(r.da)), tone: "muted" },
            { label: "Δ NWC", cells: y.map((r) => fmtMoney(-r.dnwc)), tone: "muted" },
            { label: "Cash from ops", cells: y.map((r) => fmtMoney(r.cfo)), tone: "emphasis" },
            { label: "Capex", cells: y.map((r) => fmtMoney(r.cfi)) },
            { label: "Change in cash", cells: y.map((r) => fmtMoney(r.deltaCash)), tone: "total" },
          ]}
        />
      </Panel>
      <Panel title="Balance sheet">
        <ModelTable
          columns={["", ...y.map((r) => r.label)]}
          rows={[
            { label: "Cash", cells: y.map((r) => fmtMoney(r.cash)) },
            { label: "NWC", cells: y.map((r) => fmtMoney(r.nwc)), tone: "muted" },
            { label: "PPE", cells: y.map((r) => fmtMoney(r.ppe)) },
            { label: "Total assets", cells: y.map((r) => fmtMoney(r.totalAssets)), tone: "emphasis" },
            { label: "Debt", cells: y.map((r) => fmtMoney(r.debt)) },
            { label: "Equity", cells: y.map((r) => fmtMoney(r.equity)) },
            { label: "Liab. + equity", cells: y.map((r) => fmtMoney(r.totalLiabEq)), tone: "total" },
          ]}
        />
        <p className="mt-3 text-xs text-subtle">
          Balance check is a residual identity, not a full three-way plug. Use DCF for valuation.
        </p>
      </Panel>
    </div>
  );
}
