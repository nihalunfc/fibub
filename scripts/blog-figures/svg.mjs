// Small inline-SVG charts for blog articles ("Checked with the tools" sections).
// Each chart is one line of SVG so it can sit inside a Markdown file as raw HTML. Colours come from the page's
// own CSS variables, so the figures follow light, dark and red-light modes without any script.
// Usage: see scripts/blog-figures/README.md.
import { niceTicks } from '../../src/lib/sci/plot.ts';

// Series colours: the Blog accent first, then the Tools blue, then plain ink. Text always uses ink/muted.
export const COLOURS = ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r = (v) => Math.round(v * 10) / 10;
const fmt = (v) => { const a = Math.abs(v); if (a === 0) return '0'; if (a >= 1000 || a < 0.01) return v.toPrecision(3).replace(/\.?0+e/, 'e'); return String(+v.toPrecision(4)); };

/**
 * Turn points into the corner points of a step curve (pure geometry, in data units; tested in tests/research2/plot.mjs).
 *  'step'        the value HOLDS FORWARD: each y is kept from its own x until the next x, then jumps (the usual
 *                convention for a survival curve, a rate table or a histogram drawn from left edges). The last point
 *                gets no tail, so the curve ends at the last x.
 *  'step-before' the value holds BACKWARD: the curve jumps at each x to the new y, which is the value that applied
 *                up to it (a tax or price band drawn from its upper edge).
 *  'step-mid'    the jump falls halfway between two x values (a histogram drawn from bin centres).
 * Any other kind returns the points unchanged.
 */
export function stepPoints(pts, kind) {
  if (pts.length < 2 || !['step', 'step-before', 'step-mid'].includes(kind)) return pts.slice();
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [xa, ya] = pts[i - 1], [xb, yb] = pts[i];
    if (kind === 'step') out.push([xb, ya], [xb, yb]);
    else if (kind === 'step-before') out.push([xa, yb], [xb, yb]);
    else { const m = (xa + xb) / 2; out.push([m, ya], [m, yb], [xb, yb]); }
  }
  return out;
}
/** Is a y value inside the plotted range [lo, hi] (either order)? A tiny tolerance keeps points that sit exactly on an edge. */
export const inY = (y, lo, hi) => { const a = Math.min(lo, hi), b = Math.max(lo, hi), e = (b - a) * 1e-9; return Number.isFinite(y) && y >= a - e && y <= b + e; };
/**
 * The two pixel ends of an error bar drawn at pixel y `py`, with the bar's half-length `half` in pixels.
 * The bar is never shorter than MIN_BAR px in total: a zero-width bar (error 0) or a tiny one still draws a visible
 * 1 px tick instead of a zero-length line. Ends are clamped to the plot frame [top, bottom].
 */
export const MIN_BAR = 1;
export function errBarEnds(py, half, top, bottom) {
  const h = Math.max(Math.abs(half), MIN_BAR / 2);
  return [Math.min(Math.max(py - h, top), bottom), Math.min(Math.max(py + h, top), bottom)];
}

/**
 * A line/scatter chart.
 * Series kinds: 'line' (straight segments, the default), 'dots', 'step' (holds forward), 'step-before' (holds backward),
 * 'step-mid' (jumps halfway); see stepPoints. Points outside the x range OR the y range are dropped (never drawn past
 * the frame); a line is broken at a point dropped for its y value rather than joined across it (a missing or off-range x is skipped as before). Error bars (dots) are at least 1 px long.
 * opts: { title, xLabel, yLabel, series: [{ name, x[], y[], kind: 'line'|'dots'|'step'|'step-before'|'step-mid', colour?, dash?, label? }],
 *         xDomain?, yDomain?, yReverse?, hlines?: [{ y, text }], vlines?: [{ x, text }], bands?: [{ x0, x1, text }],
 *         xTicks?, yTicks?, xFmt?, yFmt? (tick label functions; yFmt with log10 values gives a log axis), width?, height?, desc }
 */
