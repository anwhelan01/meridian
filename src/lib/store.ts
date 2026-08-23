import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  UNIVERSE,
  defaultAssumptions,
  getCompany,
  type AssumptionBundle,
  type DcfAssumptions,
  type LboAssumptions,
} from "@/lib/finance";

type Notes = Record<string, { text: string; source: "local" | "grok"; at: number }>;

type DeskState = {
  assumptions: Record<string, AssumptionBundle>;
  notes: Notes;
  merger: { acquirer: string; target: string };
  patchDcf: (ticker: string, patch: Partial<DcfAssumptions> | { growth: number[] }) => void;
  setDcfGrowth: (ticker: string, index: number, value: number) => void;
  patchLbo: (ticker: string, patch: Partial<LboAssumptions>) => void;
  reset: (ticker: string) => void;
  setNote: (key: string, text: string, source: "local" | "grok") => void;
  setMerger: (pair: { acquirer: string; target: string }) => void;
};

const DEFAULTS: Record<string, AssumptionBundle> = Object.fromEntries(
  UNIVERSE.map((c) => [c.ticker, defaultAssumptions(c)]),
);

function bundle(ticker: string, current?: AssumptionBundle): AssumptionBundle {
  return current ?? DEFAULTS[ticker] ?? defaultAssumptions(getCompany(ticker));
}

export const useDesk = create<DeskState>()(
  persist(
    (set) => ({
      assumptions: {},
      notes: {},
      merger: { acquirer: "MSFT", target: "ADBE" },
      patchDcf: (ticker, patch) =>
        set((s) => {
          const cur = bundle(ticker, s.assumptions[ticker]);
          return {
            assumptions: {
              ...s.assumptions,
              [ticker]: { ...cur, dcf: { ...cur.dcf, ...patch } },
            },
          };
        }),
      setDcfGrowth: (ticker, index, value) =>
        set((s) => {
          const cur = bundle(ticker, s.assumptions[ticker]);
          const growth = [...cur.dcf.growth];
          growth[index] = value;
          return {
            assumptions: {
              ...s.assumptions,
              [ticker]: { ...cur, dcf: { ...cur.dcf, growth } },
            },
          };
        }),
      patchLbo: (ticker, patch) =>
        set((s) => {
          const cur = bundle(ticker, s.assumptions[ticker]);
          return {
            assumptions: {
              ...s.assumptions,
              [ticker]: { ...cur, lbo: { ...cur.lbo, ...patch } },
            },
          };
        }),
      reset: (ticker) =>
        set((s) => {
          const next = { ...s.assumptions };
          delete next[ticker];
          return { assumptions: next };
        }),
      setNote: (key, text, source) =>
        set((s) => ({
          notes: { ...s.notes, [key]: { text, source, at: Date.now() } },
        })),
      setMerger: (pair) => set({ merger: pair }),
    }),
    { name: "meridian.desk.v1", skipHydration: true },
  ),
);

export function useAssumptions(ticker: string): AssumptionBundle {
  return useDesk((s) => s.assumptions[ticker] ?? DEFAULTS[ticker]!);
}
