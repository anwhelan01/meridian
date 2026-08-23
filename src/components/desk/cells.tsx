import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { parseNumeric } from "@/lib/format";

export function Stat({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "up" | "down" | "muted";
}) {
  return (
    <div className="min-w-0">
      <div className="text-xs uppercase tracking-[0.14em] text-subtle">{label}</div>
      <div
        className={cn(
          "mt-1 font-mono text-lg tabular leading-none sm:text-xl",
          tone === "up" && "text-up",
          tone === "down" && "text-down",
          tone === "muted" && "text-muted",
          !tone && "text-fg",
        )}
      >
        {value}
      </div>
      {hint ? <div className="mt-1 text-xs text-muted">{hint}</div> : null}
    </div>
  );
}

export function NumberField({
  value,
  onChange,
  format,
  step = 0.1,
  suffix,
  className,
}: {
  value: number;
  onChange: (n: number) => void;
  format: (n: number) => string;
  step?: number;
  suffix?: string;
  className?: string;
}) {
  const [raw, setRaw] = useState(format(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setRaw(format(value));
  }, [value, format, focused]);

  return (
    <input
      className={cn(
        "h-11 w-full min-w-0 rounded-xs border border-transparent bg-transparent px-2 text-right font-mono text-sm tabular text-fg outline-none hover:border-border focus:border-accent/50 focus:bg-elevated",
        className,
      )}
      value={focused ? raw : format(value)}
      onFocus={() => {
        setFocused(true);
        setRaw(String(value));
      }}
      onChange={(e) => setRaw(e.target.value)}
      onBlur={() => {
        setFocused(false);
        const n = parseNumeric(raw);
        if (n != null) onChange(n);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "ArrowUp") {
          e.preventDefault();
          onChange(value + step);
        }
        if (e.key === "ArrowDown") {
          e.preventDefault();
          onChange(value - step);
        }
      }}
      inputMode="decimal"
      aria-label={suffix}
    />
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-surface p-4 shadow-panel sm:p-5",
        className,
      )}
    >
      {title ? (
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-subtle">
            {title}
          </h2>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function Tone({ n, children }: { n: number | null | undefined; children: ReactNode }) {
  const tone = n == null || !Number.isFinite(n) ? "text-muted" : n > 0 ? "text-up" : n < 0 ? "text-down" : "text-fg";
  return <span className={cn("tabular font-mono", tone)}>{children}</span>;
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.id)}
            className={cn(
              "h-11 rounded-full border px-4 text-sm",
              on
                ? "border-accent bg-accent text-accent-fg"
                : "border-border bg-elevated text-muted hover:text-fg",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
