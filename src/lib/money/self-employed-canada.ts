// Self-employed income tax in Canada (2026): federal + provincial tax, both halves of CPP/CPP2, instalments.
// Builds on canadaTax() so the brackets and credits live in one place. Quebec is left out (QPP, own return).
// Sources: CRA "Contributions to the CPP" (11.9% on 3,500 to 74,600; CPP2 8% to 85,000), CRA "Required tax instalments"
// (due 15 Mar, 15 Jun, 15 Sep, 15 Dec; over 3,000 owing in this year and one of the two before), all checked 2026-12-05.
import { canadaTax, PROVINCES, CPP } from './canada-income-tax.ts';

export const SE_PROVINCES = Object.fromEntries(Object.entries(PROVINCES).filter(([k]) => k !== 'QC'));
export const INSTALMENT_THRESHOLD = 3000;
export const INSTALMENT_DATES = ['15 March 2026', '15 June 2026', '15 September 2026', '15 December 2026'];
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;

export interface SeInput { prov: string; net: number; other: number; rrsp: number; priorTax?: number }
export function seCanada(inp: SeInput) {
  const r = canadaTax({ prov: inp.prov, employment: 0, other: pos(inp.other), rrsp: pos(inp.rrsp), se: pos(inp.net) });
  const cpp = r2(r.seCpp + r.seCpp2);
  const owing = r2(r.incomeTax + cpp);
  const need = owing > INSTALMENT_THRESHOLD;
  const each = r2(owing / 4);
  const prior = inp.priorTax !== undefined && inp.priorTax > 0 ? r2(pos(inp.priorTax) / 4) : null;
  const gross = pos(inp.net) + pos(inp.other);
  return {
    ...r, cpp, owing, need, each, prior,
    keep: r2(gross - owing), employerHalf: r2(r.seCpp / 2), deduction: r.seDeduction,
    share: gross > 0 ? owing / gross : 0,
    maxCpp: r2((CPP.ympe - CPP.exempt) * 0.119 + (CPP.yampe - CPP.ympe) * 0.08),
  };
}
