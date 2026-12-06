// Long division (school "bus stop" layout) and long multiplication. Digits only, exact (BigInt). No DOM.
export type Parsed = { digits: string; scale: number }; // value = digits / 10^scale
export function parseNum(s: string): Parsed | string {
  const t = s.trim().replace(/,/g, '');
  if (!t) return 'Type a number.';
  if (/^-/.test(t)) return 'Use positive numbers here; work out the sign yourself (same signs give plus, different signs give minus).';
  const m = t.match(/^(\d*)\.?(\d*)$/);
  if (!m || (!m[1] && !m[2])) return `"${s.trim()}" is not a number.`;
  const ip = (m[1] || '0'), fp = m[2] || '';
  if (ip.length + fp.length > 30) return 'Keep it to 30 digits so the working fits on the page.';
  return { digits: (ip + fp).replace(/^0+(?=\d)/, ''), scale: fp.length };
}
export type Step = { col: number; qd: number; product: string; rem: string; bring: string | null };
export type Division = { quotient: string; remainder: string; steps: Step[]; lines: string[]; words: string[]; exact: boolean; cut: boolean; note: string };

/** dividend ÷ divisor with `places` decimal places (0 = whole-number quotient and remainder). */
export function divide(a: Parsed, b: Parsed, places = 0): Division | string {
  if (BigInt(b.digits) === 0n) return 'You cannot divide by zero.';
  // scale both so the divisor is a whole number: move the point in both by b.scale
  let D = a.digits, extra = 0;
  if (b.scale > a.scale) { D = D + '0'.repeat(b.scale - a.scale); } else extra = a.scale - b.scale; // extra = decimal digits already in D
  const d = BigInt(b.digits); D = D.replace(/^0+(?=\d)/, '');
  const dStr = String(d);
  const intLen = D.length - extra; // digits before the point (may be <= 0)
  let pad = ''; if (intLen < 1) { pad = '0'.repeat(1 - intLen); }
  const all = pad + D; const intDigits = intLen < 1 ? 1 : intLen;
  const total = all.length + Math.max(0, places);
  const dig = (i: number) => (i < all.length ? all[i] : '0');
  let rem = 0n; const steps: Step[] = []; let q = ''; let started = false;
  for (let i = 0; i < total; i++) {
    const cur = rem * 10n + BigInt(dig(i));
    const qd = cur / d; const prod = qd * d; const nr = cur - prod;
    if (!started && qd === 0n && i < intDigits - 1) { rem = cur; continue; } // skip leading zeros before the first useful step
    if (!started) started = true;
    steps.push({ col: i, qd: Number(qd), product: String(prod), rem: String(nr), bring: i + 1 < total ? dig(i + 1) : null });
    rem = nr;
    if (i >= all.length - 1 && rem === 0n && i >= intDigits - 1) break;
  }
  // put the point after the integer part
const first = steps[0]?.col ?? 0;
  let quotient = '';
  steps.forEach((s) => { if (s.col === intDigits) quotient += '.'; quotient += s.qd; });
  quotient = quotient.replace(/^\./, '0.');
  const fin = rem; const exact = fin === 0n; const cut = !exact && places > 0;
  // The working divides scaled numbers, so the remainder it ends with counts units of 10^-(decimal digits used + places the point moved).
  const rs = Math.max(0, (steps[steps.length - 1]?.col ?? 0) - intDigits + 1) + b.scale;
  const remText = rs ? (() => { const t = String(fin).padStart(rs + 1, '0'); return (t.slice(0, -rs) + '.' + t.slice(-rs)).replace(/\.?0+$/, ''); })() : String(fin);
  const remWhy = rs && !exact ? ` (the ${fin} left at the end of the working is ${remText} in your numbers, because the decimal point was moved)` : '';
  // ---- text layout ----
  const left = dStr + ' ) ';
  const cols = total; const n0 = all.length; const pointAt = intDigits;
  const body = (i: number) => (i < n0 ? all[i] : '0');
  const dividendLine = Array.from({ length: cols }, (_, i) => (i === pointAt ? '.' : '') + body(i)).join('');
  // position of column c's right edge in the line: account for '.' inserted before column pointAt
  const edge = (c: number) => c + 1 + (c >= pointAt ? 1 : 0);
  const lineLen = edge(cols - 1);
  const putRight = (text: string, rightEdge: number) => ' '.repeat(Math.max(0, rightEdge - text.length)) + text;
  const lines: string[] = [];
  const pad0 = ' '.repeat(left.length);
  // rebuild quotient row cleanly, with a point if there is one
  const qr: string[] = Array(lineLen).fill(' ');
  steps.forEach((s) => { qr[edge(s.col) - 1] = String(s.qd); });
  if (steps.some((s) => s.col >= pointAt) && pointAt >= (steps[0]?.col ?? 0)) qr[edge(pointAt) - 2 + 0] = qr[edge(pointAt) - 2] === ' ' ? '.' : qr[edge(pointAt) - 2];
  lines.push(pad0 + qr.join('').trimEnd());
  lines.push(' '.repeat(dStr.length) + ' ┌' + '─'.repeat(lineLen + 1));
  lines.push(dStr + ' │ ' + dividendLine);
  steps.forEach((s, k) => {
    const re = edge(s.col);
    const pr = (pad0 + putRight(s.product, re)).split(''); const mi = pad0.length + re - s.product.length - 1; pr[mi] = '−';
    lines.push(pr.join(''));
    lines.push(' '.repeat(mi) + '─'.repeat(pad0.length + re - mi));
    const next = s.bring !== null && k < steps.length - 1 ? s.rem + s.bring : s.rem;
    lines.push(pad0 + putRight(next, k < steps.length - 1 && s.bring !== null ? edge(s.col + 1) : re));
  });
  // words
  const words: string[] = [];
  steps.forEach((s, k) => {
    const cur = k === 0 ? BigInt(all.slice(0, s.col + 1) || '0') : BigInt(steps[k - 1].rem) * 10n + BigInt(dig(s.col));
    const what = k === 0 ? `Take ${cur}` : `Bring down ${dig(s.col)} to make ${cur}`;
    const pf = s.col === pointAt && k > 0 ? ' (put the decimal point in the answer first)' : '';
    words.push(`${what}${pf}. ${dStr} goes into ${cur} ${s.qd} time${s.qd === 1 ? '' : 's'}: ${s.qd} × ${dStr} = ${s.product}. Subtract: ${cur} − ${s.product} = ${s.rem}.`);
  });
  const note = places === 0 ? (exact ? `It divides exactly: ${quotient}.` : `Quotient ${quotient}, remainder ${remText}${remWhy}.`) : exact ? `It divides exactly: ${quotient}.` : `Cut off after ${places} decimal place${places === 1 ? '' : 's'}; it keeps going (remainder ${remText} not zero).`;
  return { quotient, remainder: remText, steps, lines, words, exact, cut, note };
}

