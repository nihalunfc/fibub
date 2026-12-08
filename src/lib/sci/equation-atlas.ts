// Equation atlas: reads a typed equation and says what kind it is (curve, surface, inequality, ODE, PDE,
// recurrence, series, matrix problem ...), with the details that matter (order, linear or not, type of PDE),
// the right fibub tool, and small preview data. Plain TypeScript, no DOM, no eval.
import { parse, variables, compile, ExprError, type Node } from './expr.ts';
import { readCurve, sampleExplicit, sampleParametric, samplePolar, contour, constant, type Piece } from './grapher.ts';

export type Kind =
  | 'explicit' | 'implicit' | 'polar' | 'parametric2d' | 'parametric3d' | 'param-surface' | 'graph3d' | 'implicit3d'
  | 'inequality' | 'complex' | 'vector-field' | 'ode' | 'ode-system' | 'pde' | 'recurrence' | 'sequence' | 'series'
  | 'matrix' | 'equation1' | 'linear-system' | 'system' | 'diophantine' | 'functional' | 'integral-eq' | 'delay'
  | 'sde' | 'fractional' | 'iterated' | 'limit' | 'integral' | 'unknown';

export type Tool = { id: string; name: string; live: boolean };
/** fibub tools by id. live = built on main already; the rest are being built in other branches (links by address only). */
export const TOOLS: Record<string, Tool> = {
  'function-grapher': { id: 'function-grapher', name: 'Graphing calculator', live: true },
  'ode-solver': { id: 'ode-solver', name: 'ODE solver', live: true },
  'slope-field': { id: 'slope-field', name: 'Slope field', live: true },
  'chaos-explorer': { id: 'chaos-explorer', name: 'Chaos explorer', live: true },
  'fractal-explorer': { id: 'fractal-explorer', name: 'Fractal explorer', live: true },
  'fourier-visualiser': { id: 'fourier-visualiser', name: 'Fourier visualiser', live: true },
  'matrix-transform': { id: 'matrix-transform', name: 'Matrix transform', live: true },
  'matrix-calculator': { id: 'matrix-calculator', name: 'Matrix calculator', live: true },
  'number-theory-toolkit': { id: 'number-theory-toolkit', name: 'Number theory toolkit', live: true },
  'numerical-methods': { id: 'numerical-methods', name: 'Numerical methods teacher', live: true },
  'poincare-disk': { id: 'poincare-disk', name: 'Hyperbolic geometry drawer', live: true },
  'distribution-explorer': { id: 'distribution-explorer', name: 'Probability distribution explorer', live: true },
  'cellular-automata': { id: 'cellular-automata', name: 'Cellular automata explorer', live: true },
  'agent-based-models': { id: 'agent-based-models', name: 'Agent-based model playground', live: true },
  'sequence-explorer': { id: 'sequence-explorer', name: 'Sequence explorer', live: true },
  'symbolic-algebra': { id: 'symbolic-algebra', name: 'Symbolic algebra', live: true },
  'limit-zoom': { id: 'limit-zoom', name: 'Limit zoom', live: true },
  'riemann-sums': { id: 'riemann-sums', name: 'Riemann sums', live: true },
  'inequality-shader': { id: 'inequality-shader', name: 'Inequality shader', live: true },
  'field-line-plotter': { id: 'field-line-plotter', name: 'Field lines', live: true },
  'vector-lab-3d': { id: 'vector-lab-3d', name: '3D vector lab', live: true },
  'complex-plotter': { id: 'complex-plotter', name: 'Complex plotter', live: true },
  'vector-field-plotter': { id: 'vector-field-plotter', name: 'Vector fields', live: true },
  'pde-explorer': { id: 'pde-explorer', name: 'PDE explorer', live: true },
  'surface-plotter': { id: 'surface-plotter', name: '3D surfaces', live: true },
  'series-lab': { id: 'series-lab', name: 'Series lab', live: true },
  'broken-functions': { id: 'broken-functions', name: 'Broken functions', live: true },
  'number-patterns': { id: 'number-patterns', name: 'Number patterns', live: true },
  'special-functions': { id: 'special-functions', name: 'Special functions', live: true },
  'eigen-visualiser': { id: 'eigen-visualiser', name: 'Eigen visualiser', live: true },
  'tensor-fields': { id: 'tensor-fields', name: 'Tensor fields', live: true },
  'inequality-plotter': { id: 'inequality-plotter', name: 'Inequality plotter', live: true },
  'fractional-derivatives': { id: 'fractional-derivatives', name: 'Fractional derivatives', live: true },
  'delay-equations': { id: 'delay-equations', name: 'Delay equations', live: true },
  'sde-simulator': { id: 'sde-simulator', name: 'SDE simulator', live: true },
  'integral-equations': { id: 'integral-equations', name: 'Integral equations', live: true },
  'transform-visualiser': { id: 'transform-visualiser', name: 'Transform visualiser', live: true },
  'recurrence-explorer': { id: 'recurrence-explorer', name: 'Recurrence explorer', live: true },
  'functional-equations': { id: 'functional-equations', name: 'Functional equations', live: true },
  'exotic-algebra': { id: 'exotic-algebra', name: 'Tropical and p-adic', live: true },
  'four-d-viewer': { id: 'four-d-viewer', name: '4D viewer', live: true },
  'quaternion-julia': { id: 'quaternion-julia', name: 'Quaternion fractals', live: true },
  'riemann-surfaces': { id: 'riemann-surfaces', name: 'Riemann surfaces', live: true },
  'curved-space-plotter': { id: 'curved-space-plotter', name: 'Curved space', live: true },
  'neural-fields': { id: 'neural-fields', name: 'Neural fields', live: true },
  'equation-finder': { id: 'equation-finder', name: 'Equation finder', live: true },
  'physics-informed-nets': { id: 'physics-informed-nets', name: 'PINN playground', live: true },
  'elliptic-curves': { id: 'elliptic-curves', name: 'Elliptic curves', live: true },
  'conformal-maps': { id: 'conformal-maps', name: 'Conformal maps', live: true },
  'continued-fractions': { id: 'continued-fractions', name: 'Continued fractions', live: true },
  'calculus-of-variations': { id: 'calculus-of-variations', name: 'Calculus of variations', live: true },
  'soliton-explorer': { id: 'soliton-explorer', name: 'Soliton explorer', live: true },
  'dynamical-billiards': { id: 'dynamical-billiards', name: 'Dynamical billiards', live: true },
  'minimal-surfaces': { id: 'minimal-surfaces', name: 'Minimal surfaces', live: true },
  'aperiodic-tilings': { id: 'aperiodic-tilings', name: 'Aperiodic tilings', live: true },
  'catastrophe-theory': { id: 'catastrophe-theory', name: 'Catastrophe theory', live: true },
  'numerical-integrators': { id: 'numerical-integrators', name: 'Numerical integrators', live: true },
  'spline-curves': { id: 'spline-curves', name: 'Spline curves', live: true },
  'drum-modes': { id: 'drum-modes', name: 'Drum modes', live: true },
  'zeta-explorer': { id: 'zeta-explorer', name: 'Zeta explorer', live: true },
  'tetration': { id: 'tetration', name: 'Power towers', live: true },
  'hopf-fibration': { id: 'hopf-fibration', name: 'Hopf fibration', live: true },
  'graph-spectra': { id: 'graph-spectra', name: 'Graph spectra', live: true },
  'ricci-flow': { id: 'ricci-flow', name: 'Ricci flow', live: true },
  'differential-forms': { id: 'differential-forms', name: 'Stokes theorems', live: true },
  'lagrange-multipliers': { id: 'lagrange-multipliers', name: 'Lagrange multipliers', live: true },
  'eikonal-optics': { id: 'eikonal-optics', name: 'Ray optics paths', live: true },
  'modular-forms': { id: 'modular-forms', name: 'Modular forms', live: true },
  'galois-solvability': { id: 'galois-solvability', name: 'Quintic monodromy', live: true },
  'collatz-dynamics': { id: 'collatz-dynamics', name: 'Collatz dynamics', live: true },
  'pade-approximants': { id: 'pade-approximants', name: 'Padé approximants', live: true },
  'roulette-curves': { id: 'roulette-curves', name: 'Roulette curves', live: true },
  'orthogonal-polynomials': { id: 'orthogonal-polynomials', name: 'Orthogonal polynomials', live: true },
  'random-polynomials': { id: 'random-polynomials', name: 'Random polynomials', live: true },
  'optimal-transport': { id: 'optimal-transport', name: 'Optimal transport', live: true },
  'integer-partitions': { id: 'integer-partitions', name: 'Integer partitions', live: true },
  'voronoi-delaunay': { id: 'voronoi-delaunay', name: 'Voronoi diagrams', live: true },
  'point-vortices': { id: 'point-vortices', name: 'Point vortices', live: true },
  'elastica': { id: 'elastica', name: 'Euler elastica', live: true },
  'optimiser-paths': { id: 'optimiser-paths', name: 'Optimiser paths', live: true },
  'replicator-dynamics': { id: 'replicator-dynamics', name: 'Replicator dynamics', live: true },
  'mechanism-linkages': { id: 'mechanism-linkages', name: 'Mechanism linkages', live: true },
  'sandpile-model': { id: 'sandpile-model', name: "Sandpile model", live: true },
  'dla-growth': { id: 'dla-growth', name: "Fractal growth", live: true },
  'mandelbrot-anatomy': { id: 'mandelbrot-anatomy', name: "Mandelbrot anatomy", live: true },
  'phyllotaxis': { id: 'phyllotaxis', name: "Phyllotaxis spirals", live: true },
  'magnetic-pendulum': { id: 'magnetic-pendulum', name: "Magnetic pendulum", live: true },
  'algebraic-curves': { id: 'algebraic-curves', name: "Algebraic curves", live: true },
  'intrinsic-curves': { id: 'intrinsic-curves', name: "Curvature curves", live: true },
  'lyapunov-fractal': { id: 'lyapunov-fractal', name: "Lyapunov fractals", live: true },
  'benford-law': { id: 'benford-law', name: "Benford's law", live: true },
  'lattice-packings': { id: 'lattice-packings', name: "Lattice packings", live: true },
  'wallpaper-symmetry': { id: 'wallpaper-symmetry', name: "Wallpaper patterns", live: true },
  'circle-inversion': { id: 'circle-inversion', name: "Circle inversion", live: true },
  'branching-processes': { id: 'branching-processes', name: 'Branching processes', live: true },
  'quadratic-forms': { id: 'quadratic-forms', name: 'Quadratic forms', live: true },
  'gaussian-integers': { id: 'gaussian-integers', name: 'Gaussian integers', live: true },
  'spherical-trigonometry': { id: 'spherical-trigonometry', name: 'Spherical triangles', live: true },
  'rotations-3d': { id: 'rotations-3d', name: '3D rotations', live: true },
  'graph-colouring': { id: 'graph-colouring', name: 'Graph colouring', live: true },
  'burnside-counting': { id: 'burnside-counting', name: 'Symmetry counting', live: true },
  'catalan-objects': { id: 'catalan-objects', name: 'Catalan objects', live: true },
  'prime-races': { id: 'prime-races', name: 'Prime races', live: true },
  'pi-estimators': { id: 'pi-estimators', name: 'Pi estimators', live: true },
  'rigid-body-rotation': { id: 'rigid-body-rotation', name: 'Spinning bodies', live: true },
  'rotating-frames': { id: 'rotating-frames', name: 'Rotating frames', live: true },
  'central-limit': { id: 'central-limit', name: 'Central limit', live: true },
  'probability-paradoxes': { id: 'probability-paradoxes', name: 'Probability paradoxes', live: true },
  'power-laws': { id: 'power-laws', name: 'Power laws', live: true },
  'optimal-stopping': { id: 'optimal-stopping', name: 'Optimal stopping', live: true },
  'stable-matching': { id: 'stable-matching', name: 'Stable matching', live: true },
  'fair-division': { id: 'fair-division', name: 'Fair division', live: true },
  'random-graphs': { id: 'random-graphs', name: 'Random graphs', live: true },
  'nim-games': { id: 'nim-games', name: 'Nim games', live: true },
  'ramsey-theory': { id: 'ramsey-theory', name: 'Ramsey theory', live: true },
  'l-systems': { id: 'l-systems', name: 'L-systems', live: true },
  'circle-maps': { id: 'circle-maps', name: 'Circle maps', live: true },
  'eulers-formula': { id: 'eulers-formula', name: "Euler's formula", live: true },
  'secret-sharing': { id: 'secret-sharing', name: "Secret sharing", live: true },
  'travelling-salesman': { id: 'travelling-salesman', name: "Travelling salesman", live: true },
  'langtons-ant': { id: 'langtons-ant', name: "Langton's ant", live: true },
  'triangle-centres': { id: 'triangle-centres', name: "Triangle centres", live: true },
  'projective-geometry': { id: 'projective-geometry', name: "Projective geometry", live: true },
  'geodesic-domes': { id: 'geodesic-domes', name: "Geodesic domes", live: true },
  'origami-maths': { id: 'origami-maths', name: "Origami maths", live: true },
  'hundred-prisoners': { id: 'hundred-prisoners', name: "100 prisoners", live: true },
  'egyptian-fractions': { id: 'egyptian-fractions', name: "Egyptian fractions", live: true },
  'genetic-algorithms': { id: 'genetic-algorithms', name: "Genetic algorithms", live: true },
  'monte-carlo-integration': { id: 'monte-carlo-integration', name: "Monte Carlo integration", live: true },
  'image-fourier': { id: 'image-fourier', name: "Image Fourier", live: true },
  'reinforcement-learning': { id: 'reinforcement-learning', name: "Reinforcement learning", live: true },
  'bayesian-updating': { id: 'bayesian-updating', name: "Bayesian updating", live: true },
  'decision-boundaries': { id: 'decision-boundaries', name: "Decision boundaries", live: true },
  'aztec-diamond': { id: 'aztec-diamond', name: "Aztec diamond", live: true },
  'self-avoiding-walks': { id: 'self-avoiding-walks', name: "Self-avoiding walks", live: true },
  'polya-urn': { id: 'polya-urn', name: "Pólya urn", live: true },
  'coupon-collector': { id: 'coupon-collector', name: "Coupon collector", live: true },
  'dithering': { id: 'dithering', name: "Dithering", live: true },
  'bloom-filters': { id: 'bloom-filters', name: "Bloom filters", live: true },
  'convex-hull': { id: 'convex-hull', name: "Convex hull", live: true },
  'lz-compression': { id: 'lz-compression', name: "LZ compression", live: true },
  'spatial-trees': { id: 'spatial-trees', name: "Spatial trees", live: true },
  'sorting-networks': { id: 'sorting-networks', name: "Sorting networks", live: true },
  'hash-tables': { id: 'hash-tables', name: "Hash tables", live: true },
  'pseudorandom-numbers': { id: 'pseudorandom-numbers', name: "Pseudorandom numbers", live: true },
  'space-filling-curves': { id: 'space-filling-curves', name: "Space-filling curves", live: true },
  'signed-distance-fields': { id: 'signed-distance-fields', name: "Signed distance fields", live: true },
  'raster-graphics': { id: 'raster-graphics', name: "Raster graphics", live: true },
  'card-shuffling': { id: 'card-shuffling', name: "Card shuffling", live: true },
  'iterated-dilemma': { id: 'iterated-dilemma', name: "Iterated dilemma", live: true },
  'swarm-intelligence': { id: 'swarm-intelligence', name: "Swarm intelligence", live: true },
  'polyominoes': { id: 'polyominoes', name: "Polyominoes", live: true },
  'computing-functions': { id: 'computing-functions', name: "Computing functions", live: true },
  'bias-variance': { id: 'bias-variance', name: "Bias and variance", live: true },
  'search-trees': { id: 'search-trees', name: "Search trees", live: true },
  'compressed-sensing': { id: 'compressed-sensing', name: "Compressed sensing", live: true },
  'turing-machines': { id: 'turing-machines', name: "Turing machines", live: true },
  'lambda-calculus': { id: 'lambda-calculus', name: "Lambda calculus", live: true },
  'sliding-puzzles': { id: 'sliding-puzzles', name: "Sliding puzzles", live: true },
  'backtracking': { id: 'backtracking', name: "Backtracking", live: true },
  'jpeg-compression': { id: 'jpeg-compression', name: "JPEG compression", live: true },
  'hidden-markov': { id: 'hidden-markov', name: "Hidden Markov models", live: true },
  'clustering': { id: 'clustering', name: "Clustering", live: true },
  'automatic-differentiation': { id: 'automatic-differentiation', name: "Automatic differentiation", live: true },
  'fm-synthesis': { id: 'fm-synthesis', name: "FM synthesis", live: true },
  'apportionment': { id: 'apportionment', name: "Apportionment", live: true },
};
const LEARN = new Set(['slope-field', 'matrix-transform', 'sequence-explorer', 'limit-zoom', 'riemann-sums', 'inequality-shader', 'vector-lab-3d']);
/** Tools that open with a formula filled in from ?eq= (see src/lib/eq-param.ts). */
export const EQ_TOOLS = new Set(['function-grapher', 'complex-plotter', 'surface-plotter', 'vector-field-plotter', 'slope-field']);
const topSplit = (t: string) => { const out: string[] = []; let d = 0, cur = ''; for (const c of t) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += c; } out.push(cur.trim()); return out; };
/** The text to put in this tool's formula box for a typed equation, or null when the tool cannot take one. */
export function eqFor(id: string, eq: string | undefined): string | null {
  const e = (eq ?? '').trim();
  if (!e || e.length > 500 || !EQ_TOOLS.has(id)) return null;
  switch (id) {
    case 'complex-plotter': return e.replace(/^(w|f\(z\))\s*=\s*/i, '') || null;
    case 'surface-plotter': return /^z\s*=/i.test(e) ? e.replace(/^z\s*=\s*/i, '') : null;
    case 'slope-field': return /^(y'|dy\/dx)\s*=/i.test(e) ? e.replace(/^(y'|dy\/dx)\s*=\s*/i, '') : null;
    case 'vector-field-plotter': {
      const m = /^[A-Za-z]\s*=\s*\((.*)\)$/.exec(e); if (!m) return null;
      const p = topSplit(m[1]); return p.length === 2 ? p.join(';') : null;
    }
    default: {
      // function-grapher: curves, polar, parametric and z = f(x, y) go in as typed. An equation in x alone
      // (x^2 - 5x + 6 = 0, e^x = 3x) becomes two curves, so the crossings are the solutions.
      if (/\bin integers\b|[<>≤≥]/i.test(e)) return null;
      const m = /^([^=;]+)=([^=;]+)$/.exec(e);
      if (m && !/[yzrθ]|theta/i.test(e.replace(/\b(sin|cos|tan|exp|sqrt|asin|acos|atan|sinh|cosh|tanh|ln|log|abs|e|pi)\b/gi, ''))) {
        const [l, r] = [m[1].trim(), m[2].trim()];
        if (!/x/i.test(l + r)) return null;
        return /^0$/.test(r) ? `y = ${l}` : `y = ${l}; y = ${r}`;
      }
      return e;
    }
  }
}
export const toolUrl = (id: string, eq?: string) => {
  const base = `/${LEARN.has(id) ? 'learn' : 'science'}/${id}/`;
  const t = eqFor(id, eq);
  return t ? `${base}?eq=${encodeURIComponent(t).replace(/%20/g, '+')}` : base;
};

