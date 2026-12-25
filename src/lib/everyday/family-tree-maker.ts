// Family tree maker: parse a plain-text list of people and families, work out generations, lay the tree out, draw SVG, read and write GEDCOM 5.5.1.
// Plain TypeScript with no DOM; PNG and PDF export reuse the helpers in org-chart-maker.ts.
export type Person = { id: number; name: string; sex: '' | 'M' | 'F'; birth: string; death: string };
export type Fam = { parents: number[]; children: number[] };
export type Tree = { people: Person[]; fams: Fam[]; warnings: string[]; error?: string };
export type Box = { id: number; x: number; y: number; gen: number };
export type Layout = { boxes: Box[]; paths: string[]; width: number; height: number; gens: number; units: number };

export const MAX_PEOPLE = 300;
export const NW = 150, NH = 52, PG = 22, UG = 30, GY = 64, PAD = 20;

const norm = (s: string) => s.trim().replace(/\s+/g, ' ');
const key = (s: string) => norm(s).toLowerCase();

/** Reads one "field" after the name: a sex, a birth-death range, "b. 1950", "d. 2020" or a bare year (birth). Returns false when it is not understood. */
function field(p: Person, f: string): boolean {
  const t = f.trim().toLowerCase();
  if (!t) return true;
  if (/^(m|male|man|boy)$/.test(t)) { p.sex = 'M'; return true; }
  if (/^(f|female|woman|girl)$/.test(t)) { p.sex = 'F'; return true; }
  let m = /^(?:b\.?|born)?\s*(\d{3,4})\s*[-–—]\s*(?:d\.?|died)?\s*(\d{3,4})?$/.exec(t);
  if (m) { p.birth = m[1]; if (m[2]) p.death = m[2]; return true; }
  m = /^(?:b\.?|born)\s*(\d{3,4})$/.exec(t); if (m) { p.birth = m[1]; return true; }
  m = /^(?:d\.?|died)\s*(\d{3,4})$/.exec(t); if (m) { p.death = m[1]; return true; }
  m = /^(\d{3,4})$/.exec(t); if (m) { p.birth = m[1]; return true; }
  return false;
}

/**
 * Text format. One person per line: "Name, 1950-2020, f" (years and m/f are optional, "Name (1950-2020)" works too).
 * A family line: "Parent + Parent = Child, Child" (or one parent: "Parent = Child"; "A + B" alone is a couple with no children).
 * Lines starting with # are comments. People are created the first time their name appears.
 */
export function parseTree(text: string): Tree {
  const warnings: string[] = [];
  const people: Person[] = [], fams: Fam[] = [], byKey = new Map<string, number>();
  const get = (raw: string): number => {
    const n = norm(raw).replace(/\(([^)]*)\)\s*$/, '').trim();
    const k = key(n);
    if (byKey.has(k)) return byKey.get(k)!;
    const p: Person = { id: people.length, name: n, sex: '', birth: '', death: '' };
    people.push(p); byKey.set(k, p.id); return p.id;
  };
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const famLines: string[] = [];
  for (const l of lines) {
    if (l.includes('=') || /\s\+\s|\s&\s/.test(l)) { famLines.push(l); continue; }
    const paren = /\(([^)]*)\)/.exec(l);
    const base = paren ? l.replace(/\(([^)]*)\)/, ',' + paren[1]) : l;
    const parts = base.split(',').map((s) => s.trim());
    const name = parts[0];
    if (!name) continue;
    const id = get(name);
    for (const f of parts.slice(1)) if (!field(people[id], f)) warnings.push(`"${f}" after ${name} was not understood (use years like 1950-2020, or m / f).`);
  }
  for (const l of famLines) {
    const [lhs, rhs = ''] = l.split('=');
    const parents = lhs.split(/\s*[+&]\s*/).map((s) => s.trim()).filter(Boolean).map(get);
    const kids = rhs.split(',').map((s) => s.trim()).filter(Boolean).map(get);
    const uniq = (a: number[]) => [...new Set(a)];
    const par = uniq(parents), ch = uniq(kids).filter((c) => { if (par.includes(c)) { warnings.push(`${people[c].name} cannot be their own parent.`); return false; } return true; });
    if (par.length > 2) warnings.push(`More than two parents on one line (${par.map((i) => people[i].name).join(', ')}); GEDCOM keeps the first two, the drawing shows all.`);
    if (!par.length) { warnings.push(`A family line needs a parent before the "=": ${l}`); continue; }
    if (par.length === 1 && !ch.length) continue;
    fams.push({ parents: par, children: ch });
  }
  if (!people.length) return { people, fams, warnings, error: 'Type or paste at least one person.' };
  if (people.length > MAX_PEOPLE) return { people, fams, warnings, error: `That is ${people.length} people; the most is ${MAX_PEOPLE}. Draw one branch at a time.` };
  // A person with two different sets of parents keeps the first; a child loop is cut.
  const famC = new Map<number, number>();
  fams.forEach((f, fi) => f.children = f.children.filter((c) => { if (famC.has(c)) { warnings.push(`${people[c].name} is listed as a child in two families; the first one is used.`); return false; } famC.set(c, fi); return true; }));
  breakLoops(people, fams, warnings);
  return { people, fams, warnings };
}