export type Mult = { product: string; lines: string[]; partials: { digit: string; value: string }[]; words: string[] };
export function multiply(a: Parsed, b: Parsed): Mult | string {
  const A = BigInt(a.digits), bd = b.digits;
  const partials: { digit: string; value: string }[] = []; const words: string[] = [];
  for (let i = bd.length - 1, p = 0; i >= 0; i--, p++) {
    const v = A * BigInt(bd[i]); const val = String(v) + '0'.repeat(p);
    partials.push({ digit: bd[i], value: val });
    words.push(`${a.digits} × ${bd[i]}${p ? ' × ' + 10 ** Math.min(p, 9) + (p > 9 ? '…' : '') : ''} = ${val}.`);
  }
  const total = A * BigInt(bd);
  const raw = String(total); const sc = a.scale + b.scale;
  const place = (s: string) => { if (!sc) return s; const t = s.padStart(sc + 1, '0'); return (t.slice(0, -sc) + '.' + t.slice(-sc)).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m)).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); };
  const aT = a.digits, bT = bd;
  const width = Math.max(raw.length, ...partials.map((p) => p.value.length), aT.length + 2, bT.length + 2);
  const R = (s: string) => ' '.repeat(width - s.length) + s;
  const lines = [R(aT), R('×' + bT), '─'.repeat(width)];
  if (bd.length > 1) { partials.forEach((p) => lines.push(R(p.value))); lines.push('─'.repeat(width)); }
  lines.push(R(raw));
  return { product: place(raw), lines, partials, words: sc ? [...words, `${raw} has ${sc} decimal place${sc === 1 ? '' : 's'} to put back (${a.scale} + ${b.scale}), giving ${place(raw)}.`] : words };
}