export function chart(o) {
  const named = o.series.filter((s) => s.name && !s.noLegend), hasLegend = named.length >= 2;
  const W = o.width ?? 560, H = (o.height ?? 300) + (hasLegend ? 18 : 0), L = 58, R = 14, T = hasLegend ? 50 : 32, B = 46;
  const xs = o.series.flatMap((s) => s.x), ys = o.series.flatMap((s) => s.y).filter(Number.isFinite);
  const [x0, x1] = o.xDomain ?? [Math.min(...xs), Math.max(...xs)];
  let [y0, y1] = o.yDomain ?? [Math.min(...ys), Math.max(...ys)];
  if (!o.yDomain) { const pad = (y1 - y0 || 1) * 0.06; y0 -= pad; y1 += pad; }
  const X = (v) => L + ((v - x0) / (x1 - x0)) * (W - L - R);
  const Y = (v) => (o.yReverse ? T + ((v - y0) / (y1 - y0)) * (H - T - B) : H - B - ((v - y0) / (y1 - y0)) * (H - T - B));
  const out = [];
  out.push(`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.desc ?? o.title)}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`);
  out.push(`<title>${esc(o.title)}</title>`);
  if (o.title) out.push(`<text x="${L}" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">${esc(o.title)}</text>`);
  for (const b of o.bands ?? []) {
    out.push(`<rect x="${r(X(b.x0))}" y="${T}" width="${r(X(b.x1) - X(b.x0))}" height="${H - T - B}" style="fill:var(--accent-soft)"/>`);
    if (b.text) out.push(`<text x="${r((X(b.x0) + X(b.x1)) / 2)}" y="${T + 14}" text-anchor="middle" style="fill:var(--muted)">${esc(b.text)}</text>`);
  }
  // Grid and axes (recessive).
  for (const t of o.yTicks ?? niceTicks(y0, y1, 5)) { if (t < Math.min(y0, y1) || t > Math.max(y0, y1)) continue; out.push(`<line x1="${L}" x2="${W - R}" y1="${r(Y(t))}" y2="${r(Y(t))}" style="stroke:var(--line)"/><text x="${L - 6}" y="${r(Y(t)) + 4}" text-anchor="end" style="fill:var(--muted)">${o.yFmt ? o.yFmt(t) : fmt(t)}</text>`); }
  for (const t of o.xTicks ?? niceTicks(x0, x1, 6)) { if (t < x0 || t > x1) continue; out.push(`<line x1="${r(X(t))}" x2="${r(X(t))}" y1="${H - B}" y2="${H - B + 4}" style="stroke:var(--muted)"/><text x="${r(X(t))}" y="${H - B + 17}" text-anchor="middle" style="fill:var(--muted)">${o.xFmt ? o.xFmt(t) : fmt(t)}</text>`); }
  out.push(`<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" style="stroke:var(--muted)"/>`);
  out.push(`<text x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle" style="fill:var(--ink)">${esc(o.xLabel)}</text>`);
  out.push(`<text transform="translate(14 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">${esc(o.yLabel)}</text>`);
  for (const h of o.hlines ?? []) out.push(`<line x1="${L}" x2="${W - R}" y1="${r(Y(h.y))}" y2="${r(Y(h.y))}" style="stroke:var(--muted);stroke-dasharray:4 4"/>${h.text ? `<text x="${W - R - 4}" y="${r(Y(h.y)) - 5}" text-anchor="end" style="fill:var(--muted)">${esc(h.text)}</text>` : ''}`);
  for (const v of o.vlines ?? []) out.push(`<line x1="${r(X(v.x))}" x2="${r(X(v.x))}" y1="${T}" y2="${H - B}" style="stroke:var(--muted);stroke-dasharray:4 4"/>${v.text ? `<text x="${r(X(v.x)) + (v.left ? -4 : 4)}" y="${T + 12 + (v.dy ?? 0)}" text-anchor="${v.left ? 'end' : 'start'}" style="fill:var(--muted)">${esc(v.text)}</text>` : ''}`);
  o.series.forEach((s, i) => {
    const c = s.colour ?? COLOURS[i % COLOURS.length];
    const kept = (x, y) => Number.isFinite(y) && x >= x0 && x <= x1 && inY(y, y0, y1);
    const pts = s.x.map((x, j) => [x, s.y[j]]).filter(([x, y]) => kept(x, y));
    if (s.kind === 'dots') {
      for (const [x, y] of pts) out.push(`<circle cx="${r(X(x))}" cy="${r(Y(y))}" r="${s.size ?? 2.2}" style="fill:${c};opacity:${s.opacity ?? 1}"/>`);
      for (const [j, x] of s.x.entries()) { const y = s.y[j]; if (!s.errors || !kept(x, y)) continue; const e = s.errors[j]; if (!Number.isFinite(e)) continue; const [ya, yb] = errBarEnds(Y(y), Math.abs(Y(y + e) - Y(y)), Math.min(T, H - B), Math.max(T, H - B)); out.push(`<line x1="${r(X(x))}" x2="${r(X(x))}" y1="${r(ya)}" y2="${r(yb)}" style="stroke:${c}"/>`); }
    } else if (pts.length) {
      // Runs of consecutive kept points; a point dropped by the y clip ends a run, so the line is never drawn across the gap.
      const runs = []; let cur = [];
      s.x.forEach((x, j) => { const y = s.y[j]; if (kept(x, y)) cur.push([x, y]); else if (Number.isFinite(y) && x >= x0 && x <= x1 && cur.length) { runs.push(cur); cur = []; } });
      if (cur.length) runs.push(cur);
      const d = runs.map((run) => stepPoints(run, s.kind ?? 'line').map(([x, y], j) => `${j ? 'L' : 'M'}${r(X(x))} ${r(Y(y))}`).join('')).join('');
      out.push(`<path d="${d}" style="fill:none;stroke:${c};stroke-width:2;stroke-linejoin:round${s.dash ? ';stroke-dasharray:' + s.dash : ''}"/>`);
    }
    if (s.label) { const [lx, ly] = s.label.at ?? pts[pts.length - 1]; out.push(`<text x="${r(X(lx)) + (s.label.dx ?? 6)}" y="${r(Y(ly)) + (s.label.dy ?? 4)}" text-anchor="${s.label.anchor ?? 'start'}" style="fill:var(--ink)">${esc(s.label.text ?? s.name)}</text>`); }
  });
  // Legend for two or more named series.
  if (hasLegend) {
    let lx = L;
    for (const s of named) {
      const w = 26 + s.name.length * 7.2; const c = s.colour ?? COLOURS[o.series.indexOf(s) % COLOURS.length];
      out.push(s.kind === 'dots' ? `<circle cx="${r(lx + 5)}" cy="36" r="4" style="fill:${c}"/>` : `<line x1="${r(lx)}" x2="${r(lx + 12)}" y1="36" y2="36" style="stroke:${c};stroke-width:2${s.dash ? ';stroke-dasharray:' + s.dash : ''}"/>`);
      out.push(`<text x="${r(lx + 16)}" y="40" style="fill:var(--muted)">${esc(s.name)}</text>`);
      lx += w;
    }
  }
  // fibub.com mark: half opacity, in a corner that has no data (next to the x-axis label, else beside the title).
  const markW = MARK_W + 6, xLabelEnd = (L + W - R) / 2 + textW(o.xLabel, 7) / 2, titleEnd = L + textW(o.title, 8);
  if (xLabelEnd < W - R - markW) out.push(mark(W - R, H - 8));
  else if (titleEnd < W - R - markW) out.push(mark(W - R, 18));
  else { out[0] = out[0].replace(`viewBox="0 0 ${W} ${H}"`, `viewBox="0 0 ${W} ${H + 16}"`); out.push(mark(W - R, H + 10)); }
  out.push('</svg>');
  return out.join('');
}

