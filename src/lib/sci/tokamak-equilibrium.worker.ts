// Solves a tokamak equilibrium off the page's main thread.
import { millerBoundary, solveForBetaP, contours, type Shape } from './tokamak-equilibrium';
export type Job = { id: number; shape: Shape; Ip: number; B0: number; alpha: number; gamma: number; betaP: number; cells: number };
self.onmessage = (e: MessageEvent<Job>) => {
  const j = e.data;
  try {
    const poly = millerBoundary(j.shape, 720);
    const r = solveForBetaP(poly, { Ip: j.Ip * 1e6, B0: j.B0, R0: j.shape.R0, prof: { alpha: j.alpha, gamma: j.gamma }, cells: j.cells }, j.betaP, j.shape);
    const levels = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.97, 1];
    const cs = contours(r.eq, levels, 240);
    (self as unknown as Worker).postMessage({ id: j.id, ok: true, sum: r.sum, surf: r.surf, note: r.note, contours: cs, boundary: poly, beta0: r.eq.beta0, converged: r.eq.converged, iterations: r.eq.iterations, lambda: r.eq.lambda, psiAxis: r.eq.psiAxis, Raxis: r.eq.Raxis, Zaxis: r.eq.Zaxis });
  } catch (err) { (self as unknown as Worker).postMessage({ id: j.id, ok: false, message: String((err as Error).message) }); }
};
