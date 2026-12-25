// Tensor calculator: every component (Christoffel, Riemann, Ricci, Ricci scalar, Einstein, Kretschmann) of 12 metrics
// against sympy, evaluated at a fixed point. The sympy numbers were written by a scratch script (tests/research2/tensor-calculator.ref.json).
import { readFileSync } from 'node:fs';
import { computeTensors, TensorError, TENSOR_PRESETS } from '../../src/lib/sci/tensor-calculator.ts';
const CASES = JSON.parse(readFileSync(new URL('./tensor-calculator.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const flat = (x) => (Array.isArray(x) ? x.flatMap(flat) : [x]);
function worst(a, b) { const A = flat(a), B = flat(b), sc = Math.max(1e-3, ...B.map(Math.abs)); return Math.max(...A.map((x, i) => Math.abs(x - B[i]) / sc)); }
for (const c of CASES) {
  const o = computeTensors({ coords: c.coords, metric: c.metric, full: c.full }, true, { point: c.point, consts: c.consts });
  const v = o.values, r = c.ref;
  const e = Math.max(worst(v.gamma, r.gamma), worst(v.riemann, r.riemann), worst(v.ricci, r.ricci), worst([v.scalar], [r.scalar]), worst(v.einstein, r.einstein), worst([v.kretschmann], [r.kretschmann]));
  check(e < 1e-9, `${c.id}: all tensors agree with sympy (worst relative difference ${e.toExponential(1)}; ${o.ms} ms)`);
  check(o.check.ok, `${c.id}: finite-difference check passes (${o.check.maxError.toExponential(1)})`);
}
// Exact results people know
const run = (id) => computeTensors(TENSOR_PRESETS.find((p) => p.id === id));
check(run('schwarzschild').kretschmann.py === '48*M**2/(r**6)' && run('schwarzschild').scalar.py === '0' && run('schwarzschild').ricci.length === 0, 'Schwarzschild: Kretschmann 48M²/r⁶, Ricci = 0');
check(run('sphere').scalar.py === '2/(a**2)', 'sphere: R = 2/a²');
check(run('desitter').scalar.py === '12/(L**2)' && run('desitter').notes.some((t) => t.includes('Einstein space')), 'de Sitter: R = 12/L² and recognised as an Einstein space');
check(run('polar').riemann.length === 0 && run('polar').notes[0].includes('flat'), 'polar plane is flat');
check(run('flrw').scalar.py.includes('Derivative(a(t), (t, 2))'), 'FLRW: Ricci scalar contains a″');
// Edge cases
const bad = (input, part) => { try { computeTensors(input); return false; } catch (e) { return e instanceof TensorError && e.message.includes(part); } };
check(bad({ coords: 'x, y', metric: '1, 1/0', full: false }, 'Division by zero'), 'division by zero gives a friendly message');
check(bad({ coords: 'x, y', metric: '1, 0', full: false }, 'singular') || bad({ coords: 'x, y', metric: '1, 0', full: false }, 'Division'), 'singular metric gives a friendly message');
check(bad({ coords: 'x, y', metric: '1, x\n2, 1', full: true }, 'symmetric'), 'non-symmetric metric is rejected');
check(bad({ coords: 'x', metric: '1', full: false }, '2 to 4'), 'one coordinate is rejected');
check(bad({ coords: 'x, y', metric: '1, foo(x+1)', full: false }, 'not a known function'), 'unknown function name gives a friendly message');
// Fractional powers (cube roots kept as exact atoms), against sympy with positive symbols: tensor-calculator-roots.ref.json
for (const c of JSON.parse(readFileSync(new URL('./tensor-calculator-roots.ref.json', import.meta.url), 'utf8'))) {
  const o = computeTensors({ coords: 't, r, theta, phi', metric: c.metric, full: false }, true, { point: c.point, consts: c.consts });
  check(Math.abs(o.values.scalar - c.scalar) < 1e-9 * Math.max(1, Math.abs(c.scalar)) && Math.abs(o.values.kretschmann - c.kretschmann) < 1e-9 * Math.max(1, Math.abs(c.kretschmann)), `${c.id}: Ricci scalar and Kretschmann scalar agree with sympy (R = ${c.scalar.toPrecision(8)})`);
  check(o.check.ok, `${c.id}: finite-difference check passes (${o.check.maxError.toExponential(1)})`);
}
{ const o = computeTensors({ coords: 't, r, theta, phi', metric: '-(1-2*M/r-c*r^(1/3)), 1/(1-2*M/r-c*r^(1/3)), r^2, r^2 sin(theta)^2', full: false }); check(o.scalar.py === '28*c*root(r, 3)/(9*r**2)', 'f = 1 - 2M/r - c r^(1/3): exact R = 28 c r^(1/3)/(9 r^2) (sympy: 28c/(9 r^(5/3)))'); }
{ const o = computeTensors({ coords: 'x, y', metric: '1, cbrt(x)^2', full: false }); check(o.scalar.py === '4/(9*x**2)', 'metric dx^2 + cbrt(x)^2 dy^2: R = -2 (x^(1/3))\'\'/x^(1/3) = 4/(9x^2) exactly (sympy)'); }
check(bad({ coords: 'x, y', metric: '1, x^(1/17)', full: false }, 'denominator up to 12'), 'a power like x^(1/17) is refused with a plain message');
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