export type Pt = [number, number];
export type Preview =
  | { kind: 'curves'; pieces: { pts: Piece[]; ci: number }[]; window: [number, number, number, number]; marks: Pt[]; shade?: [number, number][]; note: string }
  | { kind: 'field'; arrows: [number, number, number, number][]; window: [number, number, number, number]; note: string }
  | { kind: 'series'; xs: number[]; ys: number[][]; labels: string[]; xlabel: string; ylabel: string; note: string; phase?: boolean }
  | { kind: 'region'; w: number; h: number; cells: Uint8Array; window: [number, number, number, number]; note: string };

export type Result = {
  kind: Kind;
  label: string;          // "ODE, second order, linear"
  facts: string[];        // plain-English facts
  tool: Tool | null;
  alt: Tool[];            // other useful tools
  toolNote?: string;
  preview?: Preview;
  eq: string;             // the equation as read, tidied
  error?: string;         // something we could read but not fully (friendly)
};

// ---------- text helpers ----------
const SUPER: Record<string, string> = { '²': '^2', '³': '^3', '⁴': '^4' };
/** Tidy unicode and spacing so the patterns below see plain text. */
export function tidy(s: string): string {
  return s.trim().replace(/[−–—]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/[²³⁴]/g, (c) => SUPER[c]).replace(/θ/g, 'theta').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/∞/g, 'inf').replace(/λ/g, 'lambda').replace(/′/g, "'").replace(/″/g, "''").replace(/[“”]/g, '"').replace(/\b(sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|exp|ln|log|sqrt|abs)\s+(?!\()([A-Za-z0-9.]+)/gi, '$1($2)').replace(/(?<![A-Za-z_])([xyz]{2,3})(?![A-Za-z0-9_])/g, (m) => m.split('').join('*')).replace(/\s+/g, ' ');
}
const parseOr = (s: string): Node | null => { try { return parse(s); } catch { return null; } };
const topSplitChar = (s: string, chs: string): string[] => {
  const out: string[] = []; let depth = 0, last = 0;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if ('([{<'.includes(c) && c !== '<') depth++; else if (')]}'.includes(c)) depth--; else if (chs.includes(c) && depth === 0) { out.push(s.slice(last, i)); last = i + 1; } }
  out.push(s.slice(last)); return out.map((x) => x.trim()).filter((x) => x.length);
};
const hasName = (n: Node, names: (v: string) => boolean): boolean => variables(n).some(names);

/** Degree analysis: is the expression linear in the "unknown" symbols? Also whether every term contains one. */
type Lin = { linear: boolean; has: boolean };
function lin(n: Node, isU: (v: string) => boolean): Lin {
  switch (n.t) {
    case 'num': return { linear: true, has: false };
    case 'var': return { linear: true, has: isU(n.name) };
    case 'neg': return lin(n.a, isU);
    case 'fn': { const a = n.args.map((x) => lin(x, isU)); return { linear: !a.some((x) => x.has), has: a.some((x) => x.has) }; }
    case 'bin': {
      const a = lin(n.a, isU), b = lin(n.b, isU);
      if (n.op === '+' || n.op === '-') return { linear: a.linear && b.linear, has: a.has || b.has };
      if (n.op === '*') return { linear: a.linear && b.linear && !(a.has && b.has), has: a.has || b.has };
      if (n.op === '/') return { linear: a.linear && !b.has, has: a.has };
      // ^
      if (!a.has && !b.has) return { linear: true, has: false };
      if (a.has && !b.has && n.b.t === 'num' && n.b.v === 1) return a;
      return { linear: false, has: true };
    }
  }
}
/** Additive terms of an expression (flattening + and -). */
function terms(n: Node, out: Node[] = []): Node[] {
  if (n.t === 'bin' && (n.op === '+' || n.op === '-')) { terms(n.a, out); terms(n.b, out); } else out.push(n);
  return out;
}
const sub = (a: Node, b: Node): Node => ({ t: 'bin', op: '-', a, b });

/** Numeric helper: value of an expression with every free name set from `val` (default `base`). */
function evaluator(n: Node, names: string[]) { const f = compile(n, names); return (val: Record<string, number>, base: number) => f(names.map((k) => (k in val ? val[k] : base))); }
/** Coefficient of the symbol `name` in a (nearly) linear expression, at base point `base`. */
function coeff(n: Node, names: string[], name: string, base: number): number {
  const f = evaluator(n, names), h = 1;
  return (f({ [name]: base + h }, base) - f({ [name]: base - h }, base)) / (2 * h);
}
function jacobiSym(M: number[][]): number[] {
  const n = M.length, A = M.map((r) => r.slice());
  for (let sweep = 0; sweep < 40; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2; if (off < 1e-24) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-14) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = A[k][p], kq = A[k][q]; A[k][p] = c * kp - s * kq; A[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = A[p][k], qk = A[q][k]; A[p][k] = c * pk - s * qk; A[q][k] = s * pk + c * qk; }
    }
  }
  return A.map((r, i) => r[i]);
}

const ARROW = /(->|→|↦|\\to\b|maps to)/;
const CMP = /(<=|>=|<|>|≠|!=)/;
const R = (kind: Kind, label: string, facts: string[], tool: string | null, alt: string[], eq: string, extra: Partial<Result> = {}): Result => ({ kind, label, facts, tool: tool ? TOOLS[tool] : null, alt: alt.map((a) => TOOLS[a]), eq, ...extra });

