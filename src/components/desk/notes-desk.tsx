import { useMemo, useState } from "react";
import { PenLine } from "lucide-react";
import {
  beat,
  getEarnings,
  localEarningsNote,
  localIcMemo,
  localResearchNote,
  modelSnapshot,
} from "@/lib/finance";
import { draftWithGrok } from "@/lib/draft-ai";
import { fmtMoney, fmtSignedPct } from "@/lib/format";
import { useDesk } from "@/lib/store";
import { useModel } from "@/lib/finance/use-model";
import { Button } from "@/components/ui/button";
import { Panel, Segmented, Stat, Tone } from "./cells";

export function NotesDesk({
  ticker,
  kind,
}: {
  ticker: string;
  kind: "research" | "ic";
}) {
  const { company, dcf, lbo, comps } = useModel(ticker);
  const [mode, setMode] = useState<"initiation" | "earnings">("initiation");
  const noteKind = kind === "ic" ? "ic" : mode;
  const key = `${noteKind}:${ticker}`;
  const stored = useDesk((s) => s.notes[key]);
  const setNote = useDesk((s) => s.setNote);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const print = getEarnings(ticker);
  const revBeat = beat(print.revActualM, print.revEstM);
  const epsBeat =
    print.epsActual != null && print.epsEst != null
      ? beat(print.epsActual, print.epsEst)
      : null;

  const local = useMemo(() => {
    if (kind === "ic") return localIcMemo(company, lbo, dcf);
    if (mode === "earnings") return localEarningsNote(company, dcf);
    return localResearchNote(company, dcf, comps);
  }, [kind, mode, company, lbo, dcf, comps]);

  const text = stored?.text ?? local;

  async function rewrite() {
    setBusy(true);
    setError(null);
    try {
      const res = await draftWithGrok({
        data: {
          kind: kind === "ic" ? "ic" : mode === "earnings" ? "research" : "research",
          snapshot: {
            ...modelSnapshot(company, dcf, lbo, comps),
            noteType: kind === "ic" ? "ic" : mode,
          },
        },
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setNote(key, res.text, "grok");
    } catch {
      setError("Draft failed. The local note is still on the blotter.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="text-xs uppercase tracking-[0.18em] text-subtle">
            {kind === "ic" ? "Investment committee" : "Equity research"}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-fg">
            {kind === "ic"
              ? `${company.name} IC memo`
              : mode === "earnings"
                ? `${company.ticker} ${print.period}`
                : `${company.ticker} initiation`}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Built from the live DCF, LBO and comps on this desk. Rewrite with Grok
            for a full narrative — one pass, from these figures only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setNote(key, local, "local")}
          >
            Reset to model note
          </Button>
          <Button size="sm" onClick={rewrite} disabled={busy}>
            <PenLine className="size-3.5" />
            {busy ? "Drafting…" : "Rewrite with Grok"}
          </Button>
        </div>
      </div>

      {kind === "research" ? (
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { id: "initiation", label: "Initiation" },
            { id: "earnings", label: "Earnings" },
          ]}
        />
      ) : null}

      {kind === "research" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat
            label="Revenue"
            value={fmtMoney(print.revActualM)}
            hint={`Est ${fmtMoney(print.revEstM)}`}
          />
          <Stat
            label="vs street"
            value={revBeat != null ? fmtSignedPct(revBeat) : "—"}
            tone={revBeat == null ? "muted" : revBeat >= 0 ? "up" : "down"}
            hint={print.period}
          />
          <Stat
            label="EPS"
            value={
              print.epsActual != null ? print.epsActual.toFixed(2) : "n.a."
            }
            hint={
              print.epsEst != null ? `Est ${print.epsEst.toFixed(2)}` : "Private pack"
            }
          />
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-[0.14em] text-subtle">EPS vs est</div>
            <div className="mt-1 font-mono text-lg tabular leading-none sm:text-xl">
              <Tone n={epsBeat}>{epsBeat != null ? fmtSignedPct(epsBeat) : "—"}</Tone>
            </div>
            <div className="mt-1 text-xs text-muted">{print.reportDate}</div>
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-md border border-down/40 bg-down/10 px-4 py-3 text-sm text-down">
          {error}
        </p>
      ) : null}

      <Panel
        title={stored?.source === "grok" ? "Grok draft" : "Desk draft"}
        action={
          stored?.source === "grok" ? (
            <span className="text-xs uppercase tracking-wider text-subtle">AI</span>
          ) : null
        }
      >
        {busy ? (
          <div className="space-y-3" aria-busy="true">
            <div className="h-4 w-2/3 animate-pulse rounded-xs bg-elevated" />
            <div className="h-4 w-full animate-pulse rounded-xs bg-elevated" />
            <div className="h-4 w-5/6 animate-pulse rounded-xs bg-elevated" />
            <div className="h-4 w-full animate-pulse rounded-xs bg-elevated" />
            <div className="h-4 w-3/4 animate-pulse rounded-xs bg-elevated" />
          </div>
        ) : (
          <article className="max-w-2xl whitespace-pre-wrap font-serif text-lg leading-relaxed text-fg">
            {text}
          </article>
        )}
      </Panel>
    </div>
  );
}
