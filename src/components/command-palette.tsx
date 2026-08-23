import { useEffect, useState, type ReactNode } from "react";
import { Command } from "cmdk";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { DESK_META, DESKS, UNIVERSE, type DeskId } from "@/lib/finance";
import { cn } from "@/lib/utils";

const ALIASES: { cmd: string; desk: DeskId; hint: string }[] = [
  { cmd: "/earnings", desk: "research", hint: "Post-earnings note" },
  { cmd: "/cim", desk: "merger", hint: "CIM teaser" },
  { cmd: "/buyers", desk: "merger", hint: "Buyer list" },
  { cmd: "/nav", desk: "kyc", hint: "NAV tie-out" },
  { cmd: "/gl", desk: "kyc", hint: "GL reconciliation" },
  { cmd: "/3-statement-model", desk: "statements", hint: "Linked statements" },
];

export function CommandPalette({
  ticker,
  open,
  onOpenChange,
}: {
  ticker: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function go(t: string, desk: DeskId) {
    navigate({ to: "/", search: { t, desk } });
    onOpenChange(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24">
      <button
        type="button"
        className="absolute inset-0 bg-bg/70"
        aria-label="Close command"
        onClick={() => onOpenChange(false)}
      />
      <Command
        label="Command"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-lg border border-border bg-surface shadow-panel"
      >
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search className="size-4 text-subtle" />
          <Command.Input
            autoFocus
            placeholder="Name, ticker, or /dcf /lbo /earnings…"
            className="h-12 w-full bg-transparent text-sm text-fg outline-none placeholder:text-subtle"
          />
        </div>
        <Command.List className="max-h-[min(24rem,60dvh)] overflow-y-auto p-2">
          <Command.Empty className="px-3 py-6 text-sm text-muted">
            No match.
          </Command.Empty>
          <Command.Group
            heading="Names"
            className="px-1 py-1 text-xs uppercase tracking-[0.14em] text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
          >
            {UNIVERSE.map((c) => (
              <Item
                key={c.ticker}
                value={`${c.ticker} ${c.name} ${c.sector}`}
                onSelect={() => go(c.ticker, "dcf")}
              >
                <span className="font-mono text-accent">{c.ticker}</span>
                <span>{c.name}</span>
                <span className="ml-auto text-subtle">{c.sector}</span>
              </Item>
            ))}
          </Command.Group>
          <Command.Group
            heading="Desks"
            className="px-1 py-1 text-xs uppercase tracking-[0.14em] text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
          >
            {DESKS.map((d) => (
              <Item
                key={d}
                value={`/${d} ${DESK_META[d].label} ${DESK_META[d].hint}`}
                onSelect={() => go(ticker, d)}
              >
                <span className="font-mono text-accent">/{d}</span>
                <span>{DESK_META[d].label}</span>
                <span className="ml-auto text-subtle">{DESK_META[d].hint}</span>
              </Item>
            ))}
          </Command.Group>
          <Command.Group
            heading="Aliases"
            className="px-1 py-1 text-xs uppercase tracking-[0.14em] text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
          >
            {ALIASES.map((a) => (
              <Item
                key={a.cmd}
                value={`${a.cmd} ${a.hint}`}
                onSelect={() => go(ticker, a.desk)}
              >
                <span className="font-mono text-accent">{a.cmd}</span>
                <span className="ml-auto text-subtle">{a.hint}</span>
              </Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}

function Item({
  value,
  onSelect,
  children,
}: {
  value: string;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-fg",
        "data-[selected=true]:bg-elevated",
      )}
    >
      {children}
    </Command.Item>
  );
}

export function CommandTrigger({ onClick }: { onClick: () => void }) {
  const [mod, setMod] = useState("⌘");
  useEffect(() => {
    if (typeof navigator !== "undefined" && /Win|Linux/i.test(navigator.platform)) {
      setMod("Ctrl");
    }
  }, []);
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-elevated px-3 text-sm text-muted hover:text-fg sm:max-w-xs"
    >
      <Search className="size-4 shrink-0" />
      <span className="truncate">Search desk</span>
      <kbd className="ml-auto hidden font-mono text-xs text-subtle sm:inline">
        {mod}K
      </kbd>
    </button>
  );
}