/** Removes any child link that would make someone their own ancestor. */
function breakLoops(people: Person[], fams: Fam[], warnings: string[]) {
  const kids = people.map(() => [] as [number, number][]);
  fams.forEach((f, fi) => f.parents.forEach((p) => f.children.forEach((c) => kids[p].push([c, fi]))));
  const state = people.map(() => 0);
  const bad = new Set<string>();
  const visit = (p: number) => {
    state[p] = 1;
    for (const [c, fi] of kids[p]) {
      if (state[c] === 1) { bad.add(fi + ':' + c); continue; }
      if (state[c] === 0) visit(c);
    }
    state[p] = 2;
  };
  people.forEach((_, i) => { if (!state[i]) visit(i); });
  if (bad.size) {
    fams.forEach((f, fi) => { f.children = f.children.filter((c) => { if (bad.has(fi + ':' + c)) { warnings.push(`${people[c].name} would be their own ancestor, so that parent link was left out.`); return false; } return true; }); });
  }
}

/** Generation numbers: top row 0. Partners share a row; a child is at least one row below its parents. */
export function generations(t: Tree): number[] {
  const g = t.people.map(() => 0);
  for (let pass = 0; pass < t.people.length + 3; pass++) {
    let ch = false;
    for (const f of t.fams) {
      const base = Math.max(...f.parents.map((p) => g[p]));
      for (const p of f.parents) if (g[p] !== base) { g[p] = base; ch = true; }
      for (const c of f.children) if (g[c] < base + 1) { g[c] = base + 1; ch = true; }
    }
    if (!ch) break;
  }
  return g;
}

