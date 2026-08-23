import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { DEFAULT_TICKER, UNIVERSE, isDeskId, type DeskId } from "@/lib/finance";

type Search = {
  t: string;
  desk: DeskId;
};

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const t = typeof search.t === "string" ? search.t.toUpperCase() : DEFAULT_TICKER;
    const known = UNIVERSE.some((c) => c.ticker === t) ? t : DEFAULT_TICKER;
    return {
      t: known,
      desk: isDeskId(search.desk) ? search.desk : "coverage",
    };
  },
  component: Home,
});

function Home() {
  const { t, desk } = Route.useSearch();
  return <Shell ticker={t} desk={desk} />;
}
