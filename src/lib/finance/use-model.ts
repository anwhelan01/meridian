import { useMemo } from "react";
import { getCompany } from "./universe";
import { runDcf } from "./dcf";
import { runLbo } from "./lbo";
import { runComps } from "./comps";
import { runStatements } from "./statements";
import { useAssumptions } from "@/lib/store";

export function useModel(ticker: string) {
  const company = useMemo(() => getCompany(ticker), [ticker]);
  const assumptions = useAssumptions(ticker);
  return useMemo(() => {
    const dcf = runDcf(company, assumptions.dcf);
    const lbo = runLbo(company, assumptions.lbo);
    const comps = runComps(company);
    const statements = runStatements(company, assumptions.dcf);
    return { company, assumptions, dcf, lbo, comps, statements };
  }, [company, assumptions]);
}
