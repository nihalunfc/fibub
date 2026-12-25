// Runs the beam propagation off the page's main thread and keeps the last field for the analyses.
import { runPipeline, intensity, phaseOf, moments, zScan, psf, strehl, mtfX, encircled, radiusAt, m2Fit, power, peak, edgeFraction, criticalDistance, type Field, type Source, type Step } from '../../lib/sci/beam-propagation';

const post = (m: unknown, tr?: Transferable[]) => (self as unknown as Worker).postMessage(m, tr ?? []);
let field: Field | null = null;
self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  try {
    if (m.type === 'run') {
      const r = runPipeline(m.n, m.window, m.lambda, m.source as Source, m.steps as Step[], m.upto);
      if (typeof r === 'string') { post({ type: 'error', id: m.id, message: r }); return; }
      field = r.field; const I = intensity(field), P = phaseOf(field), n = field.n, mo = moments(I, n, field.dx), pk = peak(I, n);
      const I32 = Float32Array.from(I), P32 = Float32Array.from(P);
      post({ type: 'run', id: m.id, n, dx: field.dx, I: I32, P: P32, warnings: r.warnings, powers: r.powers, labels: r.labels, moments: mo, peak: pk, edge: edgeFraction(field), zc: criticalDistance(m.n, m.window / m.n, m.lambda), power: power(field) }, [I32.buffer, P32.buffer]);
    } else if (!field) { post({ type: 'error', id: m.id, message: 'Run the bench first.' }); }
    else if (m.type === 'zscan') {
      const z = zScan(field, m.z0, m.z1, m.steps, m.mode); post({ type: 'zscan', id: m.id, ...z }, [z.data.buffer]);
    } else if (m.type === 'pupil') {
      const n = field.n, A = new Float64Array(n * n); let mx = 0; for (let i = 0; i < A.length; i++) { A[i] = Math.hypot(field.re[i], field.im[i]); mx = Math.max(mx, A[i]); }
      let lit = 0; for (let i = 0; i < A.length; i++) if (A[i] > 0.5 * mx) lit++;
      const D = 2 * Math.sqrt(lit / Math.PI), P = psf(field), pk = peak(P.I, n), M = mtfX(P.I, n), ee = encircled(P.I, n, 'peak');
      // ideal PSF peak for the same amplitudes (flat phase)
      const flat = { ...field, re: Float64Array.from(A), im: new Float64Array(n * n) } as Field, Pf = psf(flat), pkf = peak(Pf.I, n);
      const half = 32, crop = new Float32Array((2 * half) ** 2); for (let j = -half; j < half; j++) for (let i = -half; i < half; i++) crop[(j + half) * 2 * half + i + half] = P.I[(((pk.j + j) % n + n) % n) * n + ((pk.i + i) % n + n) % n];
      post({ type: 'pupil', id: m.id, D, strehl: strehl(field), strehlPeak: pk.value / pkf.value, mtfK: M.k, mtf: M.m, eeR: ee.r, ee: ee.ee, r50: radiusAt(ee.r, ee.ee, 0.5), r84: radiusAt(ee.r, ee.ee, 0.838), r95: radiusAt(ee.r, ee.ee, 0.95), psf: crop, half, n, dx: field.dx, lambda: field.lambda, flatPeak: pkf.value });
    } else if (m.type === 'm2') {
      post({ type: 'm2', id: m.id, ...m2Fit(field, m.zspan, 11) });
    }
  } catch (e) { post({ type: 'error', id: m.id, message: 'Something went wrong: ' + (e as Error).message }); }
};