export function layout(t: Tree): Layout {
  const n = t.people.length, g = generations(t);
  // Units: people joined by a couple, kept side by side.
  const uf = t.people.map((_, i) => i);
  const find = (a: number): number => (uf[a] === a ? a : (uf[a] = find(uf[a])));
  for (const f of t.fams) for (let i = 1; i < f.parents.length; i++) uf[find(f.parents[i])] = find(f.parents[0]);
  const members = new Map<number, number[]>();
  for (let i = 0; i < n; i++) { const r = find(i); if (!members.has(r)) members.set(r, []); members.get(r)!.push(i); }
  const units = [...members.values()];
  const unitOf = new Array<number>(n); units.forEach((u, ui) => u.forEach((p) => (unitOf[p] = ui)));
  // A person with several partners goes in the middle: first partner left, the rest to the right.
  units.forEach((u) => {
    if (u.length < 3) return;
    const deg = new Map<number, Set<number>>(); u.forEach((p) => deg.set(p, new Set()));
    for (const f of t.fams) if (f.parents.length >= 2) for (const a of f.parents) for (const b of f.parents) if (a !== b && deg.has(a)) deg.get(a)!.add(b);
    const hub = [...u].sort((a, b) => deg.get(b)!.size - deg.get(a)!.size)[0];
    const others = u.filter((p) => p !== hub);
    u.length = 0; u.push(others[0], hub, ...others.slice(1));
  });
  const famC = new Map<number, number>(); t.fams.forEach((f, fi) => f.children.forEach((c) => famC.set(c, fi)));
  const parentUnit = units.map((u) => { for (const p of u) { const fi = famC.get(p); if (fi !== undefined) { const pu = unitOf[t.fams[fi].parents[0]]; if (pu !== unitOf[p]) return pu; } } return -1; });
  const kidsOf = units.map(() => [] as number[]);
  parentUnit.forEach((pu, ui) => { if (pu >= 0) kidsOf[pu].push(ui); });
  const uw = (ui: number) => units[ui].length * NW + (units[ui].length - 1) * PG;
  const seen = new Set<number>(), wmemo = new Map<number, number>();
  const width = (ui: number, stack: Set<number> = new Set()): number => {
    if (wmemo.has(ui)) return wmemo.get(ui)!;
    if (stack.has(ui)) return uw(ui);
    stack.add(ui);
    const ks = kidsOf[ui]; let w = uw(ui);
    if (ks.length) w = Math.max(w, ks.reduce((s, k) => s + width(k, stack), 0) + (ks.length - 1) * UG);
    stack.delete(ui); wmemo.set(ui, w); return w;
  };
  const pos = new Map<number, number>(); // person -> x of its box
  const place = (ui: number, x0: number) => {
    if (seen.has(ui)) return; seen.add(ui);
    const W = width(ui), ks = kidsOf[ui].filter((k) => !seen.has(k)), cw = ks.reduce((s, k) => s + width(k), 0) + Math.max(0, ks.length - 1) * UG;
    const left = x0 + (W - uw(ui)) / 2;
    units[ui].forEach((p, i) => pos.set(p, left + i * (NW + PG)));
    let cx = x0 + (W - cw) / 2;
    for (const k of ks) { place(k, cx); cx += width(k) + UG; }
  };
  let x = PAD;
  const roots = units.map((_, i) => i).filter((i) => parentUnit[i] === -1).sort((a, b) => Math.min(...units[a]) - Math.min(...units[b]));
  for (const r of roots) { place(r, x); x += width(r) + UG * 1.5; }
  for (let i = 0; i < units.length; i++) if (!seen.has(i)) { place(i, x); x += width(i) + UG * 1.5; }
  const maxGen = Math.max(...g);
  const boxes: Box[] = t.people.map((p) => ({ id: p.id, x: pos.get(p.id) ?? PAD, y: PAD + g[p.id] * (NH + GY), gen: g[p.id] }));
  const paths: string[] = [];
  for (const f of t.fams) {
    const ps = f.parents.map((p) => boxes[p]);
    const bottom = Math.max(...ps.map((b) => b.y)) + NH;
    const cxs = ps.map((b) => b.x + NW / 2);
    let ax: number, ay: number;
    if (ps.length > 1) {
      const by = bottom + 10;
      ps.forEach((b) => paths.push(`M${b.x + NW / 2} ${b.y + NH} V${by}`));
      paths.push(`M${Math.min(...cxs)} ${by} H${Math.max(...cxs)}`);
      ax = (Math.min(...cxs) + Math.max(...cxs)) / 2; ay = by;
    } else { ax = cxs[0]; ay = bottom; }
    if (!f.children.length) continue;
    const kids = f.children.map((c) => boxes[c]);
    const busY = Math.min(...kids.map((k) => k.y)) - GY * 0.35;
    const kx = kids.map((k) => k.x + NW / 2);
    paths.push(`M${ax} ${ay} V${busY}`);
    paths.push(`M${Math.min(ax, ...kx)} ${busY} H${Math.max(ax, ...kx)}`);
    kids.forEach((k, i) => paths.push(`M${kx[i]} ${busY} V${k.y}`));
  }
  const right = Math.max(...boxes.map((b) => b.x + NW));
  return { boxes, paths, width: right + PAD, height: PAD * 2 + (maxGen + 1) * NH + maxGen * GY, gens: maxGen + 1, units: units.length };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s: string, k: number) => (s.length > k ? s.slice(0, k - 1) + '…' : s);
