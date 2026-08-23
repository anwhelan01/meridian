import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import {
  DESK_META,
  DESKS,
  UNIVERSE,
  beat,
  defaultAssumptions,
  enterpriseValueM,
  getCompany,
  getEarnings,
  runDcf,
  type DeskId,
} from "@/lib/finance";
import { fmtShare, fmtSignedPct } from "@/lib/format";
import { useDesk } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CommandPalette, CommandTrigger } from "./command-palette";
import { CoverageDesk } from "./desk/coverage";
import { DcfDesk } from "./desk/dcf-desk";
import { LboDesk } from "./desk/lbo-desk";
import { CompsDesk } from "./desk/comps-desk";
import { StatementsDesk } from "./desk/statements-desk";
import { MergerDesk } from "./desk/merger-desk";
import { NotesDesk } from "./desk/notes-desk";
import { KycDesk } from "./desk/kyc-desk";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tone } from "./desk/cells";
import { useModel } from "@/lib/finance/use-model";

export function Shell({ ticker, desk }: { ticker: string; desk: DeskId }) {
  const navigate = useNavigate();
  const company = getCompany(ticker);
  const reset = useDesk((s) => s.reset);
  const [cmd, setCmd] = useState(false);

  useEffect(() => {
    void useDesk.persist.rehydrate();
  }, []);

  function setDesk(next: DeskId) {
    navigate({ to: "/", search: { t: ticker, desk: next } });
  }
  function setTicker(next: string) {
    navigate({ to: "/", search: { t: next, desk } });
  }

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
      >
        Skip to desk
      </a>
      <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <aside className="hidden border-r border-border lg:flex lg:min-h-dvh lg:flex-col">
          <div className="px-5 pt-6 pb-4">
            <Wordmark />
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Models. Memos. Coverage.
            </p>
          </div>
          <nav className="flex-1 overflow-y-auto px-2 pb-6">
            {UNIVERSE.map((c) => {
              const dcf = runDcf(c, defaultAssumptions(c).dcf);
              const on = c.ticker === company.ticker;
              return (
                <button
                  key={c.ticker}
                  type="button"
                  onClick={() => setTicker(c.ticker)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors duration-150",
                    on ? "bg-elevated" : "hover:bg-elevated/60",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-xs text-accent">{c.ticker}</span>
                      <span className="truncate text-sm text-fg">{c.name}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-subtle">{c.sector}</div>
                  </div>
                  <Tone n={dcf.upsideExit}>
                    <span className="text-xs">
                      {dcf.upsideExit != null ? fmtSignedPct(dcf.upsideExit, 0) : "—"}
                    </span>
                  </Tone>
                </button>
              );
            })}
          </nav>
          <p className="px-5 pb-5 text-xs leading-relaxed text-subtle">
            Illustrative close, 21 Aug 2026. Not live market data. Not advice.
          </p>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-border bg-bg/95 backdrop-blur-sm">
            <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
              <div className="lg:hidden">
                <Wordmark />
              </div>
              <CommandTrigger onClick={() => setCmd(true)} />
              {desk !== "coverage" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:inline-flex"
                  onClick={() => reset(company.ticker)}
                >
                  <RotateCcw className="size-3.5" />
                  Reset case
                </Button>
              ) : null}
            </div>
            <div className="px-4 pb-2 lg:hidden sm:px-6">
              <select
                className="h-11 w-full rounded-md border border-border bg-elevated px-3 text-sm text-fg"
                value={company.ticker}
                onChange={(e) => setTicker(e.target.value)}
                aria-label="Name"
              >
                {UNIVERSE.map((c) => (
                  <option key={c.ticker} value={c.ticker}>
                    {c.ticker} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
              {DESKS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDesk(d)}
                  className={cn(
                    "h-11 shrink-0 rounded-full px-3.5 text-sm whitespace-nowrap",
                    desk === d
                      ? "bg-accent text-accent-fg"
                      : "text-muted hover:bg-elevated hover:text-fg",
                  )}
                >
                  {DESK_META[d].label}
                </button>
              ))}
            </div>
          </header>

          <main id="main" className="px-4 py-6 sm:px-6 sm:py-8">
            {desk !== "coverage" && desk !== "kyc" ? (
              <CompanyBand ticker={company.ticker} />
            ) : null}
            {desk === "coverage" && <CoverageDesk ticker={company.ticker} />}
            {desk === "dcf" && <DcfDesk ticker={company.ticker} />}
            {desk === "lbo" && <LboDesk ticker={company.ticker} />}
            {desk === "comps" && <CompsDesk ticker={company.ticker} />}
            {desk === "statements" && <StatementsDesk ticker={company.ticker} />}
            {desk === "merger" && <MergerDesk />}
            {desk === "research" && <NotesDesk ticker={company.ticker} kind="research" />}
            {desk === "ic" && <NotesDesk ticker={company.ticker} kind="ic" />}
            {desk === "kyc" && <KycDesk />}
          </main>
        </div>
      </div>
      <CommandPalette ticker={company.ticker} open={cmd} onOpenChange={setCmd} />
    </div>
  );
}

function Wordmark() {
  return (
    <div className="flex items-center gap-2">
      <svg width="18" height="18" viewBox="0 0 32 32" aria-hidden="true" className="text-fg">
        <rect width="32" height="32" rx="6" fill="currentColor" />
        <circle cx="16" cy="16" r="5.5" fill="none" stroke="var(--color-bg)" strokeWidth="1.6" />
        <line x1="16" y1="6" x2="16" y2="26" stroke="var(--color-bg)" strokeWidth="1.6" />
      </svg>
      <span className="font-serif text-xl leading-none text-fg">Meridian</span>
    </div>
  );
}

function CompanyBand({ ticker }: { ticker: string }) {
  const { company: c, dcf } = useModel(ticker);
  const ev = enterpriseValueM(c);
  const print = getEarnings(ticker);
  const revBeat = beat(print.revActualM, print.revEstM);
  return (
    <div className="mb-6 space-y-5 border-b border-border pb-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-serif text-3xl text-fg sm:text-4xl">{c.name}</h1>
          <Badge>{c.listing === "private" ? "Private" : c.ticker}</Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{c.description}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 font-mono tabular sm:grid-cols-4 sm:gap-6">
        <BandStat label="Last" value={c.price != null ? fmtShare(c.price) : "—"} />
        <BandStat
          label="DCF / sh"
          value={dcf.perShareExit != null ? fmtShare(dcf.perShareExit) : "—"}
        />
        <div>
          <div className="text-xs uppercase tracking-[0.14em] text-subtle">Upside</div>
          <div className="mt-1 text-lg">
            <Tone n={dcf.upsideExit}>
              {dcf.upsideExit != null ? fmtSignedPct(dcf.upsideExit) : "—"}
            </Tone>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[0.14em] text-subtle">{print.period}</div>
          <div className="mt-1 text-lg">
            <Tone n={revBeat}>{revBeat != null ? fmtSignedPct(revBeat) : "—"}</Tone>
          </div>
        </div>
      </div>
      <span className="sr-only">
        EV {ev != null ? ev.toFixed(0) : "n.a."}. {c.snapshot}
      </span>
    </div>
  );
}

function BandStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-[0.14em] text-subtle">{label}</div>
      <div className="mt-1 text-lg text-fg">{value}</div>
    </div>
  );
}