// The fibub.com watermark every blog plot carries (nihal, 2026-11-16): 50 % opacity, in a corner, never over data.
// `mark(x, y)` is right-aligned at (x, y) (the text baseline); use `watermark(W, H)` for the bottom-right corner of a
// hand-made SVG. `npm test` fails on a blog <svg role="img"> without it (add data-no-mark to a pure diagram).
export const MARK = 'fibub.com';
const MARK_W = 58; // width of "fibub.com" at 11px bold, in SVG units
const textW = (s, perChar) => String(s ?? '').length * perChar;
export const mark = (x, y, anchor = 'end') => `<text class="fibub-mark" x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">${MARK}</text>`;
export const watermark = (W, H, inset = 6) => mark(W - inset, H - inset);

/** Wrap a chart in a <figure> with a caption. One line, so Markdown keeps it as a raw HTML block. */
export const figure = (svg, caption) => `<figure class="blog-figure">${svg}<figcaption>${esc(caption)}</figcaption></figure>`;

/** Replace the block between <!-- fig:name --> and <!-- /fig:name --> in a Markdown string. */
export function inject(md, name, html) {
  const re = new RegExp(`<!-- fig:${name} -->[\\s\\S]*?<!-- /fig:${name} -->`);
  if (!re.test(md)) throw new Error(`No <!-- fig:${name} --> marker in the article.`);
  return md.replace(re, `<!-- fig:${name} -->\n${html}\n<!-- /fig:${name} -->`);
}