export const years = (p: Person) => (p.birth && p.death ? `${p.birth}–${p.death}` : p.birth ? `b. ${p.birth}` : p.death ? `d. ${p.death}` : '');

export function toSvg(t: Tree, l: Layout, opt: { colours: boolean; title?: string } = { colours: true }): string {
  const head = opt.title ? 34 : 0, W = Math.max(l.width, 240), H = l.height + head;
  const fill = (p: Person) => (!opt.colours ? '#ffffff' : p.sex === 'M' ? '#dbe8fb' : p.sex === 'F' ? '#f6d9e4' : '#f1f1f1');
  const stroke = (p: Person) => (!opt.colours ? '#111111' : p.sex === 'M' ? '#1f5fae' : p.sex === 'F' ? '#a3225e' : '#555555');
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif">`, `<rect width="${W}" height="${H}" fill="#ffffff"/>`];
  if (opt.title) out.push(`<text x="${PAD}" y="26" font-size="18" font-weight="700" fill="#111111">${esc(cut(opt.title, 70))}</text>`);
  out.push(`<g transform="translate(0 ${head})">`);
  for (const d of l.paths) out.push(`<path d="${d}" fill="none" stroke="#777777" stroke-width="1.5"/>`);
  for (const b of l.boxes) {
    const p = t.people[b.id], y = years(p);
    out.push(`<g class="node"><title>${esc(p.name)}${y ? ', ' + esc(y) : ''}</title><rect x="${b.x}" y="${b.y}" width="${NW}" height="${NH}" rx="8" fill="${fill(p)}" stroke="${stroke(p)}" stroke-width="1.5"/>`,
      `<text x="${b.x + NW / 2}" y="${b.y + (y ? 22 : 31)}" text-anchor="middle" font-size="14" font-weight="700" fill="#111111">${esc(cut(p.name, 21))}</text>`,
      y ? `<text x="${b.x + NW / 2}" y="${b.y + 40}" text-anchor="middle" font-size="12" fill="#333333">${esc(y)}</text>` : '', '</g>');
  }
  out.push('</g></svg>');
  return out.join('\n');
}

/** The tree back as the text format, so imported GEDCOM can be edited. */
export function toText(t: Tree): string {
  const line = (p: Person) => [p.name, years(p).replace(/^b\. /, '').replace('–', '-'), p.sex === 'M' ? 'm' : p.sex === 'F' ? 'f' : ''].filter(Boolean).join(', ');
  const out = t.people.map(line);
  for (const f of t.fams) out.push(f.parents.map((p) => t.people[p].name).join(' + ') + (f.children.length ? ' = ' + f.children.map((c) => t.people[c].name).join(', ') : ''));
  return out.join('\n');
}

// ---- GEDCOM 5.5.1 ----
const gedName = (n: string) => { const w = n.split(' '); return w.length < 2 ? n : `${w.slice(0, -1).join(' ')} /${w[w.length - 1]}/`; };
export function toGedcom(t: Tree, date = new Date()): string {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const o = ['0 HEAD', '1 SOUR fibub', '2 NAME Family tree maker', '2 CORP fibub.com', '1 DATE ' + `${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`, '1 SUBM @U1@', '1 GEDC', '2 VERS 5.5.1', '2 FORM LINEAGE-LINKED', '1 CHAR UTF-8', '0 @U1@ SUBM', '1 NAME fibub'];
  const fams = t.fams.map((f, i) => ({ f, i }));
  t.people.forEach((p) => {
    o.push(`0 @I${p.id + 1}@ INDI`, `1 NAME ${gedName(p.name)}`);
    if (p.sex) o.push(`1 SEX ${p.sex}`);
    if (p.birth) o.push('1 BIRT', `2 DATE ${p.birth}`);
    if (p.death) o.push('1 DEAT', `2 DATE ${p.death}`);
    fams.forEach(({ f, i }) => { if (f.parents.includes(p.id)) o.push(`1 FAMS @F${i + 1}@`); });
    fams.forEach(({ f, i }) => { if (f.children.includes(p.id)) o.push(`1 FAMC @F${i + 1}@`); });
  });
  fams.forEach(({ f, i }) => {
    o.push(`0 @F${i + 1}@ FAM`);
    const [a, b] = f.parents;
    let h = a, w = b;
    if (b !== undefined && t.people[a].sex === 'F' && t.people[b].sex !== 'F') { h = b; w = a; }
    o.push(`1 HUSB @I${h + 1}@`); if (w !== undefined) o.push(`1 WIFE @I${w + 1}@`);
    f.children.forEach((c) => o.push(`1 CHIL @I${c + 1}@`));
  });
  o.push('0 TRLR');
  return o.join('\n') + '\n';
}

