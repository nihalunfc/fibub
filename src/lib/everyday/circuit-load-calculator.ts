// Circuit load maths (plain TypeScript, no DOM). Watts = volts x amps (single-phase, power factor 1 assumed).
export type Load = { name: string; watts: number; qty: number; cont: boolean; on: boolean };
export const BREAKERS: Record<number, number[]> = {
  120: [15, 20, 30, 40, 50],
  230: [6, 10, 16, 20, 25, 32, 40, 50, 63],
  240: [15, 20, 30, 40, 50, 60],
};
// NEC 210.20(A): the breaker must carry continuous load x 1.25 + non-continuous load x 1.
export function circuitLoad(loads: Load[], volts: number, breaker: number, rule: 'nec' | 'full') {
  const on = loads.filter((l) => l.on && l.watts > 0 && l.qty > 0);
  const contW = on.filter((l) => l.cont).reduce((s, l) => s + l.watts * l.qty, 0);
  const otherW = on.filter((l) => !l.cont).reduce((s, l) => s + l.watts * l.qty, 0);
  const totalW = contW + otherW;
  const totalA = totalW / volts;
  const k = rule === 'nec' ? 1.25 : 1;
  const effA = (contW * k + otherW) / volts; // amps the breaker must be sized for
  const headA = breaker - effA;
  const headW = headA * volts / (rule === 'nec' ? 1 : 1); // spare watts if the new load is non-continuous
  const headContW = (headA * volts) / k; // spare watts if the new load is continuous
  return { contW, otherW, totalW, totalA, effA, headA, headW, headContW, pct: (effA / breaker) * 100, ok: effA <= breaker + 1e-9, limitContW: (breaker * volts) / k };
}
