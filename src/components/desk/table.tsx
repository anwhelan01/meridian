import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ModelTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: {
    label: string;
    cells: ReactNode[];
    tone?: "emphasis" | "total" | "muted";
  }[];
}) {
  return (
    <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2 pr-3 text-left text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
              {columns[0]}
            </th>
            {columns.slice(1).map((col) => (
              <th
                key={col}
                className="py-2 px-1 text-right text-[11px] font-medium uppercase tracking-[0.14em] text-subtle"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.label}
              className={cn(
                "border-b border-hairline",
                row.tone === "total" && "border-t border-border",
                row.tone === "emphasis" && "bg-elevated/50",
              )}
            >
              <th
                className={cn(
                  "py-2 pr-3 text-left font-medium text-muted",
                  row.tone === "total" && "text-fg",
                  row.tone === "muted" && "text-subtle font-normal",
                )}
              >
                {row.label}
              </th>
              {row.cells.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    "py-1.5 px-1 text-right font-mono text-xs tabular text-fg",
                    row.tone === "muted" && "text-subtle",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