const yearOf = (s: string) => (/(\d{3,4})\s*$/.exec(s.trim()) ?? /\b(\d{4})\b/.exec(s) ?? [])[1] ?? '';
/** Reads people (INDI) and families (FAM) from a GEDCOM file. Notes, places, sources and the like are ignored. */
export function fromGedcom(src: string): Tree {
  const warnings: string[] = [];
  const recs: { tag: string; id: string; lines: [number, string, string][] }[] = [];
  for (const raw of src.replace(/^﻿/, '').replace(/\r/g, '\n').split('\n')) {
    const m = /^\s*(\d+)\s+(?:(@[^@]+@)\s+)?(\w+)\s?(.*)$/.exec(raw);
    if (!m) continue;
    const lvl = +m[1];
    if (lvl === 0) recs.push({ tag: m[3], id: m[2] ?? '', lines: [] });
    else if (recs.length) recs[recs.length - 1].lines.push([lvl, m[3], m[4].trim()]);
  }
  const people: Person[] = [], idx = new Map<string, number>(), used = new Map<string, number>();
  for (const r of recs) {
    if (r.tag !== 'INDI') continue;
    const p: Person = { id: people.length, name: '', sex: '', birth: '', death: '' };
    let ctx = '';
    for (const [lvl, tag, val] of r.lines) {
      if (lvl === 1) { ctx = tag; if (tag === 'NAME' && !p.name) p.name = norm(val.replace(/\//g, ' ')); else if (tag === 'SEX') p.sex = val[0] === 'M' ? 'M' : val[0] === 'F' ? 'F' : ''; }
      else if (lvl === 2 && tag === 'DATE') { if (ctx === 'BIRT' && !p.birth) p.birth = yearOf(val); else if (ctx === 'DEAT' && !p.death) p.death = yearOf(val); }
    }
    if (!p.name) p.name = 'Unnamed person';
    const k = key(p.name), c = (used.get(k) ?? 0) + 1; used.set(k, c);
    if (c > 1) { warnings.push(`Two people are called ${p.name}; the second is shown as "${p.name} #${c}".`); p.name += ' #' + c; }
    idx.set(r.id, p.id); people.push(p);
  }
  const fams: Fam[] = [];
  for (const r of recs) {
    if (r.tag !== 'FAM') continue;
    const f: Fam = { parents: [], children: [] };
    for (const [lvl, tag, val] of r.lines) {
      if (lvl !== 1) continue;
      const i = idx.get(val);
      if (i === undefined) continue;
      if (tag === 'HUSB' || tag === 'WIFE') f.parents.push(i); else if (tag === 'CHIL') f.children.push(i);
    }
    if (f.parents.length && (f.parents.length > 1 || f.children.length)) fams.push(f);
  }
  if (!people.length) return { people, fams, warnings, error: 'No people found. Is this a GEDCOM (.ged) file?' };
  if (people.length > MAX_PEOPLE) return { people, fams, warnings, error: `That file has ${people.length} people; the most is ${MAX_PEOPLE}.` };
  return { people, fams, warnings };
}
