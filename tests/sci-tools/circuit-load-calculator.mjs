// #T1214 Circuit load calculator. The maths is watts / volts with the NEC 125 % factor on continuous load
// (src/lib/everyday/circuit-load-calculator.ts), which assumes a power factor of 1 by design.
// Pinned here against the LED-tube measurements in Infante and Querikiol (2026), ETASR 16(4): 38513-38524,
// doi:10.48084/etasr.16821 (CC BY 4.0): one FSL T8 18 W tube draws 16.87 W at a power factor of 0.51204
// (28.3 VAR and 16.87 W give 32.9467 VA), so the breaker sees 1 / 0.51204 = 1.953 times the wattage current.
import { circuitLoad, BREAKERS } from '../../src/lib/everyday/circuit-load-calculator.ts';

const W_TUBE = 16.87, VA_TUBE = 32.9467, PF = 16.87 / Math.hypot(16.87, 28.3);
const tubes = (per, qty, rule, b = 16, v = 230) => circuitLoad([{ name: 'LED tube', watts: per, qty, cont: true, on: true }], v, b, rule);
/** The largest quantity that still fits, found by asking the tool one tube at a time. */
const fits = (per, rule, b = 16) => { let n = 0; while (tubes(per, n + 1, rule, b).ok && n < 2000) n++; return n; };

export default async (check, h) => {
  const w18 = tubes(W_TUBE, 18, 'full'), va18 = tubes(VA_TUBE, 18, 'full');
  h.near('circuit load: 18 LED tubes entered as watts, total watts', w18.totalW, 303.66, 5e-3);
  h.near('circuit load: 18 LED tubes entered as watts, amps', w18.totalA, 1.320261, 1e-5);
  h.near('circuit load: 18 LED tubes entered as watts, per cent of a 16 A breaker', w18.pct, 8.251630, 1e-5);
  h.near('circuit load: 18 LED tubes entered as volt-amps, total', va18.totalW, 593.0406, 1e-3);
  h.near('circuit load: 18 LED tubes entered as volt-amps, amps', va18.totalA, 2.578437, 1e-5);
  h.near('circuit load: 18 LED tubes entered as volt-amps, per cent of a 16 A breaker', va18.pct, 16.11523, 1e-4);
  h.rel('circuit load: the two readings differ by exactly 1 / power factor', va18.totalA / w18.totalA, 1 / PF, 1e-5);

  const nec = tubes(VA_TUBE, 18, 'nec');
  h.near('circuit load: the 80 % rule sizes the breaker at 1.25 x the current', nec.effA, 2.578437 * 1.25, 1e-5);
  h.near('circuit load: the 80 % rule leaves the load unchanged', nec.totalA, va18.totalA, 1e-12);
  h.near('circuit load: spare continuous watts are the 80 % limit minus the load', nec.headContW, (16 * 230) / 1.25 - va18.totalW, 1e-6);

  check('circuit load: 111 tubes fit by volt-amps and 218 by watts (100 % rule)', fits(VA_TUBE, 'full') === 111 && fits(W_TUBE, 'full') === 218);
  check('circuit load: 89 tubes fit by volt-amps and 174 by watts (80 % rule)', fits(VA_TUBE, 'nec') === 89 && fits(W_TUBE, 'nec') === 174);
  check('circuit load: the 112th tube by volt-amps is the first over the breaker', !tubes(VA_TUBE, 112, 'full').ok && tubes(VA_TUBE, 111, 'full').ok);

  const empty = circuitLoad([], 230, 16, 'full'), zero = tubes(VA_TUBE, 0, 'full');
  check('circuit load: an empty circuit is 0 A with the whole breaker spare', empty.totalA === 0 && empty.effA === 0 && empty.headA === 16 && empty.ok);
  check('circuit load: a zero quantity is ignored', zero.totalW === 0 && zero.totalA === 0);
  check('circuit load: every 230 V breaker in the list takes about twice as many tubes by watts as by volt-amps', BREAKERS[230].every((b) => { const q = fits(W_TUBE, 'full', b) / fits(VA_TUBE, 'full', b); return q > 1.94 && q < 1.99; }));
};