// ---------- the classifier ----------
export function classify(input: string): Result {
  lastPreviewError = '';
  const r = classifyInner(input);
  if (!r.preview && lastPreviewError && ['explicit', 'implicit', 'polar', 'parametric2d'].includes(r.kind)) r.facts = [...r.facts, `No preview could be drawn: ${lastPreviewError}.`];
  return r;
}
function classifyInner(input: string): Result {
  const raw = input.trim();
  if (!raw) return R('unknown', 'Nothing typed yet', ['Type an equation, such as y = sin(x), x^2 + y^2 = 4, y\' = -2y or u_t = u_xx.'], null, [], '');
  const s = tidy(raw), low = s.toLowerCase();
  const eqs = topSplitChar(s, ';\n').length > 1 ? topSplitChar(s, ';\n') : [s];

  // --- series, limits, integrals ---
  if (/^(sum|Σ|∑|\\sum)/i.test(s) || /\bsum\s*\(/i.test(s)) return series(s);
  if (/^lim\b/i.test(s) || /\blimit\b/i.test(low)) return R('limit', 'A limit', ['A limit asks what a function approaches. Zoom in on the point to watch the values settle (or refuse to).'], 'limit-zoom', ['function-grapher'], s);
  if (/(∫|\bintegral\b|\bint\s*\()/i.test(s)) {
    if (/=/.test(s) && /\by\s*\(|\bu\s*\(|\bphi\s*\(/i.test(s)) return R('integral-eq', 'Integral equation', ['The unknown function sits inside an integral. Fredholm equations have fixed limits; Volterra equations have a variable upper limit.', 'They are usually solved numerically, or by turning them into differential equations or by iteration.'], 'integral-equations', ['numerical-methods', 'function-grapher'], s);
    return R('integral', 'An integral', ['An integral is an area under a curve. Slide the number of slices to see the sum converge.'], 'riemann-sums', ['numerical-methods', 'symbolic-algebra'], s);
  }
  // --- number theory ---
  if (/\b(mod|modulo)\b|≡|\bcongruent\b/i.test(s) || /\b(integers?|diophantine|in z)\b|ℤ/i.test(s) || /\b(lattice|whole numbers?|natural numbers?)\b/i.test(low)) return R('diophantine', 'Diophantine equation or congruence', ['Only whole-number solutions count. Solutions are lattice points, not curves, and there may be none, finitely many or infinitely many.', 'Linear ones (ax + by = c) are solved with the extended Euclid algorithm; others need cleverness, and Hilbert\'s tenth problem shows no general method exists.'], 'number-theory-toolkit', ['number-patterns'], s);
  // --- stochastic ---
  if (/\bd\s*[WB]\b|\bd[WB]_?t?\b|wiener|brownian/i.test(s) && /\bd[A-Za-z]\s*=|\bd[A-Za-z]_?t?\s*=/.test(s)) return sde(s);
  // --- matrices ---
  if (/\[\s*\[|\bmatrix\b|\beigen|\bdet\s*\(|\bdet\b|\\begin\{[pb]matrix\}/i.test(s) || /^[A-Z]\s*\*?\s*[xv]\s*=\s*(lambda|[a-z]\s*\*?\s*[xv]|b|0)\s*\*?\s*[xv]?\s*$/.test(s) || /^\(?\s*[A-Z]\s*-\s*(lambda|l)\s*\*?\s*I\s*\)?\s*\*?\s*[xv]?\s*=\s*0$/.test(s)) return matrix(s);
  // --- delay, fractional, iterated maps, recurrences ---
  const frac = fractional(s); if (frac) return frac;
  if (ARROW.test(s) && !/<=|>=/.test(s)) return iterated(s);
  // --- derivatives: PDE and ODE ---
  const pde = pdeOf(eqs.length === 1 ? s : eqs[0]); if (pde) return pde;
  if (hasDerivative(s)) return odeOf(eqs);
  const rec = recurrence(s); if (rec) return rec;
  // --- vector fields and parametric tuples ---
  const tup = tuple(s); if (tup) return tup;
  // --- inequalities (before equality parsing) ---
  if (CMP.test(s.replace(/->/g, ''))) return inequality(eqs);
  // --- several equations ---
  if (eqs.length > 1) return system(eqs);
  // --- functional equations ---
  if (/=/.test(s) && /\b[fgh]\s*\(\s*(?:[^()]*[-+*/^][^()]*|[fgh]\s*\([^)]*\))\s*\)/.test(s) && /\b[fgh]\s*\(/.test(s.split('=')[1] ?? '') && !/\b[fgh]\s*\(\s*(x|t)\s*\)\s*=\s*[^fgh]*$/.test(s)) return R('functional', 'Functional equation', ['The unknown is a whole function, constrained by how it behaves under shifts, scalings or compositions (for example f(x + y) = f(x) + f(y) forces f(x) = cx for continuous f).', 'There is no general method. Test candidate functions by plotting both sides.'], 'functional-equations', ['function-grapher', 'broken-functions'], s);
  return equation(s);
}

// ---------- plain equations and curves ----------
const GREEK = new Set(['theta', 'lambda', 'mu', 'sigma', 'alpha', 'beta', 'gamma', 'omega', 'rho', 'tau', 'delta', 'phi', 'epsilon', 'eps', 'nu', 'kappa', 'eta', 'zeta', 'psi', 'chi', 'xi', 'inf']);
const letters = (n: Node) => variables(n).filter((v) => v !== 'e');
function equation(s0: string): Result {
  let s = s0;
  const parts = topSplitChar(s, '=');
  if (parts.length > 2) return R('unknown', 'More than one = sign', ['Use one = sign per equation, or separate several equations with a semicolon.'], null, [], s0, { error: 'More than one = sign' });
  if (s.includes('=') && (parts.length < 2 || !parts[0].trim())) return R('unknown', 'Something is missing', ['One side of the = sign is empty. Write something on both sides, like y = x^2.'], null, [], s0, { error: 'empty side' });
  let lhs = parts[0] ?? '', rhs = parts[1] ?? null;
  // x(t) = ..., y(t) = ...  is handled in system(); here single sides
  const L = parseOr(lhs.replace(/^\s*\w\s*\(\s*\w+\s*\)\s*$/, (m) => m)), Rn = rhs === null ? null : parseOr(rhs);
  if (!L || (rhs !== null && !Rn)) {
    try { parse(rhs === null ? lhs : (!L ? lhs : rhs)); } catch (e: any) { return R('unknown', 'Could not read this', [`${e instanceof ExprError ? e.message : 'Something in the formula is not understood'}. Use * between letters, brackets for functions (sin(x)) and ^ for powers.`], null, [], s0, { error: e?.message ?? 'unreadable' }); }
    return R('unknown', 'Could not read this', ['Something in the formula is not understood.'], null, [], s0);
  }
  const lv = letters(L), rv = Rn ? letters(Rn) : [];
  const strange = [...lv, ...rv].find((v) => v.length > 1 && !GREEK.has(v));
  if (strange) return R('unknown', `"${strange}" is not a name I know`, [`If you meant a product of letters, put * between them (for example 6*x*y instead of 6xy). Functions need brackets, like sin(x). Greek names such as theta, lambda, mu, sigma are fine.`], null, [], s0, { error: 'name' });
  const all = [...new Set([...lv, ...rv])];
  const has = (c: string) => all.includes(c);
  const lhsIs = (c: string) => lhs.trim() === c || new RegExp(`^${c}\\s*\\(\\s*[a-z, ]+\\)$`).test(lhs.trim());
  const preview = (src: string) => curvePreview(src);
  // complex
  if ((lhs.trim() === 'w' || /^f\s*\(\s*z\s*\)$/.test(lhs.trim())) && rv.every((v) => v === 'z' || v === 'i' || v === 'c' || v === 'a' || v === 'b') && rv.includes('z')) return R('complex', 'Complex function w = f(z)', ['The input z = x + iy and the output w both live in the plane, so the graph needs four dimensions. Domain colouring shows the output\'s direction as hue and its size as brightness; zeros are where all colours meet, poles where brightness blows up.'], 'complex-plotter', ['function-grapher', 'fractal-explorer'], s0);
  if (rhs !== null && all.length && all.every((v) => v === 'z' || v === 'i') && has('z') && has('i')) return R('complex', 'Equation in a complex number z', ['The unknown z is complex, with i = √(−1). A polynomial of degree n always has exactly n complex roots (counted with multiplicity), which the plotter shows as zeros of the function.'], 'complex-plotter', ['numerical-methods'], s0);
  // z = f(x, y)
  if (lhsIs('z') && !rv.includes('z') && (rv.includes('x') || rv.includes('y')) && rv.every((v) => 'xy'.includes(v) || v.length === 1)) return R('graph3d', 'Surface z = f(x, y)', ['Each point (x, y) gets a height z, so the graph is a surface over the plane.', 'Tilt and turn it to see saddles, ridges and where it is not defined.'], 'surface-plotter', ['function-grapher'], s0);
  if (has('x') && has('y') && has('z')) return R('implicit3d', 'Implicit surface F(x, y, z) = 0', ['The solutions form a surface in space (every point where the two sides are equal).', 'It is found by testing a 3D grid for sign changes (marching cubes or tetrahedra). Spheres, tori and the gyroid are all of this kind.'], 'surface-plotter', ['vector-lab-3d'], s0);
  // polar
  if (all.includes('theta') || (lhsIs('r') && !has('x') && !has('y'))) {
    const src = lhs.trim() === 'r' || /^r\s*\(/.test(lhs.trim()) ? `r = ${rhs}` : s;
    const pv = preview(rhs === null ? s : `r = ${rhs ?? ''}`.replace(/^r\s*=\s*r\s*=/, 'r ='));
    return R('polar', 'Polar curve r = f(θ)', ['The radius r depends on the angle θ. Roses, spirals, cardioids and lemniscates are polar curves.', 'Radius can go negative, which flips the point to the opposite side.'], 'function-grapher', ['fourier-visualiser'], s0, { preview: src ? pv : undefined });
  }
  // x or y
  const onlyX = all.filter((v) => v !== 'x');
  if (rhs === null) {
    // bare expression
    if (has('y') && !has('x') && all.length === 1) return R('equation1', 'Expression in y', ['Read as y = this expression turned round: y is the input. Swap the letters to plot it.'], 'function-grapher', [], s0);
    if (has('y')) return R('implicit', 'Curve F(x, y) = 0 (no = sign, so it is read as "= 0")', ['The points where the expression is zero form a curve (or points, or nothing).'], 'function-grapher', ['symbolic-algebra'], s0, { preview: preview(s) });
    if (has('x') || all.length === 0 || all.every((v) => v.length === 1)) return R('explicit', 'Function y = f(x)', fFacts(L), 'function-grapher', ['limit-zoom', 'symbolic-algebra'], s0, { preview: preview(s) });
  }
  if (lhsIs('y') || /^[fy]\s*\(\s*x\s*\)$/.test(lhs.trim())) {
    if (!rv.includes('y')) return R('explicit', 'Function y = f(x)', fFacts(Rn!), 'function-grapher', ['limit-zoom', 'symbolic-algebra'], s0, { preview: preview(`y = ${rhs}`) });
  }
  if (rhs !== null && rhs.trim() === 'y' && !lv.includes('y')) return R('explicit', 'Function y = f(x)', fFacts(L), 'function-grapher', ['limit-zoom'], s0, { preview: preview(`y = ${lhs}`) });
  if (has('y')) {
    if (lhsIs('x') && !rv.includes('x')) return R('implicit', 'Curve x = f(y)', ['x is given as a function of y: the curve is the sideways version of y = f(x).'], 'function-grapher', [], s0, { preview: preview(s) });
    return R('implicit', 'Curve F(x, y) = 0', ['The solutions form a curve in the plane (a conic, a cubic curve, a lemniscate ...), not necessarily a function: one x can have several y.', 'The tool traces it by testing a fine grid for sign changes.'], 'function-grapher', ['symbolic-algebra'], s0, { preview: preview(s) });
  }
  // one unknown
  const unknown = all.length ? (has('x') ? 'x' : all[0]) : 'x';
  const f = parseOr(rhs === null ? s : `(${lhs}) - (${rhs})`.replace(/\(\s*\)/g, '(0)')); void f;
  return oneUnknown(s0, lhs, rhs!, unknown);
}
function fFacts(n: Node): string[] {
  const out = ['One output y for each input x. The graph is a curve over the x axis.'];
  const poly = polyDegree(n, 'x'); if (poly !== null) out.push(poly <= 1 ? 'A polynomial of degree ' + poly + ': a straight line.' : `A polynomial of degree ${poly}: smooth, with at most ${poly - 1} turning points and ${poly} real roots.`);
  return out;
}
/** Degree of the expression as a polynomial in x, or null if it is not one. */
export function polyDegree(n: Node, x: string): number | null {
  const go = (m: Node): number | null => {
    switch (m.t) {
      case 'num': return 0;
      case 'var': return m.name === x ? 1 : 0;
      case 'neg': return go(m.a);
      case 'fn': return m.args.some((a) => variables(a).includes(x)) ? null : 0;
      case 'bin': {
        const a = go(m.a), b = go(m.b);
        if (m.op === '+' || m.op === '-') return a === null || b === null ? null : Math.max(a, b);
        if (m.op === '*') return a === null || b === null ? null : a + b;
        if (m.op === '/') return a === null || b !== 0 ? null : a;
        if (b !== 0 && !(m.b.t === 'num')) return null; if (a === null) return null;
        if (m.b.t === 'num') return Number.isInteger(m.b.v) && m.b.v >= 0 ? a * m.b.v : (a === 0 ? 0 : null);
        return a === 0 ? 0 : null;
      }
    }
  };
  return go(n);
}
const FAMILY = ['constant', 'linear', 'quadratic', 'cubic', 'quartic', 'quintic', 'sextic'];
function oneUnknown(s0: string, lhs: string, rhs: string | null, u: string): Result {
  const L = parse(lhs), Rn = rhs === null ? parse('0') : parse(rhs), F = sub(L, Rn);
  const fv = letters(F);
  if (!fv.length || (() => { const g = compile(F, [u, 'e', ...fv.filter((v) => v !== u)]); const vals = [0.3, 1.7, 2.9, -1.4].map((x) => g([x, Math.E, ...fv.filter((v) => v !== u).map(() => 1)])); return vals.every(Number.isFinite) && Math.max(...vals) - Math.min(...vals) < 1e-12; })()) {
    const g0 = compile(F, [u, 'e', ...fv.filter((v) => v !== u)])([1, Math.E, ...fv.filter((v) => v !== u).map(() => 1)]);
    return Math.abs(g0) < 1e-12
      ? R('equation1', 'An identity: true for every value', ['The two sides are always equal, so every value is a solution (infinitely many). This is a "broken" equation in the sense that it says nothing about the unknown.'], 'function-grapher', ['symbolic-algebra'], s0)
      : R('equation1', 'A contradiction: no solution', [`The unknown cancels and what is left (${sigfig(g0)} = 0) is false, so no value solves it. Graphically: the two sides are parallel lines that never meet.`], 'function-grapher', ['symbolic-algebra'], s0);
  }
  const d = polyDegree(F, u), facts: string[] = [];
  let label = 'Equation in one unknown', tool = 'function-grapher', alt = ['numerical-methods', 'symbolic-algebra'];
  if (d !== null && d >= 1) {
    label = `${FAMILY[d] ? FAMILY[d][0].toUpperCase() + FAMILY[d].slice(1) : 'Degree ' + d} equation (polynomial of degree ${d})`;
    facts.push(`A polynomial equation of degree ${d} has exactly ${d} roots in the complex numbers (counted with multiplicity), at most ${d} real ones.`);
    facts.push(d <= 4 ? `There is a formula in radicals for degree ${d}${d === 4 ? ' (Ferrari), though it is messy' : d === 3 ? ' (Cardano)' : ''}.` : 'Degree 5 and up: Abel and Ruffini proved there is no general formula in radicals. Roots are found numerically.');
    tool = d <= 2 ? 'symbolic-algebra' : 'function-grapher'; alt = ['numerical-methods', 'function-grapher'];
  } else if (d === null) {
    label = 'Transcendental or mixed equation in one unknown';
    facts.push('It mixes polynomial and non-polynomial parts (sin, exp, log ...), so there is usually no formula for the roots. Plot the difference of the two sides and find where it crosses zero.');
    tool = 'numerical-methods'; alt = ['function-grapher', 'symbolic-algebra'];
  }
  const pv = rootsPreview(F, u);
  if (pv) facts.push(pv.roots.length ? `Real solutions found in −10 to 10: ${pv.roots.map((r) => sigfig(r)).join(', ')}.` : 'No real solutions found between −10 and 10.');
  return R('equation1', label, facts, tool, alt, s0, { preview: pv?.preview });
}
const sigfig = (x: number) => String(Math.round(x * 1e6) / 1e6);

function rootsPreview(F: Node, u: string): { roots: number[]; preview: Preview } | null {
  const vs = letters(F); const params = vs.filter((v) => v !== u);
  const names = [u, 'e', ...params], g = compile(F, names), at = (x: number) => g([x, Math.E, ...params.map(() => 1)]);
  const roots = rootsOf(at, -10, 10), pieces = sampleExplicit(at, -10, 10, 40, 800);
  let lo = Infinity, hi = -Infinity; for (const p of pieces) for (const [, y] of p) { if (y < lo) lo = y; if (y > hi) hi = y; }
  if (!isFinite(lo)) return null;
  const pad = Math.max(1, (hi - lo) * 0.1); lo = Math.max(lo, -50); hi = Math.min(hi, 50); if (lo > 0) lo = -1; if (hi < 0) hi = 1;
  return { roots, preview: { kind: 'curves', pieces: [{ pts: pieces, ci: 0 }], window: [-10, 10, lo - pad, hi + pad], marks: roots.map((r) => [r, 0] as Pt), note: `Plot of (left side) − (right side). The dots are where it crosses zero: the solutions.${params.length ? ' Other letters are set to 1.' : ''}` } };
}
function rootsOf(f: (x: number) => number, a: number, b: number): number[] {
  const out: number[] = [], n = 2000; let px = a, py = f(a);
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n, y = f(x);
    if (Number.isFinite(py) && Number.isFinite(y) && (py === 0 || py * y < 0) && Math.abs(py) + Math.abs(y) < 1e6) {
      let lo = px, hi = x, flo = py; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2, fm = f(m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
      const r = (lo + hi) / 2; if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(py), Math.abs(y)) * 1e3 && !out.some((q) => Math.abs(q - r) < 1e-6)) out.push(r);
    }
    px = x; py = y;
  }
  return out;
}

let lastPreviewError = '';
function curvePreview(src: string): Preview | undefined {
  try {
    const spec = readCurve(src), p: Record<string, number> = {}; spec.params.forEach((k) => (p[k] = 1));
    const fns = spec.make(p), span = 40;
    let pieces: Piece[] = [], win: [number, number, number, number] = [-6, 6, -4.5, 4.5];
    if (spec.kind === 'explicit') {
      pieces = sampleExplicit(fns.f!, -10, 10, span, 1000);
      const ys: number[] = []; for (const q of pieces) for (const [, y] of q) ys.push(y); ys.sort((a, b) => a - b);
      if (ys.length) { let lo = ys[Math.floor(0.03 * ys.length)], hi = ys[Math.floor(0.97 * ys.length)]; if (hi - lo < 1e-6) { lo -= 1; hi += 1; } const pad = (hi - lo) * 0.15; lo = Math.max(lo - pad, -60); hi = Math.min(hi + pad, 60); win = [-10, 10, lo, hi]; }
    } else if (spec.kind === 'implicit') {
      pieces = contour(fns.F!, -6, 6, -4.5, 4.5, 160, 120);
    } else if (spec.kind === 'polar') {
      pieces = samplePolar(fns.r!, 0, 4 * Math.PI, 20, 1600);
      let m = 1; for (const q of pieces) for (const [x, y] of q) m = Math.max(m, Math.abs(x), Math.abs(y)); m = Math.min(m * 1.1, 50); win = [-m, m, -m * 0.75, m * 0.75];
    } else {
      pieces = sampleParametric(fns.px!, fns.py!, 0, 2 * Math.PI, 20, 1200);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const q of pieces) for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (isFinite(x0)) { const m = Math.max(x1 - x0, (y1 - y0) / 0.75, 1e-6) * 0.6, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; win = [cx - m, cx + m, cy - m * 0.75, cy + m * 0.75]; }
    }
    return { kind: 'curves', pieces: [{ pts: pieces, ci: 0 }], window: win, marks: [], note: spec.params.length ? `Letters other than x, y are set to 1 here (${spec.params.join(', ')}); open the tool for sliders.` : '' };
  } catch (e: any) { lastPreviewError = e?.message ?? ''; return undefined; }
}

// ---------- inequalities ----------
function inequality(eqs: string[]): Result {
  const conds: { f: Node; op: string }[] = [];
  const names = new Set<string>();
  for (const e of eqs.flatMap((x) => x.split(/\band\b/i))) {
    const m = e.split(/(<=|>=|<|>|!=|≠)/).map((t) => t.trim()); // a op b [op c]
    if (m.length < 3 || m.length % 2 === 0) return R('unknown', 'Could not read this inequality', ['Write something like x^2 - 3x + 2 < 0, y > x^2 or 0 < x < 5.'], null, [], eqs.join('; '), { error: 'inequality shape' });
    for (let i = 0; i + 2 < m.length; i += 2) {
      const a = parseOr(m[i]), b = parseOr(m[i + 2]); if (!a || !b) return R('unknown', 'Could not read this inequality', ['A formula in the inequality is not understood. Use * between letters and brackets for functions.'], null, [], eqs.join('; '), { error: 'parse' });
      const op = m[i + 1] === '≠' ? '!=' : m[i + 1]; conds.push({ f: sub(a, b), op }); letters(a).concat(letters(b)).forEach((v) => names.add(v));
    }
  }
  const vars = [...names], eqText = eqs.join('; ');
  const twoD = vars.includes('y') && vars.includes('x');
  const strict = (op: string) => op === '<' || op === '>', holds = (v: number, op: string) => Number.isFinite(v) && (op === '<' ? v < 0 : op === '>' ? v > 0 : op === '<=' ? v <= 1e-12 : op === '>=' ? v >= -1e-12 : Math.abs(v) > 1e-12);
  void strict;
  const x = vars.includes('x') ? 'x' : vars[0] ?? 'x';
  if (!twoD) {
    const ns = [x, 'e', ...vars.filter((v) => v !== x)];
    const gs = conds.map((c) => compile(c.f, ns)); const par = vars.filter((v) => v !== x).map(() => 1);
    const at = (t: number, i: number) => gs[i]([t, Math.E, ...par]);
    const N = 4000, xs: boolean[] = []; for (let k = 0; k <= N; k++) { const t = -10 + (20 * k) / N; xs.push(conds.every((c, i) => holds(at(t, i), c.op))); }
    const iv: [number, number][] = []; let st = -1;
    for (let k = 0; k <= N; k++) { if (xs[k] && st < 0) st = k; if ((!xs[k] || k === N) && st >= 0) { iv.push([-10 + (20 * st) / N, -10 + (20 * (xs[k] ? k : k - 1)) / N]); st = -1; } }
    const txt = iv.length ? iv.map(([a, b]) => `${a <= -9.995 ? '(−∞' : '(' + sigfig(a)}, ${b >= 9.995 ? '∞)' : sigfig(b) + ')'}`).join(' ∪ ') : 'no real x';
    const pieces = conds.map((c, i) => sampleExplicit((t) => at(t, i), -10, 10, 40, 800));
    let lo = Infinity, hi = -Infinity; for (const p of pieces) for (const q of p) for (const [, y] of q) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    if (!isFinite(lo)) { lo = -1; hi = 1; } lo = Math.max(Math.min(lo, -1), -40); hi = Math.min(Math.max(hi, 1), 40);
    return R('inequality', `Inequality in one variable (${conds.length > 1 ? conds.length + ' conditions' : x})`, [`Solution (roughly, between −10 and 10): ${txt}.`, 'The solution of a one-variable inequality is a set of intervals, bounded by the points where the expression is zero or undefined.'], 'inequality-plotter', ['inequality-shader', 'function-grapher'], eqText,
      { preview: { kind: 'curves', pieces: pieces.map((p, i) => ({ pts: p, ci: i })), window: [-10, 10, lo - 0.1 * (hi - lo), hi + 0.1 * (hi - lo)], marks: [], shade: iv, note: 'Curves: (left) − (right) for each part. Shaded on the x axis: where every condition holds.' } });
  }
  const ns = ['x', 'y', 'e', ...vars.filter((v) => v !== 'x' && v !== 'y')], gs = conds.map((c) => compile(c.f, ns)), par = vars.filter((v) => v !== 'x' && v !== 'y').map(() => 1);
  const w = 120, h = 90, cells = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = -6 + (12 * (i + 0.5)) / w, Y = 4.5 - (9 * (j + 0.5)) / h; cells[j * w + i] = conds.every((c, k) => holds(gs[k]([X, Y, Math.E, ...par]), c.op)) ? 1 : 0; }
  let cnt = 0; for (const c of cells) cnt += c;
  return R('inequality', 'Inequality in x and y (a region)', [cnt === 0 ? 'No points in the window −6 ≤ x ≤ 6, −4.5 ≤ y ≤ 4.5 satisfy it.' : cnt === cells.length ? 'Every point in the window satisfies it.' : `About ${Math.round((100 * cnt) / cells.length)} % of the window satisfies it.`, 'The solution is a region of the plane. Its boundary is where the two sides are equal; strict inequalities (< or >) leave the boundary out, ≤ and ≥ include it.'], 'inequality-plotter', ['inequality-shader', 'function-grapher'], eqText, { preview: { kind: 'region', w, h, cells, window: [-6, 6, -4.5, 4.5], note: 'Shaded: points that satisfy every condition.' } });
}

// ---------- tuples: vector fields and parametric curves ----------
function tuple(s: string): Result | null {
  let body = s, name = '', args = '';
  const m = /^([A-Za-z])\s*(?:\(\s*([a-z, ]+)\s*\))?\s*=\s*(.*)$/.exec(s);
  if (m) { name = m[1]; args = m[2] ?? ''; body = m[3]; }
  body = body.trim();
  let inner: string | null = null;
  if (/^\(.*\)$/.test(body) || /^<.*>$/.test(body) || /^\[.*\]$/.test(body)) inner = body.slice(1, -1);
  if (inner === null) { const mm = /^[a-z]*\s*([<\[(])(.*)[>\])]$/.exec(body); if (mm) inner = mm[2]; }
  if (inner === null) return null;
  const comps = topSplitChar(inner, ','); if (comps.length < 2 || comps.length > 3) return null;
  const nodes = comps.map(parseOr); if (nodes.some((x) => !x)) return null;
  const vs = new Set<string>(); nodes.forEach((n) => letters(n!).forEach((v) => vs.add(v)));
  const hasT = vs.has('t') || vs.has('s'), hasXY = vs.has('x') || vs.has('y') || vs.has('z'), hasUV = vs.has('u') || vs.has('v');
  const vectorName = /^[FEBGVvu]$/.test(name) && !/^(r|x|y|z)$/.test(name);
  const dim = comps.length;
  if (hasXY && !hasT && (vectorName || !name || args)) return vectorField(s, comps, nodes as Node[], dim, vs);
  if (hasUV && !hasXY && dim === 3) return R('param-surface', 'Parametric surface (x(u, v), y(u, v), z(u, v))', ['Two parameters u and v sweep out a surface in space; each (u, v) gives one point. Spheres, tori, Möbius strips and Klein bottles are drawn this way.'], 'surface-plotter', ['vector-lab-3d'], s);
  if (dim === 3) return R('parametric3d', 'Space curve (x(t), y(t), z(t))', ['One parameter t traces a curve in space, such as a helix or a knot. Its speed, curvature and torsion describe how it bends and twists.'], 'surface-plotter', ['vector-lab-3d'], s);
  const pv = curvePreview(`(${comps.join(', ')})`);
  return R('parametric2d', 'Parametric curve (x(t), y(t))', ['Two formulas in a parameter t trace a curve in the plane; one x can have several y, so loops and cusps are possible.', 'Lissajous figures, cycloids and ellipses are written this way.'], 'function-grapher', ['fourier-visualiser'], s, { preview: pv });
}
function vectorField(s: string, comps: string[], nodes: Node[], dim: number, vs: Set<string>): Result {
  let preview: Preview | undefined;
  if (dim === 2) {
    const par = [...vs].filter((v) => v !== 'x' && v !== 'y' && v !== 'e'), ns = ['x', 'y', 'e', ...par], fs = nodes.map((n) => compile(n, ns)), arrows: [number, number, number, number][] = [];
    let mx = 0; const raw: number[][] = [];
    for (let j = 0; j < 10; j++) for (let i = 0; i < 14; i++) { const x = -3 + (6 * (i + 0.5)) / 14, y = -2.25 + (4.5 * (j + 0.5)) / 10, a = [x, y, Math.E, ...par.map(() => 1)], u = fs[0](a), v = fs[1](a); if (Number.isFinite(u) && Number.isFinite(v)) { mx = Math.max(mx, Math.hypot(u, v)); raw.push([x, y, u, v]); } }
    for (const [x, y, u, v] of raw) { const l = Math.hypot(u, v) || 1, sc = mx ? (0.38 * Math.hypot(u, v)) / mx / l * 1.2 + 0.0 : 0; arrows.push([x, y, u * sc * 1, v * sc * 1]); }
    preview = { kind: 'field', arrows, window: [-3.2, 3.2, -2.4, 2.4], note: 'Arrow length is drawn in proportion to the size of the field.' };
  }
  return R('vector-field', `Vector field in ${dim}D`, [`A vector (${comps.join(', ')}) is attached to every point${dim === 3 ? ' of space' : ' of the plane'}. Arrows show direction and size; follow them to get field lines (flow lines).`, 'Divergence says where the field spreads out (sources) or gathers (sinks); curl says where it rotates.'], dim === 2 ? 'vector-field-plotter' : 'vector-field-plotter', ['field-line-plotter', 'vector-lab-3d'], s, { preview });
}

// ---------- several equations ----------
function system(eqs: string[]): Result {
  // x = f(t), y = g(t) (parametric by name)
  const named = eqs.map((e) => /^\s*([xyz])\s*(?:\(\s*t\s*\)\s*)?=\s*(.+)$/.exec(e));
  if (named.every(Boolean) && new Set(named.map((m) => m![1])).size === eqs.length) {
    const rhs = named.map((m) => parseOr(m![2])); if (rhs.every((n) => n && letters(n).every((v) => v !== 'x' && v !== 'y' && v !== 'z')) && rhs.some((n) => letters(n!).includes('t'))) {
      if (eqs.length === 3) return R('parametric3d', 'Space curve (x(t), y(t), z(t))', ['One parameter t traces a curve in space.'], 'surface-plotter', ['vector-lab-3d'], eqs.join('; '));
      return R('parametric2d', 'Parametric curve (x(t), y(t))', ['Two formulas in a parameter t trace a curve in the plane.'], 'function-grapher', [], eqs.join('; '), { preview: curvePreview(`(${named.map((m) => m![2]).join(', ')})`) });
    }
    const uv = rhs.every((n) => n && letters(n).every((v) => 'uv'.includes(v) || v.length === 1));
    if (eqs.length === 3 && rhs.some((n) => letters(n!).includes('u')) && rhs.some((n) => letters(n!).includes('v')) && uv) return R('param-surface', 'Parametric surface', ['Two parameters u and v sweep out a surface in space.'], 'surface-plotter', [], eqs.join('; '));
  }
  const sides = eqs.map((e) => e.split('=').map((t) => t.trim()));
  if (sides.some((p) => p.length !== 2)) return R('unknown', 'Could not read this system', ['Write each equation with one = sign and separate them with semicolons: 2x + 3y = 5; x - y = 1.'], null, [], eqs.join('; '), { error: 'system' });
  const nodes = sides.map(([a, b]) => { const A = parseOr(a), B = parseOr(b); return A && B ? sub(A, B) : null; });
  if (nodes.some((n) => !n)) return R('unknown', 'Could not read this system', ['A formula in the system is not understood.'], null, [], eqs.join('; '), { error: 'parse' });
  const vs = [...new Set(nodes.flatMap((n) => letters(n!)))], isU = (v: string) => vs.includes(v);
  const linear = nodes.every((n) => { const l = lin(n!, isU); return l.linear; });
  if (linear && vs.length === eqs.length) {
    const facts = [`${eqs.length} linear equations in ${vs.length} unknowns (${vs.join(', ')}). Usually one solution; none if the equations contradict (parallel lines), infinitely many if one repeats another.`];
    let preview: Preview | undefined;
    if (vs.length === 2 && vs.includes('x') && vs.includes('y')) {
      const ns = ['x', 'y', 'e'], gs = nodes.map((n) => compile(n!, ns)), A = gs.map((g) => { const c = g([0, 0, Math.E]), a = g([1, 0, Math.E]) - c, b = g([0, 1, Math.E]) - c; return [a, b, -c]; });
      const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
      if (eqs.length === 2) { if (Math.abs(det) > 1e-12) { const x = (A[0][2] * A[1][1] - A[0][1] * A[1][2]) / det, y = (A[0][0] * A[1][2] - A[0][2] * A[1][0]) / det; facts.push(`Solution: x = ${sigfig(x)}, y = ${sigfig(y)}.`); } else facts.push('The lines are parallel (or the same line): determinant 0, so no single solution.'); }
      preview = curvesOf(eqs, [-6, 6, -4.5, 4.5]);
    }
    return R('linear-system', 'System of linear equations', facts, 'matrix-calculator', ['function-grapher', 'matrix-transform'], eqs.join('; '), { preview });
  }
  return R('system', `System of ${eqs.length} equations`, ['Each equation is a curve (or surface); the solutions are where they all meet. Nonlinear systems can have many solutions or none, and are solved by iteration (Newton\'s method).'], 'function-grapher', ['numerical-methods'], eqs.join('; '), { preview: vs.length === 2 ? curvesOf(eqs, [-6, 6, -4.5, 4.5]) : undefined });
}
function curvesOf(eqs: string[], win: [number, number, number, number]): Preview | undefined {
  const pieces: { pts: Piece[]; ci: number }[] = [];
  eqs.forEach((e, i) => { try { const spec = readCurve(e), p: Record<string, number> = {}; spec.params.forEach((k) => (p[k] = 1)); const f = spec.make(p); if (spec.kind === 'explicit') pieces.push({ pts: sampleExplicit(f.f!, win[0], win[1], 40, 800), ci: i }); else if (spec.kind === 'implicit') pieces.push({ pts: contour(f.F!, win[0], win[1], win[2], win[3], 160, 120), ci: i }); } catch { /* skipped */ } });
  return pieces.length ? { kind: 'curves', pieces, window: win, marks: [], note: 'Each equation is one curve; the solutions are where they cross.' } : undefined;
}

// ---------- derivatives ----------
const hasDerivative = (s: string) => /[A-Za-z]\s*'+|[A-Za-z]\s*"|\bd\^?\(?\d*\)?[A-Za-z]\s*\/\s*d[A-Za-z]|\bD\s*[A-Za-z]\b|\bD\s*\^/.test(s);
type Dep = { dep: string; order: number };
function odeOf(eqs: string[]): Result {
  const indepGuess = (s: string): string => { const m = /\/\s*d([A-Za-z])/.exec(s); if (m) return m[1]; return /\bt\b/.test(s) ? 't' : 'x'; };
  const first = eqs.map((e) => reduceDerivs(e)), globalDeps = [...new Set(first.flatMap((i) => (i ? i.deps.map((d) => d.dep) : [])))];
  const items = eqs.map((e) => reduceDerivs(e, globalDeps));
  if (items.some((i) => !i)) return R('unknown', 'Could not read this differential equation', ['Write derivatives as y\', y\'\' or dy/dx, and use * between letters.'], null, [], eqs.join('; '), { error: 'ode' });
  const ok = items as NonNullable<ReturnType<typeof reduceDerivs>>[];
  const indep0 = indepGuess(eqs.join(' ')), indep = globalDeps.includes(indep0) ? (indep0 === 't' ? 'x' : 't') : indep0; const eqText = eqs.join('; ');
  // delay: y(t - tau)
  const depLetters = [...new Set(ok.flatMap((i) => i.deps.map((d) => d.dep)))];
  const delay = depLetters.some((d) => new RegExp(`(?<![A-Za-z])${d}\\s*\\(\\s*${indep}\\s*[-+]\\s*[A-Za-z0-9.]+\\s*\\)`).test(eqs.join(' ')));
  if (delay) return R('delay', 'Delay differential equation', ['The rate of change depends on the state at an earlier time, y(t − τ). The state is a whole history, so even one equation has infinitely many dimensions.', 'Delays can turn calm decay into oscillation or chaos (Mackey–Glass, delayed logistic).'], 'delay-equations', ['ode-solver', 'chaos-explorer'], eqText, { toolNote: 'The ODE solver cannot do delays; no fibub tool solves them yet. Numerical methods shows the step-by-step idea.' });
  if (ok.length > 1 || depLetters.length > 1) {
    const n = ok.length, vars = depLetters;
    const nonlin = ok.some((i) => !lin(i.node, (v) => i.unk(v)).linear);
    const three = vars.length >= 3 && nonlin;
    const pv = systemPreview(ok, vars, indep);
    return R('ode-system', `System of ${n} ODEs (${nonlin ? 'nonlinear' : 'linear'})`, [`Coupled rates: each unknown's rate depends on the others. ${nonlin ? 'Nonlinear systems can have cycles, several steady states and, from three unknowns, chaos.' : 'Linear systems are solved with eigenvalues: growth, decay, spirals and saddles.'}`, `Unknowns: ${vars.join(', ')}; independent variable ${indep}.`], three ? 'chaos-explorer' : 'ode-solver', ['slope-field', 'matrix-transform'], eqText, { preview: pv });
  }
  const it = ok[0], dep = it.deps[0].dep, order = Math.max(...it.deps.map((d) => d.order)), ln = lin(it.node, (v) => it.unk(v));
  const rest = variables(it.node).filter((v) => !it.unk(v) && v !== 'e');
  const nonU = terms(it.node).filter((t) => !lin(t, (v) => it.unk(v)).has);
  const homogeneous = nonU.every((t) => { try { const f = compile(t, variables(t)); return Math.abs(f(variables(t).map(() => 1))) < 1e-12; } catch { return false; } });
  const constCoef = ln.linear && !rest.includes(indep) && !terms(it.node).some((t) => lin(t, (v) => it.unk(v)).has && variables(t).includes(indep));
  const auton = !variables(it.node).includes(indep);
  const facts = [`Order ${order}: the highest derivative of ${dep} is the ${ordinal(order)}.`, ln.linear ? `Linear in ${dep} and its derivatives${constCoef ? ', with constant coefficients' : ', with coefficients that depend on ' + indep}${homogeneous ? ', homogeneous (no forcing term)' : ', with a forcing term'}.` : `Nonlinear: ${dep} or a derivative is multiplied, squared or put inside a function, so solutions cannot simply be added together.`, auton ? `Autonomous: ${indep} does not appear on its own, so the rule is the same at every time.` : `Not autonomous: the rule changes with ${indep}.`];
  if (order === 1) facts.push('Each point (x, y) gets a slope, so the solutions are curves that follow the slope field.');
  if (order === 2 && ln.linear && constCoef && homogeneous) facts.push('Solutions are exponentials e^(rt) from the roots of the characteristic polynomial; complex roots mean oscillation.');
  const pv = scalarPreview(it, dep, order, indep);
  return R('ode', `ODE, order ${order}, ${ln.linear ? 'linear' : 'nonlinear'}`, facts, order === 1 ? 'slope-field' : 'ode-solver', order === 1 ? ['ode-solver', 'numerical-methods'] : ['slope-field', 'numerical-methods', ...(!ln.linear ? ['chaos-explorer'] : [])], eqText, { preview: pv });
}
const ordinal = (n: number) => ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth'][n] ?? `${n}th`;
type Reduced = { node: Node; deps: Dep[]; unk: (v: string) => boolean; lhsDeriv: Dep | null; text: string; rhsNode: Node | null };
/** Turn y', y'', dy/dx, d2y/dx2, y(x) into names like y_d1 and parse "left - right". */
function reduceDerivs(e: string, globalDeps: string[] = []): Reduced | null {
  let t = e; const deps: Dep[] = [];
  const add = (dep: string, order: number) => { if (!deps.some((d) => d.dep === dep && d.order === order)) deps.push({ dep, order }); return `${dep}_d${order}`; };
  t = t.replace(/\bd\^?\(?(\d+)?\)?([A-Za-z])\s*\/\s*d([A-Za-z])(?:\^?\(?(\d+)\)?)?/g, (_m, o, dep) => add(dep, o ? Number(o) : 1));
  t = t.replace(/\bD\^?\(?(\d+)?\)?\s*([A-Za-z])\b/g, (_m, o, dep) => add(dep, o ? Number(o) : 1));
  t = t.replace(/([A-Za-z])\s*('+)(?:\s*\(\s*[a-z]\s*\))?/g, (_m, dep, p) => add(dep, p.length));
  t = t.replace(/([A-Za-z])\s*"(?:\s*\(\s*[a-z]\s*\))?/g, (_m, dep) => add(dep, 2));
  if (!deps.length) return null;
  const depSet = new Set([...deps.map((d) => d.dep), ...globalDeps]);
  // y(x) -> y for the dependent letter only
  t = t.replace(/(?<![A-Za-z_])([A-Za-z])\(\s*([a-z])\s*\)/g, (m, f, v) => (depSet.has(f) ? `${f}_d0` : m));
  for (const d of depSet) t = t.replace(new RegExp(`(?<![A-Za-z_0-9])${d}(?![A-Za-z_0-9(])`, 'g'), `${d}_d0`);
  t = t.replace(/_d0_d(\d)/g, '_d$1');
  const parts = t.split('='); if (parts.length > 2) return null;
  const A = parseOr(parts[0]), B = parts.length === 2 ? parseOr(parts[1]) : parseOr('0'); if (!A || !B) return null;
  const unk = (v: string) => /_d\d$/.test(v);
  const lm = /^\s*([A-Za-z])_d(\d)\s*$/.exec(parts[0]);
  return { node: sub(A, B), deps: deps.map((d) => d), unk, lhsDeriv: lm ? { dep: lm[1], order: Number(lm[2]) } : null, text: t, rhsNode: B };
}
export const mulberry = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function scalarPreview(it: Reduced, dep: string, order: number, indep: string): Preview | undefined {
  try {
    if (!it.lhsDeriv || it.lhsDeriv.order !== order || !it.rhsNode) return undefined;
    const rhs = it.rhsNode, vs = variables(rhs).filter((v) => v !== 'e'), par = vs.filter((v) => !/_d\d$/.test(v) && v !== indep);
    const names = [indep, ...Array.from({ length: order }, (_, k) => `${dep}_d${k}`), 'e', ...par], g = compile(rhs, names);
    const f = (t: number, y: number[]) => g([t, ...y, Math.E, ...par.map(() => 1)]);
    if (order === 1) {
      const arrows: [number, number, number, number][] = [], W: [number, number, number, number] = [-3, 3, -2.25, 2.25];
      for (let j = 0; j < 9; j++) for (let i = 0; i < 13; i++) { const x = W[0] + ((W[1] - W[0]) * (i + 0.5)) / 13, y = W[2] + ((W[3] - W[2]) * (j + 0.5)) / 9, s = f(x, [y]); if (Number.isFinite(s)) { const l = Math.hypot(1, s), k = 0.22; arrows.push([x, y, (k * 1) / l, (k * s) / l]); } }
      return { kind: 'field', arrows, window: W, note: 'Slope field: a short line with slope y\' at each point. Letters other than the unknown are set to 1.' };
    }
    const T = 10, n = 800, h = T / n, y: number[] = Array.from({ length: order }, (_, k) => (k === 0 ? 1 : 0)), xs = [0], ys: number[][] = y.map((v) => [v]);
    const dy = (t: number, s: number[]) => [...s.slice(1), f(t, s)];
    let t = 0, s = y.slice();
    for (let i = 0; i < n; i++) {
      const k1 = dy(t, s), k2 = dy(t + h / 2, s.map((v, k) => v + (h / 2) * k1[k])), k3 = dy(t + h / 2, s.map((v, k) => v + (h / 2) * k2[k])), k4 = dy(t + h, s.map((v, k) => v + h * k3[k]));
      s = s.map((v, k) => v + (h / 6) * (k1[k] + 2 * k2[k] + 2 * k3[k] + k4[k])); t += h;
      if (!s.every((v) => Number.isFinite(v) && Math.abs(v) < 1e8)) break; xs.push(t); s.forEach((v, k) => ys[k].push(v));
    }
    return { kind: 'series', xs, ys: [ys[0]], labels: [`${dep}(${indep})`], xlabel: indep, ylabel: dep, note: `One solution, from ${dep}(0) = 1${order > 1 ? ', ' + Array.from({ length: order - 1 }, (_, k) => `${dep}${"'".repeat(k + 1)}(0) = 0`).join(', ') : ''}. Letters other than the unknown are set to 1.${xs.length < n ? ' The solution blows up before t = 10.' : ''}` };
  } catch { return undefined; }
}
function systemPreview(items: NonNullable<ReturnType<typeof reduceDerivs>>[], vars: string[], indep: string): Preview | undefined {
  try {
    if (!items.every((i) => i.lhsDeriv && i.lhsDeriv.order === 1 && i.rhsNode)) return undefined;
    const order = items.map((i) => i.lhsDeriv!.dep), rhs = items.map((i) => i.rhsNode!);
    const par = [...new Set(rhs.flatMap((r) => variables(r)).filter((v) => !/_d\d$/.test(v) && v !== indep && v !== 'e'))];
    const names = [indep, ...order.map((d) => `${d}_d0`), 'e', ...par], gs = rhs.map((r) => compile(r, names)), n = order.length;
    const f = (t: number, y: number[]) => gs.map((g) => g([t, ...y, Math.E, ...par.map(() => 1)]));
    const T = 20, N = 4000, h = T / N; let s = order.map((_, k) => (k === 0 ? 1 : 0.5)); const xs = [0], ys = s.map((v) => [v]); let t = 0;
    for (let i = 0; i < N; i++) {
      const k1 = f(t, s), k2 = f(t + h / 2, s.map((v, k) => v + (h / 2) * k1[k])), k3 = f(t + h / 2, s.map((v, k) => v + (h / 2) * k2[k])), k4 = f(t + h, s.map((v, k) => v + h * k3[k]));
      s = s.map((v, k) => v + (h / 6) * (k1[k] + 2 * k2[k] + 2 * k3[k] + k4[k])); t += h;
      if (!s.every((v) => Number.isFinite(v) && Math.abs(v) < 1e6)) break; xs.push(t); s.forEach((v, k) => ys[k].push(v));
    }
    if (n >= 2) return { kind: 'series', xs: ys[0], ys: [ys[1]], labels: [`${order[1]} against ${order[0]}`], xlabel: order[0], ylabel: order[1], phase: true, note: `Phase portrait: one trajectory from (${order[0]}, ${order[1]}) = (1, 0.5)${n > 2 ? ', seen from the first two unknowns' : ''}. Letters other than the unknowns are set to 1.` };
    return undefined;
  } catch { return undefined; }
}

// ---------- PDE ----------
function pdeOf(s0: string): Result | null {
  let s = s0;
  // Leibniz partial notation to subscripts
  s = s.replace(/∂\^?(\d)?\s*([a-z])\s*\/\s*∂\s*([a-z])(?:\^?(\d))?(?:\s*∂\s*([a-z]))?/g, (_m, o1, dep, v1, o2, v2) => `${dep}_${v2 ? v1 + v2 : v1.repeat(Number(o2 ?? o1 ?? 1))}`);
  s = s.replace(/(?:laplacian|lap|Δ|∇\^?2|∇)\s*\(?\s*([a-z])\s*\)?/gi, (_m, d) => `(${d}_xx + ${d}_yy)`);
  s = s.replace(/\b([a-zA-Z])_\{([xyzt]{1,3})\}/g, '$1_$2');
  const re = /(?<![A-Za-z0-9_])([A-Za-z])_([xyzt]{1,3})(?![A-Za-z0-9_])/g;
  const found = [...s.matchAll(re)]; if (!found.length) return null;
  const deps = new Set(found.map((m) => m[1])); const dep = found[0][1];
  const t = s.replace(re, (_m, d, sub) => `${d}_${sub.split('').sort().join('')}`).replace(new RegExp(`(?<![A-Za-z0-9_])${dep}(?![A-Za-z0-9_(])`, 'g'), `${dep}_0`);
  const parts = t.split('='); if (parts.length > 2) return null;
  const A = parseOr(parts[0]), B = parts.length === 2 ? parseOr(parts[1]) : parseOr('0'); if (!A || !B) return R('unknown', 'Could not read this PDE', ['Write partial derivatives as u_t, u_xx, u_xy, or ∂u/∂t, ∂²u/∂x².'], null, [], s0, { error: 'pde' });
  const F = sub(A, B), isU = (v: string) => v.startsWith(dep + '_') && /^[A-Za-z]_[0xyzt]+$/.test(v);
  const dvars = [...new Set(variables(F).filter(isU))].filter((v) => v !== `${dep}_0`), ords = dvars.map((v) => v.split('_')[1].length), order = Math.max(...ords, 1);
  const ln = lin(F, isU), names = variables(F), indepVars = [...new Set(dvars.flatMap((v) => v.split('_')[1].split('')))].sort();
  const nm = (v: string) => `${dep}_${v}`, facts: string[] = [];
  facts.push(`Order ${order}, in the variables ${indepVars.join(', ')}. The unknown is the function ${dep}(${indepVars.join(', ')}), so solutions are fields, not numbers or curves.`);
  let label = `PDE, order ${order}`, type = '';
  const names2 = names.filter((v) => !isU(v) || true);
  if (order === 2) {
    const n = indepVars.length, M: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    const co = (key: string) => { const sorted = key.split('').sort().join(''), v = nm(sorted); if (!names.includes(v)) return 0; return [1, 1.7].map((b) => coeff(F, names2, v, b)); };
    let dependsOnSolution = false;
    for (let a = 0; a < n; a++) for (let b = a; b < n; b++) { const c = co(indepVars[a] + indepVars[b]); if (c === 0) continue; if (Math.abs(c[0] - c[1]) > 1e-9) dependsOnSolution = true; M[a][b] = M[b][a] = a === b ? c[0] : c[0] / 2; }
    if (!dependsOnSolution) {
      const ev = jacobiSym(M), pos = ev.filter((x) => x > 1e-9).length, neg = ev.filter((x) => x < -1e-9).length, zero = n - pos - neg;
      type = zero > 0 ? 'parabolic' : pos === 0 || neg === 0 ? 'elliptic' : pos === 1 || neg === 1 ? 'hyperbolic' : 'ultrahyperbolic';
      const disc = n === 2 ? ` B² − 4AC = ${sigfig(4 * M[0][1] ** 2 - 4 * M[0][0] * M[1][1])}${n === 2 && 4 * M[0][1] ** 2 - 4 * M[0][0] * M[1][1] === 0 ? ' (zero: parabolic)' : ''}.` : '';
      label = `PDE, order 2, ${ln.linear ? 'linear' : 'nonlinear'}, ${type}`;
      facts.push(type === 'elliptic' ? 'Elliptic (like Laplace and Poisson): no preferred direction, solutions are smooth and set by values on the boundary. Boundary-value problems are well posed; initial-value problems are not.' : type === 'parabolic' ? 'Parabolic (like the heat equation): diffusion. Solutions smooth out as time moves forward, and the problem is ill-posed backwards in time.' : type === 'hyperbolic' ? 'Hyperbolic (like the wave equation): signals travel at finite speed along characteristics, and sharp features (shocks, pulses) can survive.' : 'Mixed signs in more than one direction: ultrahyperbolic, which is unusual.');
      if (disc) facts.push('Classified by the discriminant:' + disc + ' (letters other than the unknown are taken as positive numbers).');
    } else { label = 'PDE, order 2, quasilinear'; facts.push('The coefficients of the second derivatives depend on the solution itself, so the type (elliptic, parabolic, hyperbolic) can change from place to place.'); }
  } else if (order === 1) { label = `PDE, order 1, ${ln.linear ? 'linear' : 'nonlinear'}`; facts.push('A first-order PDE is solved along characteristic curves: ordinary differential equations that carry the solution along. Transport equations move a profile; nonlinear ones (Burgers) steepen into shocks.'); }
  else facts.push('Third order and above (for example KdV, u_t + 6uu_x + u_xxx = 0) are classed by their dispersion and nonlinearity, not by elliptic, parabolic or hyperbolic.');
  facts.push(ln.linear ? 'Linear: solutions can be added, so Fourier series and separation of variables work.' : 'Nonlinear: solutions cannot be added together, and shocks, solitons or pattern formation can appear.');
  const key = dvars.map((v) => v.split('_')[1]).sort().join(',');
  let named = '';
  if (type === 'parabolic' && /^t,.*(xx|yy)/.test(key.replace(/^(t,)?/, 't,'))) named = 'This looks like the heat (diffusion) equation u_t = k u_xx.';
  if (type === 'hyperbolic' && key.includes('tt')) named = 'This looks like the wave equation u_tt = c² u_xx.';
  if (type === 'elliptic' && !key.includes('t')) named = 'This looks like the Laplace or Poisson equation.';
  if (named) facts.push(named);
  void deps;
  return R('pde', label, facts, 'pde-explorer', ['fourier-visualiser', 'numerical-methods', 'field-line-plotter'], s0, { toolNote: 'Fourier visualiser shows how the series solutions of the heat and wave equations are built.' });
}

// ---------- recurrences, iterated maps ----------
const shiftOf = (m: RegExpMatchArray) => { const g = m[2] ?? m[3] ?? m[5] ?? m[6]; return g ? Number(g.replace(/\s/g, '')) : 0; };
const idxPattern = (nm: string) => `(?<![A-Za-z])(${nm})\\s*(?:_\\s*\\{\\s*n\\s*([+-]\\s*\\d+)?\\s*\\}|_\\s*\\(\\s*n\\s*([+-]\\s*\\d+)?\\s*\\)|_\\s*n(?![A-Za-z0-9])()|\\(\\s*n\\s*([+-]\\s*\\d+)?\\s*\\)|\\[\\s*n\\s*([+-]\\s*\\d+)?\\s*\\])`;
function recurrence(s: string): Result | null {
  const eq = s.indexOf('='); if (eq < 0) return null;
  const lm = new RegExp('^\\s*' + idxPattern('[A-Za-z]') + '\\s*$').exec(s.slice(0, eq)); if (!lm) return null;
  const name = lm[1], lhsShift = shiftOf(lm), rhs = s.slice(eq + 1);
  const re = new RegExp(idxPattern(name), 'g');
  const refs = [...rhs.matchAll(re)].map(shiftOf);
  if (!refs.length) {
    const body = rhs.replace(/\^\{?([^}]*)\}?/g, '^$1');
    const n = parseOr(body.replace(/\bn\b/g, 'x'));
    return R('sequence', 'Sequence given by a formula', ['The n-th term is computed directly from n. The tool lists terms, plots them and tests whether they converge.'], 'sequence-explorer', ['number-patterns', 'function-grapher'], s, { preview: n ? seqPreview(n, 'x') : undefined });
  }
  const span = lhsShift - Math.min(...refs), order = Math.max(span, 1), clean = rhs.replace(re, (...g) => { const sh = shiftOf(g as unknown as RegExpMatchArray); return `${name}_${sh > 0 ? 'p' + sh : sh < 0 ? 'm' + -sh : '0'}`; });
  const sym = (v: string) => v.startsWith(name + '_'), node = parseOr(clean);
  const ln = node ? lin(node, sym) : { linear: true, has: true };
  const nodeVars = node ? variables(node) : [], hasN = nodeVars.includes('n');
  const facts = [`Order ${order}: each term is built from the previous ${order === 1 ? 'one' : order + ' terms'}.`, ln.linear ? `Linear${hasN ? ', with coefficients that depend on n' : ', with constant coefficients'}: terms behave like r^n for the roots r of a characteristic polynomial (Fibonacci grows like the golden ratio to the n).` : 'Nonlinear: the next term is not proportional to earlier ones. First-order nonlinear maps such as the logistic map x_(n+1) = r x_n (1 − x_n) can have cycles and chaos.'];
  const chaos = order === 1 && !ln.linear;
  return R('recurrence', `Recurrence (difference equation), order ${order}, ${ln.linear ? 'linear' : 'nonlinear'}`, facts, chaos ? 'chaos-explorer' : 'sequence-explorer', chaos ? ['sequence-explorer', 'fractal-explorer'] : ['recurrence-explorer', 'number-theory-toolkit'], s, { preview: order === 1 && node ? orbitPreview(node, name) : undefined });
}
function orbitPreview(node: Node, name: string): Preview | undefined {
  try {
    const own = `${name}_0`, vs = variables(node).filter((v) => v !== own && v !== 'e'), par = vs.map((v) => (v === 'r' ? 3.7 : v === 'n' ? 0 : 1));
    const names = [own, 'e', ...vs], g = compile(node, names); let x = 0.3, n = 0; const xs: number[] = [], ys: number[] = [];
    for (let i = 0; i < 60; i++) { xs.push(i); ys.push(x); x = g([x, Math.E, ...par.map((p, k) => (vs[k] === 'n' ? i : p))]); n++; if (!Number.isFinite(x) || Math.abs(x) > 1e9) break; }
    void n; return { kind: 'series', xs, ys: [ys], labels: ['x_n'], xlabel: 'n', ylabel: 'x_n', note: `Orbit from x_0 = 0.3${vs.includes('r') ? ' with r = 3.7' : ' (other letters set to 1)'}.` };
  } catch { return undefined; }
}
function seqPreview(node: Node, v: string): Preview | undefined {
  try { const names = [v, 'e', ...variables(node).filter((q) => q !== v && q !== 'e')], g = compile(node, names), xs: number[] = [], ys: number[] = []; for (let n = 1; n <= 30; n++) { const y = g([n, Math.E, ...names.slice(2).map(() => 1)]); if (Number.isFinite(y)) { xs.push(n); ys.push(y); } } return ys.length ? { kind: 'series', xs, ys: [ys], labels: ['a_n'], xlabel: 'n', ylabel: 'a_n', note: 'First 30 terms (other letters set to 1).' } : undefined; } catch { return undefined; }
}
function iterated(s: string): Result {
  const complex = /\bz\b/.test(s) && /\bc\b/.test(s);
  return R('iterated', complex ? 'Iterated complex map (fractal)' : 'Iterated map', complex ? ['Apply the rule again and again. Points whose orbit stays bounded form a filled Julia set (c fixed) or, plotted by c, the Mandelbrot set.'] : ['Apply the rule again and again: x → f(x) → f(f(x)) ... The long-run behaviour is a fixed point, a cycle or chaos, depending on the parameter.'], complex ? 'fractal-explorer' : 'chaos-explorer', complex ? ['chaos-explorer'] : ['fractal-explorer', 'sequence-explorer'], s);
}
function fractional(s: string): Result | null {
  const m1 = /\bd\^?\(?([\d.]+(?:\/\d+)?|[αa-z])\)?([A-Za-z])\s*\/\s*d[A-Za-z]\^?\(?([\d.]+(?:\/\d+)?|[αa-z])\)?/.exec(s);
  let frac = false;
  if (m1) { const o = m1[1].includes('/') ? m1[1].split('/').reduce((a, b) => Number(a) / Number(b)) : Number(m1[1]); frac = Number.isNaN(o) ? /^[α]/.test(m1[1]) : !Number.isInteger(o); }
  if (/\bD\s*\^\s*\(?\s*([\d.]+\/?\d*|alpha|α)\s*\)?\s*[A-Za-z]/.test(s)) { const m2 = /\bD\s*\^\s*\(?\s*([\d.]+\/?\d*|alpha|α)/.exec(s)!; const o = m2[1].includes('/') ? m2[1].split('/').reduce((a, b) => Number(a) / Number(b)) : Number(m2[1]); frac = Number.isNaN(o) ? true : !Number.isInteger(o); }
  if (/\b(caputo|riemann.?liouville|fractional)\b/i.test(s)) frac = true;
  if (!frac) return null;
  return R('fractional', 'Fractional differential equation', ['The derivative has a non-whole order (such as ½). It remembers the whole past of the function (a weighted average of all earlier values), so solutions decay slowly like Mittag-Leffler functions instead of e^(−t).', 'There is no standard closed form for most; they are solved numerically.'], 'fractional-derivatives', ['special-functions', 'numerical-methods'], s, { toolNote: 'No fibub tool solves fractional equations yet. The atlas card shows a Mittag-Leffler decay.' });
}
function sde(s: string): Result {
  const m = /^\s*d([A-Za-z])(?:_t)?\s*=\s*(.+)$/.exec(s);
  let preview: Preview | undefined;
  if (m) {
    const X = m[1], body = m[2].replace(/\bd([WB])(?:_t)?\b/g, 'DW_').replace(/\bdt\b/g, 'DT_');
    const n = parseOr(body);
    if (n) {
      const vs = variables(n).filter((v) => !['DW_', 'DT_', X, 't', 'e'].includes(v)), names = ['DT_', 'DW_', X, 't', 'e', ...vs];
      try {
        const g = compile(n, names), par = vs.map((v) => (v === 'mu' ? 0.5 : v === 'sigma' ? 0.4 : 1)), base = (dt: number, dw: number, x: number, t: number) => g([dt, dw, x, t, Math.E, ...par]);
        const drift = (x: number, t: number) => base(1, 0, x, t) - base(0, 0, x, t), diff = (x: number, t: number) => base(0, 1, x, t) - base(0, 0, x, t);
        const N = 400, T = 1, h = T / N, ys: number[][] = [], xs = Array.from({ length: N + 1 }, (_, i) => i * h), rnd = mulberry(7);
        for (let p = 0; p < 6; p++) { let x = 1, t = 0; const path = [x]; for (let i = 0; i < N; i++) { const u1 = rnd() || 1e-12, u2 = rnd(), z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); x += drift(x, t) * h + diff(x, t) * Math.sqrt(h) * z; t += h; path.push(Number.isFinite(x) ? x : NaN); } ys.push(path); }
        preview = { kind: 'series', xs, ys, labels: ys.map((_, i) => `path ${i + 1}`), xlabel: 't', ylabel: X, note: `Six sample paths by the Euler–Maruyama method from ${X}(0) = 1. Letters other than ${X}, t are set to 1 (μ = 0.5, σ = 0.4 if named so).` };
      } catch { /* no preview */ }
    }
  }
  return R('sde', 'Stochastic differential equation', ['A drift term (the dt part) plus random kicks (the dW part, Brownian motion). Every run gives a different path, so the answer is a probability distribution of paths, not one curve.', 'Paths are continuous but nowhere smooth: they have no derivative, which is why the equation is written with differentials.'], 'sde-simulator', ['distribution-explorer', 'agent-based-models'], s, { preview, toolNote: 'No fibub tool solves SDEs yet. The distribution explorer shows the Gaussian and lognormal laws that simple SDEs produce.' });
}
function series(s: string): Result {
  let body = '', v = 'n', lo = '1', hi = 'inf';
  let m = /^(?:sum|Σ|∑|\\sum)\s*_?\s*[({]?\s*([a-z])\s*=\s*([^)}^\s]+)\s*[)}]?\s*\^\s*[({]?\s*([^)}\s]+)\s*[)}]?\s*(.+)$/i.exec(s);
  if (m) { v = m[1]; lo = m[2]; hi = m[3]; body = m[4]; }
  else if ((m = /^sum\s*\(\s*(.+?)\s*,\s*([a-z])\s*(?:=|,)\s*([^,.\s]+)\s*(?:\.\.|,|to)\s*([^,)\s]+)\s*\)\s*$/i.exec(s))) { body = m[1]; v = m[2]; lo = m[3]; hi = m[4]; }
  else if ((m = /^(?:sum|Σ|∑)\s*(?:of\s+)?(.+?)\s*,?\s*(?:for\s+)?([a-z])\s*=\s*([^\s.]+)\s*(?:\.\.|to|→|,)\s*(\S+)$/i.exec(s))) { body = m[1]; v = m[2]; lo = m[3]; hi = m[4]; }
  const base = R('series', 'Infinite or finite series', ['A series adds up terms. It converges when the partial sums settle on a number, and diverges otherwise (the harmonic series 1 + 1/2 + 1/3 + ... grows without bound, though very slowly).'], 'series-lab', ['sequence-explorer', 'numerical-methods'], s);
  if (!body) return { ...base, error: 'limits', facts: [...base.facts, 'To see partial sums, write it like: sum 1/n^2, n=1..inf'] };
  const L = constant(lo), H = /^(inf|infinity|infty|∞)$/i.test(hi) ? Infinity : constant(hi), node = parseOr(body.replace(/^\(|\)$/g, (c) => c));
  if (!Number.isFinite(L) || (H !== Infinity && !Number.isFinite(H)) || !node) return { ...base, error: 'read', facts: [...base.facts, 'The limits or the summand could not be read. Try: sum 1/n^2, n=1..inf'] };
  const par = variables(node).filter((q) => q !== v && q !== 'e'), g = compile(node, [v, 'e', ...par]), N = Math.min(H === Infinity ? 200 : H, 2000);
  const xs: number[] = [], ys: number[] = []; let sum = 0, bad = false;
  for (let k = L; k <= N; k++) { const t = g([k, Math.E, ...par.map(() => 1)]); if (!Number.isFinite(t)) { bad = true; break; } sum += t; xs.push(k); ys.push(sum); }
  const facts = [...base.facts];
  if (bad) facts.push('A term is undefined (for example division by zero), so the series is not defined as written.');
  else if (H !== Infinity) facts.push(`Finite sum from ${L} to ${H}: ${sigfig(sum)}.`);
  else if (ys.length > 40) { const a = ys[ys.length - 1], b = ys[Math.floor(ys.length / 2)], c = ys[Math.floor(ys.length / 4)]; const d1 = Math.abs(a - b), d2 = Math.abs(b - c); facts.push(d1 < 1e-9 * Math.max(1, Math.abs(a)) || d1 < 0.6 * d2 && d1 < 0.1 * Math.max(1, Math.abs(a)) ? `Partial sums settle near ${sigfig(a)} after ${ys.length} terms (a numerical estimate, not a proof).` : `The partial sums are still moving after ${ys.length} terms (${sigfig(c)}, ${sigfig(b)}, ${sigfig(a)}), which suggests it diverges or converges very slowly.`); }
  return { ...base, facts, preview: ys.length > 1 ? { kind: 'series', xs, ys: [ys], labels: ['partial sum'], xlabel: v, ylabel: 'partial sum', note: `Partial sums of the first ${ys.length} terms (other letters set to 1).` } : undefined };
}
function matrix(s: string): Result {
  const eig = /eigen|lambda|[A-Z]\s*\*?\s*[xv]\s*=\s*(?:lambda|[a-z]\s*\*?)\s*[xv]/i.test(s) || /\bdet\b/i.test(s);
  return R('matrix', eig ? 'Matrix eigenvalue problem' : 'Matrix equation', eig ? ['Eigenvectors are the directions a matrix only stretches (by the eigenvalue), never turns. They come from det(A − λI) = 0.', 'A 2×2 matrix maps the unit circle to an ellipse whose axes are along the singular vectors; the eigenvectors are the lines left in place.'] : ['A linear system Ax = b: the matrix A moves space around and the solution is the point that lands on b. If det A = 0 the map flattens space and there is no unique solution.'], eig ? 'eigen-visualiser' : 'matrix-calculator', ['matrix-transform', 'matrix-calculator'], s);
}

// ---------- the atlas of equation families ----------
export type Family = { id: string; group: string; name: string; form: string; meaning: string; tool: string; alt?: string; broken?: boolean; try?: string };
export const GROUPS = ['Algebraic', 'Transcendental and whole-number', 'Curves, surfaces and fields', 'Functional and difference', 'Ordinary differential (ODE)', 'Partial differential (PDE)', 'Integral, delay, random and fractional', 'Complex, matrix and iterated', 'Inequalities', 'Broken and ill-posed'] as const;
export const FAMILIES: Family[] = [
  { id: 'linear', group: 'Algebraic', name: 'Linear', form: 'ax + b = 0, y = mx + c', meaning: 'A straight line. Exactly one root, found by dividing; two lines meet in one point unless parallel.', tool: 'symbolic-algebra', alt: 'function-grapher', try: '3x - 6 = 0' },
  { id: 'quadratic', group: 'Algebraic', name: 'Quadratic', form: 'ax² + bx + c = 0', meaning: 'A parabola. The discriminant b² − 4ac says whether it crosses the axis twice, touches once or misses.', tool: 'function-grapher', alt: 'symbolic-algebra', try: 'x^2 - 5x + 6 = 0' },
  { id: 'cubic', group: 'Algebraic', name: 'Cubic', form: 'ax³ + bx² + cx + d = 0', meaning: 'An S-shaped curve with one or three real roots. Cardano found a formula in 1545.', tool: 'function-grapher', try: 'x^3 - 3x = 0' },
  { id: 'quartic', group: 'Algebraic', name: 'Quartic', form: 'ax⁴ + … + e = 0', meaning: 'A W or M shape with up to four real roots. Ferrari\'s formula exists but is enormous.', tool: 'function-grapher', try: 'x^4 - 5x^2 + 4 = 0' },
  { id: 'quintic', group: 'Algebraic', name: 'Quintic and higher', form: 'x⁵ + … = 0', meaning: 'No formula in radicals exists (Abel and Ruffini). Roots are found numerically, one at a time.', tool: 'numerical-methods', alt: 'function-grapher', try: 'x^5 - x - 1 = 0' },
  { id: 'algebraic-curve', group: 'Algebraic', name: 'Algebraic curves', form: 'F(x, y) = 0, F a polynomial', meaning: 'Curves with loops, cusps and several y for one x: circles, ellipses, the folium of Descartes.', tool: 'function-grapher', try: 'x^3 + y^3 = 3xy' },
  { id: 'poly-system', group: 'Algebraic', name: 'Systems of polynomial equations', form: 'F₁ = 0, F₂ = 0', meaning: 'Each equation is a curve; the solutions are where they cross. Bézout: at most (degree × degree) points.', tool: 'function-grapher', alt: 'matrix-calculator', try: 'x^2 + y^2 = 4; y = x^2 - 1' },
  { id: 'transcendental', group: 'Transcendental and whole-number', name: 'Transcendental', form: 'eˣ = 3x, cos x = x', meaning: 'Polynomial and non-polynomial parts mixed. No formula; plot both sides and find where they meet, then polish with Newton\'s method.', tool: 'numerical-methods', alt: 'function-grapher', try: 'e^x = 3x' },
  { id: 'diophantine', group: 'Transcendental and whole-number', name: 'Diophantine', form: 'x² + y² = z² in integers', meaning: 'Only whole-number answers count, so solutions are lattice points. Some have none, some infinitely many; there is no general method.', tool: 'number-theory-toolkit', alt: 'number-patterns', try: 'x^2 + y^2 = z^2 in integers' },
  { id: 'pell', group: 'Transcendental and whole-number', name: 'Pell equation', form: 'x² − n y² = 1', meaning: 'A hyperbola with infinitely many whole-number points, each built from the last. They grow quickly: for n = 2 the next after (3, 2) is (17, 12).', tool: 'number-theory-toolkit', try: 'x^2 - 2y^2 = 1 in integers' },
  { id: 'polar', group: 'Curves, surfaces and fields', name: 'Polar curves', form: 'r = f(θ)', meaning: 'Radius as a function of angle: roses, spirals, cardioids.', tool: 'function-grapher', try: 'r = cos(3 theta)' },
  { id: 'parametric', group: 'Curves, surfaces and fields', name: 'Parametric curves', form: '(x(t), y(t))', meaning: 'A moving point. Loops, cusps and Lissajous figures appear that no y = f(x) can show.', tool: 'function-grapher', try: '(sin(3t), sin(2t))' },
  { id: 'surface', group: 'Curves, surfaces and fields', name: 'Surfaces', form: 'z = f(x, y), F(x, y, z) = 0', meaning: 'A height over the plane, or an implicit surface found where F changes sign. Spheres, saddles, the gyroid.', tool: 'surface-plotter', alt: 'function-grapher', try: 'z = x^2 - y^2' },
  { id: 'vector-field', group: 'Curves, surfaces and fields', name: 'Vector fields', form: 'F = (P(x, y), Q(x, y))', meaning: 'An arrow at every point. Follow the arrows to get flow lines; divergence and curl say where it spreads and turns.', tool: 'vector-field-plotter', alt: 'field-line-plotter', try: 'F = (y, -x)' },
  { id: 'functional', group: 'Functional and difference', name: 'Functional equations', form: 'f(x + y) = f(x) + f(y), f(−x) = f(x)', meaning: 'The unknown is a whole function, pinned down by symmetry or by how it combines. Evenness is a mirror; additivity forces a straight line.', tool: 'functional-equations', alt: 'broken-functions', try: 'f(x+y) = f(x) + f(y)' },
  { id: 'recurrence', group: 'Functional and difference', name: 'Linear recurrences', form: 'aₙ₊₁ = aₙ + aₙ₋₁', meaning: 'Each term from the ones before. Fibonacci ratios settle on the golden ratio 1.618…', tool: 'recurrence-explorer', alt: 'sequence-explorer', try: 'F(n) = F(n-1) + F(n-2)' },
  { id: 'logistic', group: 'Functional and difference', name: 'Nonlinear maps', form: 'xₙ₊₁ = r xₙ (1 − xₙ)', meaning: 'A cobweb of iteration: a fixed point, a cycle or chaos depending on r.', tool: 'chaos-explorer', alt: 'sequence-explorer', try: 'x_(n+1) = r x_n (1 - x_n)' },
  { id: 'ode1', group: 'Ordinary differential (ODE)', name: 'First order', form: "y' = f(x, y)", meaning: 'A slope at every point. Solutions are curves that follow the slopes and never cross.', tool: 'slope-field', alt: 'ode-solver', try: "y' = x - y" },
  { id: 'ode-linear', group: 'Ordinary differential (ODE)', name: 'Linear', form: "y'' + 2ζω y' + ω² y = 0", meaning: 'Springs and circuits. Solutions add together; damped oscillation is a cosine inside a shrinking envelope.', tool: 'ode-solver', try: "y'' + 0.4 y' + 4 y = 0" },
  { id: 'ode-nonlinear', group: 'Ordinary differential (ODE)', name: 'Nonlinear', form: "θ'' + sin θ = 0", meaning: 'The pendulum. Small swings are closed loops in the phase plane; the swing that just reaches the top separates swinging from spinning.', tool: 'ode-solver', alt: 'chaos-explorer', try: "y'' + sin(y) = 0" },
  { id: 'ode-system', group: 'Ordinary differential (ODE)', name: 'Systems', form: "x' = ax − bxy, y' = −cy + dxy", meaning: 'Coupled rates, such as predators and prey. Orbits circle a balance point.', tool: 'ode-solver', alt: 'matrix-transform', try: "x' = x - x*y; y' = -y + x*y" },
  { id: 'ode-chaos', group: 'Ordinary differential (ODE)', name: 'Chaotic', form: "x' = σ(y − x), y' = x(ρ − z) − y, z' = xy − βz", meaning: 'The Lorenz butterfly: bounded, never repeating, and sensitive to the smallest change in the start.', tool: 'chaos-explorer', alt: 'ode-solver', try: "x' = 10(y - x); y' = x(28 - z) - y; z' = x*y - 2.67 z" },
  { id: 'pde-elliptic', group: 'Partial differential (PDE)', name: 'Elliptic', form: '∇²u = 0 (Laplace), ∇²u = f (Poisson)', meaning: 'Steady states: smooth, with no peaks inside. Set by the values on the boundary, like voltage around two charges.', tool: 'pde-explorer', alt: 'field-line-plotter', try: 'u_xx + u_yy = 0' },
  { id: 'pde-parabolic', group: 'Partial differential (PDE)', name: 'Parabolic', form: 'u_t = k u_xx', meaning: 'Heat spreading. A spike melts into a wide bump and information is lost, so it cannot be run backwards.', tool: 'pde-explorer', alt: 'fourier-visualiser', try: 'u_t = u_xx' },
  { id: 'pde-hyperbolic', group: 'Partial differential (PDE)', name: 'Hyperbolic', form: 'u_tt = c² u_xx', meaning: 'Waves. A pulse splits into two that travel at speed c without changing shape (d\'Alembert).', tool: 'pde-explorer', alt: 'fourier-visualiser', try: 'u_tt = 4 u_xx' },
  { id: 'pde-nonlinear', group: 'Partial differential (PDE)', name: 'Nonlinear', form: 'u_t + u u_x = ν u_xx (Burgers)', meaning: 'Waves that steepen into shocks: fast parts catch up with slow parts, until diffusion smooths the front.', tool: 'pde-explorer', try: 'u_t + u u_x = 0.1 u_xx' },
  { id: 'integral', group: 'Integral, delay, random and fractional', name: 'Integral equations', form: 'y(x) = 1 + ∫₀ˣ y(t) dt', meaning: 'The unknown sits inside an integral. Guess, plug in, repeat (Picard): the guesses 1, 1 + x, 1 + x + x²/2 … climb towards eˣ.', tool: 'integral-equations', alt: 'numerical-methods', try: 'y(x) = 1 + ∫ y(t) dt' },
  { id: 'delay', group: 'Integral, delay, random and fractional', name: 'Delay differential', form: "y'(t) = −a y(t − τ)", meaning: 'The rate depends on the past. A delay turns smooth decay into oscillation, and a long enough one into growth.', tool: 'delay-equations', alt: 'ode-solver', try: "y'(t) = -y(t-1)" },
  { id: 'sde', group: 'Integral, delay, random and fractional', name: 'Stochastic differential', form: 'dX = μX dt + σX dW', meaning: 'A drift plus random kicks. Every run is a different jagged path; the answer is a spread of paths.', tool: 'sde-simulator', alt: 'distribution-explorer', try: 'dX = mu X dt + sigma X dW' },
  { id: 'fractional', group: 'Integral, delay, random and fractional', name: 'Fractional differential', form: 'Dᵅ y = −y, 0 < α < 1', meaning: 'A derivative of order ½ remembers the whole past. Decay is a slow power law instead of e⁻ᵗ.', tool: 'fractional-derivatives', alt: 'special-functions', try: 'D^0.5 y = -y' },
  { id: 'complex', group: 'Complex, matrix and iterated', name: 'Complex equations', form: 'w = f(z), z = x + iy', meaning: 'Four dimensions folded into colour: hue is the direction of the answer, brightness its size. Zeros are where every colour meets.', tool: 'complex-plotter', try: 'w = z^2 - 1' },
  { id: 'matrix', group: 'Complex, matrix and iterated', name: 'Matrix equations', form: 'A x = λ x', meaning: 'A matrix turns the unit circle into an ellipse. Eigenvectors are the directions that are only stretched, not turned.', tool: 'eigen-visualiser', alt: 'matrix-transform', try: 'A x = lambda x' },
  { id: 'linear-system', group: 'Complex, matrix and iterated', name: 'Linear systems', form: 'A x = b', meaning: 'Lines (or planes) meeting. One solution, none if parallel, infinitely many if they coincide.', tool: 'matrix-calculator', alt: 'matrix-transform', try: '2x + 3y = 5; x - y = 1' },
  { id: 'fractal', group: 'Complex, matrix and iterated', name: 'Iterated maps and fractals', form: 'z → z² + c', meaning: 'Repeat the rule. The values of c whose orbit stays bounded form the Mandelbrot set.', tool: 'fractal-explorer', alt: 'chaos-explorer', try: 'z -> z^2 + c' },
  { id: 'transform', group: 'Integral, delay, random and fractional', name: 'Integral transforms', form: 'F(s) = ∫₀^∞ f(t) e^(−st) dt', meaning: 'Swap a signal for its picture in another space. Laplace poles in the right half-plane mean growth; a CT scanner inverts the Radon transform.', tool: 'transform-visualiser', alt: 'fourier-visualiser', try: 'F(s) = 1/(s^2 + 2s + 5)' },
  { id: 'map2d', group: 'Functional and difference', name: 'Area-preserving maps', form: "(x, y) → (2x + y, x + y) mod 1", meaning: 'Arnold\'s cat map scrambles a picture, then brings it back after a fixed number of steps. The standard map mixes islands and chaos.', tool: 'recurrence-explorer', alt: 'chaos-explorer', try: 'x_(n+1) = 2x_n + y_n; y_(n+1) = x_n + y_n' },
  { id: 'reaction-diffusion', group: 'Partial differential (PDE)', name: 'Reaction-diffusion', form: 'u_t = D_u ∇²u − uv² + F(1 − u)', meaning: 'Two chemicals that spread at different speeds make spots and stripes (Turing). Gray-Scott, Lenia and brain neural fields live here.', tool: 'neural-fields', alt: 'pde-explorer', try: 'u_t = u_xx - u v^2 + 0.04(1 - u)' },
  { id: 'riemann-surface', group: 'Complex, matrix and iterated', name: 'Many-valued functions', form: 'w = √z, w = log z', meaning: 'One z, several w. Walk once round 0 and √z changes sign; the sheets of the Riemann surface glue the answers into one smooth surface.', tool: 'riemann-surfaces', alt: 'complex-plotter', try: 'w = sqrt(z)' },
  { id: 'quaternion', group: 'Complex, matrix and iterated', name: 'Quaternion and 3D fractals', form: 'q → q² + c, q in ℍ', meaning: 'The Julia set rule with 4D numbers. We see 3D slices; the Mandelbulb is a look-alike, not a true 3D Mandelbrot.', tool: 'quaternion-julia', alt: 'fractal-explorer', try: 'z -> z^2 + c' },
  { id: 'four-d', group: 'Curves, surfaces and fields', name: 'Four dimensions', form: 'x² + y² + z² + w² = 1', meaning: 'Shapes with a fourth axis: the tesseract and 600-cell, seen as shadows or slices while they turn in six planes.', tool: 'four-d-viewer', alt: 'surface-plotter', try: 'x^2 + y^2 + z^2 = 1' },
  { id: 'curved-space', group: 'Curves, surfaces and fields', name: 'Curved space', form: 'ds² = dr²/(1 − r_s/r) + …', meaning: 'Straight lines become geodesics. On a sphere triangles have more than 180°, on a hyperbolic plane less; near a black hole light circles at 1.5 r_s.', tool: 'curved-space-plotter', alt: 'poincare-disk', try: 'x^2 + y^2 = 1' },
  { id: 'tropical', group: 'Algebraic', name: 'Tropical and p-adic', form: 'max(0, x + 4, 2x + 3)', meaning: 'Replace + by max and × by +: polynomials turn into piecewise-straight skeletons. p-adic numbers measure size by divisibility, so they form a tree.', tool: 'exotic-algebra', alt: 'number-theory-toolkit', try: 'y = max(0, x + 4, 2x + 3)' },
  { id: 'learned', group: 'Broken and ill-posed', name: 'Learned equations', form: 'data → ẋ = Θ(x) ξ', meaning: 'Find the equation behind data (SINDy), or let a neural network learn a solution (PINN). Both fail in telling ways: noise, missing terms, stiff or fast problems.', tool: 'equation-finder', alt: 'physics-informed-nets', broken: true, try: 'y = 3x^2 + 2' },
  { id: 'elliptic', group: 'Algebraic', name: 'Elliptic curves', form: 'y² = x³ + ax + b', meaning: 'A cubic curve whose points can be added: draw a line through two points, the third crossing (flipped) is their sum. Over a finite field this powers modern cryptography.', tool: 'elliptic-curves', alt: 'number-theory-toolkit', try: 'y^2 = x^3 - x + 1' },
  { id: 'continued', group: 'Transcendental and whole-number', name: 'Continued fractions', form: 'x = a₀ + 1/(a₁ + 1/(a₂ + …))', meaning: 'Every number as a tower of fractions. Cutting it off gives the best possible fractions: 355/113 for π. Square roots repeat forever.', tool: 'continued-fractions', alt: 'number-theory-toolkit', try: 'x = 1 + 1/x' },
  { id: 'variational', group: 'Ordinary differential (ODE)', name: 'Variational problems', form: '∂L/∂y − d/dx ∂L/∂y′ = 0', meaning: 'Find the curve that makes a total smallest: the fastest slide (a cycloid), the hanging chain (a catenary). Sometimes no smooth answer exists.', tool: 'calculus-of-variations', alt: 'ode-solver', try: "y'' = (1 + y'^2) / (2y)" },
  { id: 'soliton', group: 'Partial differential (PDE)', name: 'Solitons', form: 'u_t + 6 u u_x + u_xxx = 0', meaning: 'Waves that keep their shape and pass through each other, coming out only shifted. Tall ones travel faster.', tool: 'soliton-explorer', alt: 'pde-explorer', try: 'u_t + 6 u u_x + u_xxx = 0' },
  { id: 'eigen-laplace', group: 'Partial differential (PDE)', name: 'Eigenmodes of shapes', form: '∇²u + λu = 0, u = 0 on the edge', meaning: 'The notes a drum can play. Circles give Bessel zeros, squares give π²(m² + n²); two different drums can sound the same.', tool: 'drum-modes', alt: 'pde-explorer', try: 'u_xx + u_yy + 5 u = 0' },
  { id: 'conformal', group: 'Complex, matrix and iterated', name: 'Conformal maps', form: 'w = z + 1/z (Joukowski)', meaning: 'Complex functions bend a grid but keep every angle right, except at critical points. A circle becomes an aircraft wing.', tool: 'conformal-maps', alt: 'complex-plotter', try: 'w = z + 1/z' },
  { id: 'catastrophe', group: 'Broken and ill-posed', name: 'Catastrophes and sudden jumps', form: 'V = x⁴/4 + a x²/2 + b x', meaning: 'Smoothly changing controls can make the resting state jump. The cusp: two valleys, one disappears, the ball falls.', tool: 'catastrophe-theory', alt: 'ode-solver', broken: true, try: 'y = x^4/4 - x^2 + 0.3x' },
  { id: 'b-integrator', group: 'Broken and ill-posed', name: 'Numerical drift', form: "x'' = −x by Euler's method", meaning: 'The exact orbit is a circle; Euler spirals outwards and gains energy every step. Leapfrog keeps it bounded.', tool: 'numerical-integrators', alt: 'ode-solver', broken: true, try: "y'' = -y" },
  { id: 'zeta', group: 'Transcendental and whole-number', name: 'Riemann zeta', form: 'ζ(s) = Σ 1/nˢ', meaning: 'A sum over all whole numbers that secretly knows the primes. Its zeros on the line Re s = 1/2 rebuild the prime staircase, wave by wave.', tool: 'zeta-explorer', alt: 'special-functions', try: 'y = 1/x^2' },
  { id: 'tower', group: 'Transcendental and whole-number', name: 'Power towers', form: 'y = x^(x^(x^…))', meaning: 'An endless tower settles only for x between e^−e and e^(1/e); its limit is the solution of y = x^y, given by the Lambert W function.', tool: 'tetration', alt: 'fractal-explorer', try: 'y = x^y' },
  { id: 'modular', group: 'Complex, matrix and iterated', name: 'Modular forms', form: 'f((aτ + b)/(cτ + d)) = (cτ + d)ᵏ f(τ)', meaning: 'Functions on the upper half-plane with a huge symmetry. The j-function and Ramanujan’s τ live here; they were key to proving Fermat’s Last Theorem.', tool: 'modular-forms', alt: 'poincare-disk', try: 'w = (a z + b)/(c z + d)' },
  { id: 'quintic-monodromy', group: 'Algebraic', name: 'Why the quintic has no formula', form: 'x⁵ + x + a = 0', meaning: 'Loop a coefficient and the roots swap places. For degree 5 the swaps form a group that is not solvable, so no formula with roots (√, ∛, …) can exist.', tool: 'galois-solvability', alt: 'symbolic-algebra', try: 'x^5 + x + 1 = 0' },
  { id: 'collatz', group: 'Functional and difference', name: 'Collatz problem', form: 'n → n/2 or 3n + 1', meaning: 'A rule a child can follow, yet nobody can prove every start reaches 1. Change 3 to 5 and some orbits seem to escape.', tool: 'collatz-dynamics', alt: 'number-patterns', try: 'a(n+1) = 3 a(n) + 1' },
  { id: 'pade', group: 'Transcendental and whole-number', name: 'Padé approximants', form: 'f(x) ≈ P_L(x) / Q_M(x)', meaning: 'A fraction of two polynomials matched to a Taylor series. It can reach past the radius of convergence and shows the poles a series hides.', tool: 'pade-approximants', alt: 'series-lab', try: 'y = (1 + x/2)/(1 - x/2)' },
  { id: 'graph-lap', group: 'Complex, matrix and iterated', name: 'Graph Laplacians', form: 'L = D − A, Lv = λv', meaning: 'The eigenvalues of a network: how many pieces it has, where it is easiest to cut, how fast heat spreads. Some different graphs share every eigenvalue.', tool: 'graph-spectra', alt: 'eigen-visualiser', try: '[[2, -1], [-1, 2]]' },
  { id: 'constrained', group: 'Curves, surfaces and fields', name: 'Constrained optimum', form: '∇f = λ ∇g, g(x, y) = c', meaning: 'The best point on a curve is where a level line of f just touches it. λ says how much the best value moves if the constraint is loosened.', tool: 'lagrange-multipliers', alt: 'surface-plotter', try: 'x^2 + y^2 = 1' },
  { id: 'stokes', group: 'Curves, surfaces and fields', name: 'Stokes and Green theorems', form: '∮ F · dr = ∬ curl F dA', meaning: 'Spin added up inside a loop equals the flow around its edge. The vortex field breaks it: zero curl, yet 2π around the hole.', tool: 'differential-forms', alt: 'vector-field-plotter', try: 'F = (-y, x)' },
  { id: 'hopf', group: 'Curves, surfaces and fields', name: 'Hopf fibration', form: 'S³ → S², fibres are circles', meaning: 'The 3-sphere is made of circles, one for each point of an ordinary sphere, and every two of them are linked like chain rings.', tool: 'hopf-fibration', alt: 'four-d-viewer', try: 'x^2 + y^2 + z^2 + w^2 = 1' },
  { id: 'ricci', group: 'Partial differential (PDE)', name: 'Curvature flows', form: '∂g/∂t = −2 Ric', meaning: 'Shapes smooth themselves out by their own curvature: a wiggly loop becomes round, then a point. In 3D a neck can pinch off, the key to the Poincaré conjecture.', tool: 'ricci-flow', alt: 'curved-space-plotter', try: 'u_t = u_xx' },
  { id: 'eikonal', group: 'Partial differential (PDE)', name: 'Eikonal equation', form: '|∇S| = n(x, y)', meaning: 'Light takes the quickest path. Where the glass index changes, rays bend: mirages, lenses, optical fibres. Where rays cross, a caustic flares.', tool: 'eikonal-optics', alt: 'field-line-plotter', try: 'u_x^2 + u_y^2 = 1' },
  { id: 'roulette', group: 'Curves, surfaces and fields', name: 'Rolling curves', form: 'x = (R − r)cos t + d cos((R − r)t/r)', meaning: 'A pen on a circle rolling inside another draws a spirograph. Whole-number gear ratios close up; irrational ones never do.', tool: 'roulette-curves', alt: 'function-grapher', try: 'x = 3cos(t) + cos(3t); y = 3sin(t) - sin(3t)' },
  { id: 'orthopoly', group: 'Ordinary differential (ODE)', name: 'Orthogonal polynomials', form: '(1 − x²)y″ − 2xy′ + n(n + 1)y = 0', meaning: 'Families of polynomials at right angles to each other, like axes in function space. Their zeros give the best places to sample a function.', tool: 'orthogonal-polynomials', alt: 'special-functions', try: "(1 - x^2) y'' - 2x y' + 6y = 0" },
  { id: 'randpoly', group: 'Algebraic', name: 'Random polynomials', form: 'Σ ±xᵏ = 0', meaning: 'Pick the coefficients at random and plot all the roots: they crowd onto the unit circle and form fractal lace. A tiny nudge can move roots a long way.', tool: 'random-polynomials', alt: 'galois-solvability', try: 'x^6 - x^5 + x^4 + x^3 - x^2 - x + 1 = 0' },
  { id: 'transport', group: 'Integral, delay, random and fractional', name: 'Optimal transport', form: 'W₂² = min Σ πᵢⱼ |xᵢ − yⱼ|²', meaning: 'The cheapest way to move one pile of sand into another shape. The cost is a distance between distributions used across statistics and AI.', tool: 'optimal-transport', alt: 'distribution-explorer', try: 'y = (x - 1)^2' },
  { id: 'partitions', group: 'Transcendental and whole-number', name: 'Integer partitions', form: 'Σ p(n) qⁿ = Π 1/(1 − qᵏ)', meaning: 'The ways to write a number as a sum. p(n) grows like e^(π√(2n/3)), and Ramanujan found it hides divisibility by 5, 7 and 11.', tool: 'integer-partitions', alt: 'number-theory-toolkit', try: 'a(n) = a(n-1) + a(n-2)' },
  { id: 'voronoi', group: 'Curves, surfaces and fields', name: 'Voronoi and Delaunay', form: 'cell(p) = {x : |x − p| ≤ |x − q| for all q}', meaning: 'Each point owns the region closer to it than to any other. Joining neighbours gives the triangulation with no point inside any circumcircle.', tool: 'voronoi-delaunay', alt: 'surface-plotter', try: 'abs(x) + abs(y) = 1' },
  { id: 'vortices', group: 'Ordinary differential (ODE)', name: 'Point vortices', form: 'dz̄ₖ/dt = (1/2πi) Σ Γⱼ/(zₖ − zⱼ)', meaning: 'Little whirlpools push each other around: pairs travel, rings rotate, streets form behind obstacles, and three can collapse to a point.', tool: 'point-vortices', alt: 'vector-field-plotter', try: "x' = -y; y' = x" },
  { id: 'elastica', group: 'Ordinary differential (ODE)', name: 'Elastica', form: 'θ″ + λ sin θ = 0', meaning: 'A bent elastic rod follows the pendulum equation along its length. Past a critical load a straight column snaps into curved shapes.', tool: 'elastica', alt: 'ode-solver', try: "y'' + sin(y) = 0" },
  { id: 'optimisers', group: 'Broken and ill-posed', name: 'Optimisers and step sizes', form: 'xₖ₊₁ = xₖ − η ∇f(xₖ)', meaning: 'Walking downhill on a landscape. A too-big step overshoots and blows up; narrow valleys make plain descent zig-zag; momentum and Adam help.', tool: 'optimiser-paths', alt: 'surface-plotter', broken: true, try: 'z = (1 - x)^2 + 100(y - x^2)^2' },
  { id: 'replicator', group: 'Ordinary differential (ODE)', name: 'Replicator dynamics', form: 'ẋᵢ = xᵢ((Ax)ᵢ − xᵀAx)', meaning: 'Strategies that pay better than average spread. Rock-paper-scissors cycles forever; hawk-dove settles to a mix.', tool: 'replicator-dynamics', alt: 'ode-solver', try: "x' = x(1 - x)(2x - 1)" },
  { id: 'linkage', group: 'Algebraic', name: 'Linkage curves', form: '|B − A| = l₁, |C − B| = l₂, |C − D| = l₃', meaning: 'Rigid bars and pins trace algebraic curves. Clever proportions draw an almost straight line, Peaucellier’s draws an exact one.', tool: 'mechanism-linkages', alt: 'spline-curves', try: 'x^2 + y^2 = 4' },
  { id: 'sandpile', group: 'Functional and difference', name: 'Sandpiles', form: 'zᵢ ≥ 4 → zᵢ −= 4, each neighbour += 1', meaning: 'Add grains one at a time and a pile organises itself to the edge of collapse: avalanches of every size, with a power-law spread.', tool: 'sandpile-model', alt: 'cellular-automata', try: 'a(n+1) = a(n) + 1' },
  { id: 'dla', group: 'Partial differential (PDE)', name: 'Laplacian growth', form: '∇²φ = 0, growth ∝ |∇φ|^η', meaning: 'Random walkers that stick grow branching clusters like lightning and frost, with a fractal dimension near 1.71.', tool: 'dla-growth', alt: 'pde-explorer', try: 'u_xx + u_yy = 0' },
  { id: 'mandel', group: 'Complex, matrix and iterated', name: 'Mandelbrot set', form: 'z → z² + c', meaning: 'The c for which the orbit of 0 stays bounded. Each bulb has a period, bulbs follow the Farey rule, and rays from outside land on special points.', tool: 'mandelbrot-anatomy', alt: 'fractal-explorer', try: 'w = z^2 - 0.75' },
  { id: 'phyllo', group: 'Transcendental and whole-number', name: 'Phyllotaxis', form: 'r = c√n, θ = n · 137.508°', meaning: 'Seeds placed at the golden angle pack evenly, and the spirals you see come in Fibonacci numbers. Any fraction of a turn makes straight spokes.', tool: 'phyllotaxis', alt: 'continued-fractions', try: 'x = sqrt(t) cos(2.39996 t); y = sqrt(t) sin(2.39996 t)' },
  { id: 'magpend', group: 'Ordinary differential (ODE)', name: 'Magnetic pendulum', form: "r'' = −k r − b r' + Σ forces from magnets", meaning: 'Which magnet does the bob settle on? The basins of attraction have fractal borders, so a tiny nudge can change the answer.', tool: 'magnetic-pendulum', alt: 'ode-solver', try: "x'' = -x - 0.2 x'" },
  { id: 'algcurve', group: 'Algebraic', name: 'Algebraic curves', form: 'F(x, y) = 0, F a polynomial', meaning: 'Curves can cross themselves (nodes), come to a point (cusps) or hide isolated points. Two curves of degrees m and n meet m·n times, counting unseen ones.', tool: 'algebraic-curves', alt: 'function-grapher', try: 'x^3 + y^3 = 3 x y' },
  { id: 'intrinsic', group: 'Curves, surfaces and fields', name: 'Curves from curvature', form: "θ′(s) = κ(s)", meaning: 'Say how sharply to turn at each step and the curve draws itself: κ = s gives the Euler spiral used for road and rail bends.', tool: 'intrinsic-curves', alt: 'spline-curves', try: "y'' = x" },
  { id: 'lyapunov', group: 'Complex, matrix and iterated', name: 'Lyapunov fractals', form: 'λ = lim (1/N) Σ ln |r(1 − 2xₙ)|', meaning: 'Switch the logistic map between two growth rates in a pattern like AABAB and colour by whether nearby orbits pull together or fly apart.', tool: 'lyapunov-fractal', alt: 'chaos-explorer', try: 'a(n+1) = 3.7 a(n) (1 - a(n))' },
  { id: 'benford', group: 'Transcendental and whole-number', name: "Benford's law", form: 'P(d) = log₁₀(1 + 1/d)', meaning: 'In many real lists about 30% of numbers start with 1 and under 5% with 9, because the logarithms spread evenly. Fixed-range data breaks it.', tool: 'benford-law', alt: 'distribution-explorer', try: 'y = log(1 + 1/x)' },
  { id: 'packing', group: 'Curves, surfaces and fields', name: 'Lattice packings', form: 'density = volume of ball / volume of cell', meaning: 'The densest way to stack oranges fills π/√18 ≈ 74% of space. In 8 and 24 dimensions special lattices are perfect.', tool: 'lattice-packings', alt: 'surface-plotter', try: 'x^2 + y^2 = 1' },
  { id: 'wallpaper', group: 'Algebraic', name: 'Wallpaper groups', form: '17 plane symmetry groups', meaning: 'Every repeating flat pattern has one of exactly 17 symmetry types. Five-fold turns can never repeat, which is why quasicrystals surprised everyone.', tool: 'wallpaper-symmetry', alt: 'aperiodic-tilings', try: 'w = z * exp(2 pi i / 3)' },
  { id: 'inversion', group: 'Complex, matrix and iterated', name: 'Circle inversion', form: 'z → r² / z̄', meaning: 'Turning a circle inside out swaps lines and circles. It packs Apollonian gaskets and closes Steiner chains.', tool: 'circle-inversion', alt: 'conformal-maps', try: 'w = 1/z' },
  { id: 'branching', group: 'Functional and difference', name: 'Branching processes', form: 's = G(s)', meaning: 'Each individual has a random number of children. The family dies out with the smallest solution of s = G(s); with fewer than one child on average it always does.', tool: 'branching-processes', alt: 'distribution-explorer', try: 'x = exp(1.5 (x - 1))' },
  { id: 'qforms', group: 'Transcendental and whole-number', name: 'Quadratic forms', form: 'ax² + bxy + cy²', meaning: 'Which numbers can x² + y² make? Gauss sorted such forms by their discriminant and counted the classes, linking them to the modular group.', tool: 'quadratic-forms', alt: 'number-theory-toolkit', try: 'x^2 + x y + 2 y^2 = 7' },
  { id: 'gaussint', group: 'Transcendental and whole-number', name: 'Gaussian integers', form: 'a + bi, N = a² + b²', meaning: 'Whole numbers on a grid in the complex plane. Primes of the form 4k + 1 split into two, which is why they are sums of two squares.', tool: 'gaussian-integers', alt: 'number-theory-toolkit', try: 'x^2 + y^2 = 13' },
  { id: 'sphtri', group: 'Curves, surfaces and fields', name: 'Spherical triangles', form: 'cos c = cos a cos b + sin a sin b cos C', meaning: 'Triangles on a globe have angles that add up to more than 180°; the extra is the area. It is how ships and planes plan routes.', tool: 'spherical-trigonometry', alt: 'curved-space-plotter', try: 'x^2 + y^2 + z^2 = 1' },
  { id: 'rot3d', group: 'Complex, matrix and iterated', name: '3D rotations', form: 'q = cos(θ/2) + sin(θ/2)(xi + yj + zk)', meaning: 'Three angles can describe any rotation but jam at gimbal lock; quaternions do not, and they show why a full turn of a belt needs two turns to undo.', tool: 'rotations-3d', alt: 'matrix-transform', try: '[[0, -1, 0], [1, 0, 0], [0, 0, 1]]' },
  { id: 'colouring', group: 'Algebraic', name: 'Graph colouring', form: 'P(G, k) = P(G − e, k) − P(G / e, k)', meaning: 'Colour each dot so neighbours differ. Four colours are enough for any map; the chromatic polynomial counts the ways.', tool: 'graph-colouring', alt: 'graph-spectra', try: 'y = x (x - 1)^2 (x - 2)' },
  { id: 'burnside', group: 'Algebraic', name: 'Counting with symmetry', form: '|X/G| = (1/|G|) Σ |Fix(g)|', meaning: 'How many different necklaces of 6 beads in 2 colours? Average how many colourings each turn or flip leaves alone.', tool: 'burnside-counting', alt: 'number-theory-toolkit', try: 'y = (x^6 + x^3 + 2 x^2 + 2 x)/6' },
  { id: 'catalan', group: 'Functional and difference', name: 'Catalan numbers', form: 'Cₙ₊₁ = Σ Cᵢ Cₙ₋ᵢ', meaning: 'One sequence counts balanced brackets, binary trees, triangulations and mountain ranges, and pictures show why they match one to one.', tool: 'catalan-objects', alt: 'recurrence-explorer', try: 'a(n+1) = 2 (2n + 1) a(n) / (n + 2)' },
  { id: 'primerace', group: 'Transcendental and whole-number', name: 'Prime races', form: 'π(x; 4, 3) − π(x; 4, 1)', meaning: 'Primes ending in 3 mod 4 lead those ending in 1 almost all the time, but not always. The first lead change is at 26,861.', tool: 'prime-races', alt: 'zeta-explorer', try: 'y = x / log(x)' },
  { id: 'pi', group: 'Integral, delay, random and fractional', name: 'Estimating π', form: 'P(needle crosses) = 2ℓ / (πd)', meaning: 'Dropped needles and random darts find π slowly, with error shrinking like 1/√N; clever series gain digits every term.', tool: 'pi-estimators', alt: 'series-lab', try: 'y = 4 atan(x)' },
  { id: 'rigidbody', group: 'Ordinary differential (ODE)', name: 'Spinning bodies', form: "I₁ω₁' = (I₂ − I₃) ω₂ ω₃", meaning: 'A book or racket spins steadily about its longest and shortest axes but flips over about the middle one.', tool: 'rigid-body-rotation', alt: 'ode-solver', try: "x' = y z; y' = -2 x z; z' = x y" },
  { id: 'rotframe', group: 'Ordinary differential (ODE)', name: 'Rotating frames', form: 'a′ = a − 2Ω × v − Ω × (Ω × r)', meaning: 'Seen from a turning world, straight paths curve: the Coriolis force turns storms and makes a Foucault pendulum swing round.', tool: 'rotating-frames', alt: 'vector-field-plotter', try: "x'' = 2 y'; y'' = -2 x'" },
  { id: 'clt', group: 'Integral, delay, random and fractional', name: 'Central limit theorem', form: '√n (X̄ − μ) / σ → N(0, 1)', meaning: 'Average enough independent draws from almost any shape and the averages pile up in a bell, narrowing like 1/√n. Heavy tails such as Cauchy never settle.', tool: 'central-limit', alt: 'distribution-explorer', try: 'y = exp(-x^2/2) / sqrt(2 pi)' },
  { id: 'paradox', group: 'Integral, delay, random and fractional', name: 'Probability paradoxes', form: 'P(match among n) = 1 − 365! / (365ⁿ (365 − n)!)', meaning: 'Monty Hall, the birthday problem and Simpson\'s paradox: simulations settle on the exact answers that intuition gets wrong.', tool: 'probability-paradoxes', alt: 'distribution-explorer', try: 'y = 1 - exp(-x^2 / 730)' },
  { id: 'powerlaw', group: 'Integral, delay, random and fractional', name: 'Power laws', form: 'P(X > x) ∝ x^(1 − α)', meaning: 'City sizes and word counts fall on straight lines on log-log axes. Fitting α by maximum likelihood beats drawing a line, and a log-normal can look the same.', tool: 'power-laws', alt: 'benford-law', try: 'y = x^(-2.5)' },
  { id: 'stopping', group: 'Integral, delay, random and fractional', name: 'Optimal stopping', form: 'P(best) = (r/n) Σ 1/(k − 1), r ≈ n/e', meaning: 'See the first 37% of candidates, then take the next one better than all of them: you pick the very best about 37% of the time.', tool: 'optimal-stopping', alt: 'distribution-explorer', try: 'y = -x log(x)' },
  { id: 'matching', group: 'Algebraic', name: 'Stable matching', form: 'no pair (a, b) both prefer each other', meaning: 'Gale and Shapley\'s proposals always end in a matching nobody wants to break. Who proposes gets the better deal; one-sided roommates can have none.', tool: 'stable-matching', alt: 'graph-colouring', try: 'x + y = 1' },
  { id: 'fairdiv', group: 'Integral, delay, random and fractional', name: 'Fair division', form: 'vᵢ(Aᵢ) ≥ vᵢ(Aⱼ) for all i, j', meaning: 'Cut a cake or split rent so nobody envies anyone else\'s share. Divide and choose works for two; one indivisible item for two people cannot be made envy-free.', tool: 'fair-division', alt: 'optimal-transport', try: 'x + y = 1' },
  { id: 'randgraph', group: 'Transcendental and whole-number', name: 'Random graphs', form: 'S = 1 − e^(−cS)', meaning: 'Join dots at random. Once each dot has on average more than one link, a giant connected piece suddenly appears.', tool: 'random-graphs', alt: 'graph-spectra', try: 'x = 1 - exp(-2 x)' },
  { id: 'nim', group: 'Transcendental and whole-number', name: 'Nim and game sums', form: 'h₁ ⊕ h₂ ⊕ … ⊕ hₖ = 0', meaning: 'In Nim the player to move loses exactly when the heaps XOR to zero. Sprague and Grundy turned every fair game into a Nim heap.', tool: 'nim-games', alt: 'number-theory-toolkit', try: 'a(n+1) = a(n) + 3' },
  { id: 'ramsey', group: 'Algebraic', name: 'Ramsey numbers', form: 'R(3, 3) = 6', meaning: 'Colour every link among six people red or blue and a one-colour triangle is unavoidable. Five people can dodge it, and R(5, 5) is still unknown.', tool: 'ramsey-theory', alt: 'graph-colouring', try: 'y = 2^(x (x - 1) / 2)' },
  { id: 'lsystem', group: 'Curves, surfaces and fields', name: 'L-systems', form: 'F → F+F−−F+F', meaning: 'Rewrite every letter by a rule and draw the string with a turtle: snowflakes, dragon curves, space-filling curves and plants.', tool: 'l-systems', alt: 'fractal-explorer', try: 'y = log(4) / log(3)' },
  { id: 'circlemap', group: 'Functional and difference', name: 'Circle maps', form: 'θₙ₊₁ = θₙ + Ω − (K/2π) sin 2πθₙ', meaning: 'A kicked rotation locks onto whole-number ratios in tongue-shaped regions; at K = 1 the rotation number climbs a devil\'s staircase.', tool: 'circle-maps', alt: 'chaos-explorer', try: 'x(n+1) = x(n) + 0.3 - 0.15 sin(2 pi x(n))' },
  { id: 'euler', group: 'Complex, matrix and iterated', name: "Euler's formula", form: 'e^(iθ) = cos θ + i sin θ', meaning: 'Raising e to an imaginary power turns a point round the unit circle; at θ = π it gives e^(iπ) + 1 = 0.', tool: 'eulers-formula', alt: 'complex-plotter', try: 'f(z) = exp(i z)' },
  { id: 'shamir', group: 'Algebraic', name: 'Secret sharing', form: 'secret = f(0), f of degree k − 1', meaning: 'Hand out points on a hidden curve: any k of them rebuild it by interpolation, while k − 1 points say nothing about the secret.', tool: 'secret-sharing', alt: 'orthogonal-polynomials', try: 'y = 1234 + 166 x + 94 x^2' },
  { id: 'tsp', group: 'Integral, delay, random and fractional', name: 'Travelling salesman', form: 'L ≈ 0.7124 √(nA)', meaning: 'The shortest round trip through n random cities grows like the square root of n. Finding it exactly needs time that explodes; quick tricks get within a few per cent.', tool: 'travelling-salesman', alt: 'graph-spectra', try: 'y = 0.7124 sqrt(x)' },
  { id: 'langton', group: 'Functional and difference', name: "Langton's ant", form: 'white: turn right, black: turn left, flip, step', meaning: 'Two rules make 10,000 steps of chaos and then a straight highway that repeats every 104 steps. Nobody has proved it always happens.', tool: 'langtons-ant', alt: 'cellular-automata', try: 'x(n+1) = x(n) + 2' },
  { id: 'tricentre', group: 'Curves, surfaces and fields', name: 'Triangle centres', form: 'OI² = R(R − 2r)', meaning: 'Every triangle hides dozens of special points. The centroid, circumcentre and orthocentre always sit on one line, the Euler line.', tool: 'triangle-centres', alt: 'circle-inversion', try: 'x^2 + y^2 = 4' },
  { id: 'projective', group: 'Curves, surfaces and fields', name: 'Projective geometry', form: '(A, B; C, D) = (AC · BD) / (BC · AD)', meaning: 'Parallel rails meet at the horizon. Perspective keeps the cross ratio, and Pascal, Desargues and Pappus find hidden straight lines.', tool: 'projective-geometry', alt: 'conformal-maps', try: 'x^2 / 4 + y^2 = 1' },
  { id: 'geodesic', group: 'Curves, surfaces and fields', name: 'Geodesic domes', form: 'V − E + F = 2, 12 five-way hubs', meaning: 'Split an icosahedron into small triangles and push them onto a sphere. Every dome keeps exactly 12 hubs where five struts meet.', tool: 'geodesic-domes', alt: 'lattice-packings', try: 'x^2 + y^2 + z^2 = 1' },
  { id: 'origami', group: 'Algebraic', name: 'Origami maths', form: 'x³ = 2 by one fold', meaning: 'Folding paper solves cubic equations, so it can trisect any angle and double the cube, which ruler and compass cannot.', tool: 'origami-maths', alt: 'galois-solvability', try: 'x^3 - 2 = 0' },
  { id: 'prisoners', group: 'Integral, delay, random and fractional', name: '100 prisoners', form: 'P = 1 − (H₁₀₀ − H₅₀) ≈ 0.312', meaning: 'Following the loops of a random shuffle frees all 100 prisoners about 31% of the time, against almost zero by guessing.', tool: 'hundred-prisoners', alt: 'catalan-objects', try: 'y = 1 - log(2)' },
  { id: 'egyptian', group: 'Transcendental and whole-number', name: 'Egyptian fractions', form: '4/n = 1/x + 1/y + 1/z', meaning: 'Any fraction is a sum of different unit fractions. The greedy way always ends but can give denominators hundreds of digits long.', tool: 'egyptian-fractions', alt: 'continued-fractions', try: 'a(n+1) = a(n)^2 - a(n) + 1' },
  { id: 'genetic', group: 'Integral, delay, random and fractional', name: 'Genetic algorithms', form: 'select, cross over, mutate, repeat', meaning: 'A population of guesses breeds better ones. It finds good answers on rough landscapes but can settle on a wrong peak.', tool: 'genetic-algorithms', alt: 'optimiser-paths', try: 'z = sin(x) cos(y) + 0.1 x' },
  { id: 'montecarlo', group: 'Integral, delay, random and fractional', name: 'Monte Carlo integration', form: '∫ f ≈ (V/N) Σ f(xᵢ), error ∝ 1/√N', meaning: 'Average a function at random points to find its integral. The error falls like 1/√N in any dimension, which beats grids in high dimensions.', tool: 'monte-carlo-integration', alt: 'numerical-integrators', try: 'y = sqrt(1 - x^2)' },
  { id: 'imgfourier', group: 'Partial differential (PDE)', name: 'Image Fourier', form: 'F(u, v) = Σ f(x, y) e^(−2πi(ux + vy)/N)', meaning: 'Any picture is a sum of striped waves. Cutting high frequencies blurs it, notches remove stripes, and the phase carries the shapes.', tool: 'image-fourier', alt: 'fourier-visualiser', try: 'z = cos(x) + cos(y)' },
  { id: 'bellman', group: 'Functional and difference', name: 'Reinforcement learning', form: 'V(s) = max_a Σ P(s′|s,a) [R + γ V(s′)]', meaning: 'An agent learns which moves pay off by trying them. Value iteration solves the Bellman equation; Q-learning learns it from experience.', tool: 'reinforcement-learning', alt: 'recurrence-explorer', try: 'x = 0.9 x + 1' },
  { id: 'bayes', group: 'Integral, delay, random and fractional', name: 'Bayesian updating', form: 'posterior ∝ prior × likelihood', meaning: 'Each new data point reshapes what you believe. With Beta priors for a coin, the posterior is another Beta that narrows as data pile up.', tool: 'bayesian-updating', alt: 'distribution-explorer', try: 'y = x^7 (1 - x)^3' },
  { id: 'boundary', group: 'Curves, surfaces and fields', name: 'Decision boundaries', form: 'w · x + b = 0', meaning: 'A classifier splits the plane into regions. A straight line cannot separate XOR; kernels and trees can, and can also memorise noise.', tool: 'decision-boundaries', alt: 'optimiser-paths', try: 'x^2 + y^2 = 1' },
  { id: 'aztec', group: 'Transcendental and whole-number', name: 'Aztec diamond', form: '2^(n(n+1)/2) tilings', meaning: 'Random domino tilings of a diamond freeze in the corners and melt inside a perfect circle, the arctic circle.', tool: 'aztec-diamond', alt: 'catalan-objects', try: 'y = 2^(x (x + 1) / 2)' },
  { id: 'saw', group: 'Integral, delay, random and fractional', name: 'Self-avoiding walks', form: 'R ∝ n^(3/4) in 2D', meaning: 'A walk that never revisits a site spreads out faster than a random walk. Polymers in a solvent behave like this.', tool: 'self-avoiding-walks', alt: 'sde-simulator', try: 'y = x^0.75' },
  { id: 'urn', group: 'Integral, delay, random and fractional', name: 'Pólya urn', form: 'fraction → Beta(a, b)', meaning: 'Draw a ball, put it back with another of its colour. Each run settles, but on a different random fraction: rich get richer.', tool: 'polya-urn', alt: 'distribution-explorer', try: 'y = x (1 - x)' },
  { id: 'coupon', group: 'Transcendental and whole-number', name: 'Coupon collector', form: 'E[T] = n Hₙ ≈ n ln n', meaning: 'Collecting all n stickers takes about n ln n packs; the last few take most of the time.', tool: 'coupon-collector', alt: 'distribution-explorer', try: 'y = x log(x)' },
  { id: 'dither', group: 'Complex, matrix and iterated', name: 'Dithering', form: 'error spread 7/16, 3/16, 5/16, 1/16', meaning: 'With only black and white, spread each pixel\'s rounding error to its neighbours and the eye sees greys.', tool: 'dithering', alt: 'image-fourier', try: 'z = floor(x + y)' },
  { id: 'bloom', group: 'Transcendental and whole-number', name: 'Bloom filters', form: 'p ≈ (1 − e^(−kn/m))^k', meaning: 'A bit array answers "seen it?" with no false negatives and a tunable chance of false positives, in a tiny space.', tool: 'bloom-filters', alt: 'functional-equations', try: 'y = (1 - exp(-x))^3' },
  { id: 'hull', group: 'Curves, surfaces and fields', name: 'Convex hull', form: 'E[h] ≈ (8/3) ln n in a square', meaning: 'Stretch a rubber band around points. Random points in a square leave only a handful on the hull, growing like ln n.', tool: 'convex-hull', alt: 'voronoi-delaunay', try: 'y = (8/3) log(x)' },
  { id: 'lz', group: 'Functional and difference', name: 'LZ compression', form: 'repeat = (distance, length)', meaning: 'Replace repeated text with pointers back. Repetitive text shrinks hugely; random data cannot shrink at all.', tool: 'lz-compression', alt: 'recurrence-explorer', try: 'a(n+1) = a(n) + a(n-1)' },
  { id: 'kdtree', group: 'Curves, surfaces and fields', name: 'Spatial trees', form: 'search ∝ log n', meaning: 'Quadtrees and k-d trees skip whole boxes when finding the nearest point; in high dimensions the trick stops working.', tool: 'spatial-trees', alt: 'voronoi-delaunay', try: 'y = log(x) / log(2)' },
  { id: 'sortnet', group: 'Transcendental and whole-number', name: 'Sorting networks', form: 'depth ∝ log² n (Batcher)', meaning: 'Fixed compare-and-swap rungs sort any list; if a network sorts every list of 0s and 1s, it sorts everything.', tool: 'sorting-networks', alt: 'genetic-algorithms', try: 'y = log(x)^2' },
  { id: 'hash', group: 'Transcendental and whole-number', name: 'Hash tables', form: 'probes ≈ ½(1 + 1/(1 − α)²)', meaning: 'Keys scatter into slots; as the table fills, linear probing slows sharply because runs of full slots clump together.', tool: 'hash-tables', alt: 'bloom-filters', try: 'y = 0.5 (1 + 1 / (1 - x)^2)' },
  { id: 'prng', group: 'Complex, matrix and iterated', name: 'Pseudorandom numbers', form: 'xₙ₊₁ = (a xₙ + c) mod m', meaning: 'A simple rule fakes randomness. Bad choices show: RANDU\'s triples fall on just 15 planes.', tool: 'pseudorandom-numbers', alt: 'monte-carlo-integration', try: 'a(n+1) = mod(5 a(n) + 3, 16)' },
  { id: 'sfc', group: 'Curves, surfaces and fields', name: 'Space-filling curves', form: 'dimension 2, length → ∞', meaning: 'A single unbroken curve can pass through every point of a square; Hilbert\'s keeps nearby positions close.', tool: 'space-filling-curves', alt: 'l-systems', try: 'y = 2^x' },
  { id: 'sdf', group: 'Curves, surfaces and fields', name: 'Signed distance fields', form: '|∇d| = 1, d = 0 on the shape', meaning: 'Each point stores its distance to a shape, negative inside; union is min, and ray marching steps safely by d.', tool: 'signed-distance-fields', alt: 'inequality-plotter', try: 'z = sqrt(x^2 + y^2) - 1' },
  { id: 'raster', group: 'Inequalities', name: 'Raster graphics', form: 'edge function E(x, y) ≥ 0', meaning: 'Screens light pixels: Bresenham steps a line with whole numbers only, and a triangle covers pixels where three edge tests agree.', tool: 'raster-graphics', alt: 'dithering', try: 'y > x; y < 2 - x; y > 0' },
  { id: 'shuffle', group: 'Integral, delay, random and fractional', name: 'Card shuffling', form: 'about (3/2) log₂ n riffles', meaning: 'A 52-card deck needs about seven riffle shuffles to be close to random; overhand shuffles need thousands.', tool: 'card-shuffling', alt: 'coupon-collector', try: 'y = 1.5 log(x) / log(2)' },
  { id: 'ipd', group: 'Functional and difference', name: 'Iterated dilemma', form: 'w ≥ (T − R)/(T − P)', meaning: 'Played once, defecting wins; played again and again, cooperation like tit for tat can hold if the future matters enough.', tool: 'iterated-dilemma', alt: 'replicator-dynamics', try: 'y = (5 - 3) / (5 - x)' },
  { id: 'swarm', group: 'Complex, matrix and iterated', name: 'Swarm intelligence', form: 'v ← w v + c₁r₁(p − x) + c₂r₂(g − x)', meaning: 'Particles share their best finds, and ants lay pheromone, so simple agents find minima and short paths together.', tool: 'swarm-intelligence', alt: 'optimiser-paths', try: 'z = x^2 + y^2' },
  { id: 'polyomino', group: 'Transcendental and whole-number', name: 'Polyominoes', form: 'count ∝ λⁿ, λ ≈ 4.06', meaning: 'Shapes of n joined squares grow about four times as many with each square; exact cover finds the 2,339 pentomino rectangles.', tool: 'polyominoes', alt: 'catalan-objects', try: 'y = 4.06^x' },
  { id: 'calcfn', group: 'Transcendental and whole-number', name: 'Computing functions', form: 'sin x ≈ minimax polynomial on [−π/4, π/4]', meaning: 'Calculators shrink x into a small range, then use a tuned polynomial or CORDIC shifts; the error curve wiggles evenly.', tool: 'computing-functions', alt: 'pade-approximants', try: 'y = sin(x) - (x - x^3/6)' },
  { id: 'biasvar', group: 'Integral, delay, random and fractional', name: 'Bias and variance', form: 'error = bias² + variance + noise', meaning: 'Simple models miss the shape, complex ones chase the noise; test error is U-shaped in between.', tool: 'bias-variance', alt: 'decision-boundaries', try: 'y = 1/x + x/10' },
  { id: 'bst', group: 'Transcendental and whole-number', name: 'Search trees', form: 'height ≤ 1.44 log₂ n (AVL)', meaning: 'Rotations keep a sorted tree short, so finding a key takes about log n steps instead of n.', tool: 'search-trees', alt: 'spatial-trees', try: 'y = 1.44 log(x) / log(2)' },
  { id: 'cs', group: 'Complex, matrix and iterated', name: 'Compressed sensing', form: 'min ‖x‖₁ subject to A x = y', meaning: 'A sparse signal can be rebuilt exactly from far fewer random measurements than its length by minimising the L1 norm.', tool: 'compressed-sensing', alt: 'image-fourier', try: 'abs(x) + abs(y) < 1' },
  { id: 'tm', group: 'Broken and ill-posed', name: 'Turing machines', form: 'δ(state, symbol) = (state, write, move)', meaning: 'A tape, a head and a rule table compute anything computable; whether a machine halts cannot be decided in general.', tool: 'turing-machines', alt: 'collatz-dynamics', broken: true, try: 'y = 2^x' },
  { id: 'lambda', group: 'Functional and difference', name: 'Lambda calculus', form: '(λx. M) N → M[x := N]', meaning: 'Functions alone, applied by substitution, build numbers, logic and recursion; some terms reduce for ever.', tool: 'lambda-calculus', alt: 'functional-equations', try: 'f(x + 1) = f(x) + 1' },
  { id: 'slide15', group: 'Transcendental and whole-number', name: 'Sliding puzzles', form: 'solvable ⇔ parity matches', meaning: 'Exactly half of all 15-puzzle arrangements can be solved; a permutation-parity count tells which half.', tool: 'sliding-puzzles', alt: 'graph-colouring', try: 'y = 2^x / 2' },
  { id: 'backtrack', group: 'Transcendental and whole-number', name: 'Backtracking', form: 'Q(8) = 92 queen solutions', meaning: 'Try a choice, go deeper, undo on a dead end; pruning early cuts the search tree from astronomical to tiny.', tool: 'backtracking', alt: 'graph-colouring', try: 'y = 2^x' },
  { id: 'jpeg', group: 'Curves, surfaces and fields', name: 'JPEG compression', form: 'F(u, v) = ¼ C C Σ f cos cos', meaning: 'Each 8×8 block becomes 64 cosine patterns; rounding the fine ones away shrinks photos but leaves blocks and ringing.', tool: 'jpeg-compression', alt: 'image-fourier', try: 'z = cos(x) cos(2y)' },
  { id: 'hmm', group: 'Integral, delay, random and fractional', name: 'Hidden Markov models', form: 'Viterbi: δₜ(j) = maxᵢ δₜ₋₁(i) aᵢⱼ bⱼ(oₜ)', meaning: 'Hidden states you never see leave clues; dynamic programming finds the likeliest hidden path.', tool: 'hidden-markov', alt: 'recurrence-explorer', try: 'a(n+1) = 0.7 a(n) + 0.1' },
  { id: 'cluster', group: 'Curves, surfaces and fields', name: 'Clustering', form: 'min Σ ‖x − μ_c‖² (k-means)', meaning: 'Group points by nearness; k-means likes round blobs, while DBSCAN and spectral methods follow other shapes.', tool: 'clustering', alt: 'decision-boundaries', try: 'z = (x - 1)^2 + (y + 1)^2' },
  { id: 'autodiff', group: 'Functional and difference', name: 'Automatic differentiation', form: '(a + bε)(c + dε) = ac + (ad + bc)ε', meaning: 'Carry derivatives through every operation: exact to rounding, unlike finite differences, and one backward pass gives the whole gradient.', tool: 'automatic-differentiation', alt: 'numerical-methods', try: 'y = sin(x^2)' },
  { id: 'fm', group: 'Transcendental and whole-number', name: 'FM synthesis', form: 'sin(ωc t + β sin ωm t) = Σ Jₙ(β) sin((ωc + nωm) t)', meaning: 'Wobbling a tone\'s frequency splits it into sidebands weighted by Bessel functions, giving bells and brass.', tool: 'fm-synthesis', alt: 'special-functions', try: 'y = sin(x + 2 sin(x/2))' },
  { id: 'apportion', group: 'Broken and ill-posed', name: 'Apportionment', form: 'seats = round(population / divisor)', meaning: 'Sharing whole seats fairly is impossible in every sense at once: adding a seat can make a state lose one.', tool: 'apportionment', alt: 'fair-division', broken: true, try: 'y = floor(x / 3 + 0.5)' },
  { id: 'ineq1', group: 'Inequalities', name: 'One variable', form: 'x² − 3x + 2 < 0', meaning: 'The answer is a set of intervals, edged by the points where the expression is zero or undefined.', tool: 'inequality-shader', alt: 'function-grapher', try: 'x^2 - 3x + 2 < 0' },
  { id: 'ineq2', group: 'Inequalities', name: 'Two variables', form: 'y > x², x + y < 2', meaning: 'The answer is a region of the plane. Strict signs leave the boundary out; ≤ and ≥ keep it.', tool: 'inequality-plotter', alt: 'inequality-shader', try: 'y > x^2; x + y < 2' },
  { id: 'b-none', group: 'Broken and ill-posed', name: 'No solution', form: 'x² + 1 = 0 (real x)', meaning: 'The curve never reaches zero. Over the complex numbers there are two roots, ±i, so it depends on which numbers you allow.', tool: 'function-grapher', broken: true, try: 'x^2 + 1 = 0' },
  { id: 'b-many', group: 'Broken and ill-posed', name: 'Infinitely many solutions', form: 'x + y = 1, or 0 = 0', meaning: 'One equation for two unknowns leaves a whole line of answers. An identity such as x = x is true for every x.', tool: 'function-grapher', broken: true, try: 'x + y = 1' },
  { id: 'b-hadamard', group: 'Broken and ill-posed', name: 'Ill-posed (Hadamard)', form: 'u_t = −u_xx (heat run backwards)', meaning: 'A tiny wiggle of size 10⁻⁶ in the start grows by e^(k²t), huge for fast wiggles. Small errors in the data give wildly different answers.', tool: 'pde-explorer', broken: true, try: 'u_t = -u_xx' },
  { id: 'b-chaos', group: 'Broken and ill-posed', name: 'Chaotic sensitivity', form: 'xₙ₊₁ = 3.9 xₙ (1 − xₙ)', meaning: 'Two starts a millionth apart track each other, then part ways completely. The rule is exact; the prediction is not.', tool: 'chaos-explorer', broken: true, try: 'x_(n+1) = 3.9 x_n (1 - x_n)' },
  { id: 'b-blowup', group: 'Broken and ill-posed', name: 'Blow-up in finite time', form: "y' = y², y(0) = 1", meaning: 'The solution 1/(1 − t) runs off to infinity at t = 1. It simply stops existing.', tool: 'ode-solver', alt: 'slope-field', broken: true, try: "y' = y^2" },
  { id: 'b-nonunique', group: 'Broken and ill-posed', name: 'Many solutions from one start', form: "y' = 3 y^(2/3), y(0) = 0", meaning: 'The rule is not smooth at y = 0, so a solution can sit still for any time and then take off. One start, infinitely many futures.', tool: 'ode-solver', alt: 'slope-field', broken: true, try: "y' = 3 y^(2/3)" },
  { id: 'b-singular', group: 'Broken and ill-posed', name: 'Singularities', form: 'y = 1/x, y = tan x', meaning: 'Poles shoot to infinity and jump sign. The function has no value there, and the graph must not be joined across.', tool: 'broken-functions', alt: 'limit-zoom', broken: true, try: 'y = 1/x' },
  { id: 'b-limit', group: 'Broken and ill-posed', name: 'No limit', form: 'y = sin(1/x) near 0', meaning: 'It wiggles faster and faster, covering −1 to 1 in every window around 0. The limit does not exist.', tool: 'limit-zoom', alt: 'broken-functions', broken: true, try: 'y = sin(1/x)' },
];
