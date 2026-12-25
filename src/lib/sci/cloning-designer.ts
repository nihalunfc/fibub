// Cloning designer: restriction cloning (two enzymes), Gibson / overlap assembly and Golden Gate (type IIS) design from
// pasted sequences. Finds sites on both strands, checks inserts for internal sites, builds the assembled sequence with
// annotated junctions and writes the oligos with their Tm. No DOM.
import { nnTm, DEFAULT_TM, type TmOpts } from './primer-design.ts';
import { rc, gcCount, molWeight, hairpin } from './primer.ts';

export type Enz = {
  name: string; site: string;
  /** offset of the top-strand cut from the first base of the site (may lie beyond the site for type IIS) */ cut: number;
  /** offset of the bottom-strand cut, written in top-strand coordinates */ bottom: number;
  iis?: boolean;
};
const e = (name: string, s: string, iis = false): Enz => {
  const raw = s, cut = raw.replace('_', '').indexOf('^'), b = raw.replace('^', '').indexOf('_'), site = raw.replace(/[\^_]/g, '');
  return { name, site, cut, bottom: b < 0 ? site.length - cut : b, iis };
};
/** Palindromic enzymes with a cut inside the site: sites and cut points are textbook facts. */
export const PALINDROMIC: Enz[] = [
  ['AatII', 'GACGT^C'], ['AflII', 'C^TTAAG'], ['AgeI', 'A^CCGGT'], ['ApaI', 'GGGCC^C'], ['AscI', 'GG^CGCGCC'], ['AvrII', 'C^CTAGG'], ['BamHI', 'G^GATCC'],
  ['BclI', 'T^GATCA'], ['BglII', 'A^GATCT'], ['BspEI', 'T^CCGGA'], ['BspHI', 'T^CATGA'], ['BsrGI', 'T^GTACA'], ['BstBI', 'TT^CGAA'], ['BsiWI', 'C^GTACG'],
  ['ClaI', 'AT^CGAT'], ['DraI', 'TTT^AAA'], ['EagI', 'C^GGCCG'], ['EcoRI', 'G^AATTC'], ['EcoRV', 'GAT^ATC'], ['FseI', 'GGCCGG^CC'], ['HindIII', 'A^AGCTT'],
  ['HpaI', 'GTT^AAC'], ['KpnI', 'GGTAC^C'], ['MfeI', 'C^AATTG'], ['MluI', 'A^CGCGT'], ['NcoI', 'C^CATGG'], ['NdeI', 'CA^TATG'], ['NheI', 'G^CTAGC'],
  ['NotI', 'GC^GGCCGC'], ['NruI', 'TCG^CGA'], ['NsiI', 'ATGCA^T'], ['PacI', 'TTAAT^TAA'], ['PmeI', 'GTTT^AAAC'], ['PstI', 'CTGCA^G'], ['PvuI', 'CGAT^CG'],
  ['PvuII', 'CAG^CTG'], ['SacI', 'GAGCT^C'], ['SacII', 'CCGC^GG'], ['SalI', 'G^TCGAC'], ['SbfI', 'CCTGCA^GG'], ['ScaI', 'AGT^ACT'], ['SmaI', 'CCC^GGG'],
  ['SphI', 'GCATG^C'], ['SpeI', 'A^CTAGT'], ['StuI', 'AGG^CCT'], ['SwaI', 'ATTT^AAAT'], ['XbaI', 'T^CTAGA'], ['XhoI', 'C^TCGAG'], ['XmaI', 'C^CCGGG'],
].map(([n, s]) => e(n, s));
/** Type IIS enzymes used for Golden Gate: cut N bases after the site (top strand) and M on the bottom strand. */
export const TYPE_IIS: Enz[] = [
  { name: 'BsaI', site: 'GGTCTC', cut: 7, bottom: 11, iis: true },
  { name: 'BsmBI', site: 'CGTCTC', cut: 7, bottom: 11, iis: true },
  { name: 'BbsI', site: 'GAAGAC', cut: 8, bottom: 12, iis: true },
  { name: 'SapI', site: 'GCTCTTC', cut: 8, bottom: 11, iis: true },
];
export const ALL_ENZ = [...PALINDROMIC, ...TYPE_IIS];

export const clean = (s: string) => s.toUpperCase().replace(/U/g, 'T').replace(/[^ACGT]/g, '');
/** FASTA records (or one plain sequence). Names are cut at the first space. */
export function readRecords(text: string): { name: string; seq: string; dropped: number }[] {
  const out: { name: string; seq: string; dropped: number }[] = [];
  if (!/^\s*>/.test(text)) { const up = text.toUpperCase().replace(/[\s\d]/g, ''), seq = clean(up); return seq ? [{ name: 'seq1', seq, dropped: up.length - seq.length }] : []; }
  for (const chunk of text.split(/^\s*>/m).slice(1)) {
    const nl = chunk.indexOf('\n'), head = (nl < 0 ? chunk : chunk.slice(0, nl)).trim(), body = nl < 0 ? '' : chunk.slice(nl + 1);
    const up = body.toUpperCase().replace(/[\s\d]/g, ''), seq = clean(up);
    out.push({ name: head.split(/\s+/)[0] || `seq${out.length + 1}`, seq, dropped: up.length - seq.length });
  }
  return out;
}

const IUPAC: Record<string, string> = { A: 'A', C: 'C', G: 'G', T: 'T', R: '[AG]', Y: '[CT]', S: '[CG]', W: '[AT]', K: '[GT]', M: '[AC]', B: '[CGT]', D: '[AGT]', H: '[ACT]', V: '[ACG]', N: '[ACGT]' };
export type Site = { pos: number; strand: 1 | -1; top: number; bot: number };
/** Recognition sites on both strands. For a circular sequence a site may wrap the origin. pos = 0-based start of the site on the top strand; top and bot = cut positions (bases before the cut), top strand coordinates, unwrapped. */
export function findSites(seq: string, en: Enz, circular: boolean): Site[] {
  const L = seq.length, n = en.site.length, out: Site[] = [];
  const text = circular ? seq + seq.slice(0, n - 1) : seq;
  const rcs = rc(en.site), pal = rcs === en.site;
  const go = (pat: string, strand: 1 | -1) => {
    const re = new RegExp(pat.split('').map((b) => IUPAC[b]).join(''), 'g');
    for (let p = 0; p < L; p++) {
      re.lastIndex = p; const m = re.exec(text); if (!m || m.index >= L) break; p = m.index;
      if (strand === 1) out.push({ pos: p, strand: 1, top: p + en.cut, bot: p + en.bottom });
      else out.push({ pos: p, strand: -1, top: p + n - en.bottom, bot: p + n - en.cut });
    }
  };
  go(en.site, 1);
  if (!pal) go(rcs, -1);
  return out.sort((a, b) => a.pos - b.pos);
}
const wrap = (i: number, L: number) => ((i % L) + L) % L;
const slice = (s: string, a: number, b: number) => { // circular slice from a (inclusive) to b (exclusive), going forward
  const L = s.length; a = wrap(a, L); b = wrap(b, L); return a <= b ? s.slice(a, b) : s.slice(a) + s.slice(0, b);
};

export type Seg = { label: string; start: number; end: number; kind: 'vector' | 'insert' | 'site' | 'overlap' | 'part' | 'overhang'; strand?: 1 | -1 };
export type Oligo = { name: string; seq: string; note: string; tm?: number; tail?: number };
export type Design = { name: string; seq: string; circular: boolean; segs: Seg[]; oligos: Oligo[]; warnings: string[]; facts: [string, string][]; junctions: { label: string; text: string; at: number }[] };

const mw = (s: string) => molWeight(s);
const tmOf = (s: string, o: TmOpts) => nnTm(s, o);
/** Shortest 5' stretch (from the given end) with Tm at or above target, between minLen and maxLen. */
function annealLen(site: string, atEnd: 'start' | 'end', target: number, o: TmOpts, minLen = 18, maxLen = 35) {
  const max = Math.min(maxLen, site.length);
  for (let l = Math.min(minLen, max); l <= max; l++) { const s = atEnd === 'start' ? site.slice(0, l) : rc(site.slice(site.length - l)); if (tmOf(s, o) >= target) return l; }
  return max;
}
const gcp = (s: string) => (100 * gcCount(s)) / s.length;
const bp = (n: number) => n.toLocaleString('en-GB') + ' bp';

// ---------------------------------------------------------------- restriction cloning
export type RestrictionIn = { vector: string; insert: string; enz1: Enz; enz2: Enz; pad?: number; gap?: number; name?: string; tmTarget?: number; tm?: TmOpts };
export function restrictionClone(inp: RestrictionIn): Design {
  const { vector, insert, enz1, enz2 } = inp, tmo = inp.tm ?? DEFAULT_TM, pad = inp.pad ?? 6, gap = inp.gap ?? 0, target = inp.tmTarget ?? 60;
  if (vector.length < 100) throw new Error('Paste the vector sequence (at least 100 bases of A, C, G, T).');
  if (insert.length < 20) throw new Error('Paste the insert: the piece to put into the vector (at least 20 bases).');
  if (enz1.name === enz2.name) throw new Error('Pick two different enzymes so the insert can only go in one way.');
  for (const en of [enz1, enz2]) if (rc(en.site) !== en.site) throw new Error(`${en.name} is not a palindromic site; this mode handles palindromic enzymes. Use Golden Gate for type IIS enzymes.`);
  const warnings: string[] = [];
  const vs = [enz1, enz2].map((en) => ({ en, sites: findSites(vector, en, true) }));
  for (const v of vs) {
    if (!v.sites.length) throw new Error(`${v.en.name} does not cut the vector. Pick an enzyme with a site in the vector's cloning region.`);
    if (v.sites.length > 1) throw new Error(`${v.en.name} cuts the vector ${v.sites.length} times (at bases ${v.sites.map((s) => s.pos + 1).join(', ')}). Pick an enzyme that cuts it once.`);
  }
  const ins = [enz1, enz2].map((en) => ({ en, sites: findSites(insert, en, false) }));
  for (const i of ins) if (i.sites.length) throw new Error(`The insert has ${i.sites.length} internal ${i.en.name} site${i.sites.length > 1 ? 's' : ''} (at base${i.sites.length > 1 ? 's' : ''} ${i.sites.map((s) => s.pos + 1).join(', ')}), so ${i.en.name} would cut your gene. Choose another enzyme or change those bases without changing the protein.`);
  // order the enzymes by position in the vector
  let [a, b] = vs; if (a.sites[0].pos > b.sites[0].pos) [a, b] = [b, a];
  const pA = a.sites[0].pos, pB = b.sites[0].pos, nA = a.en.site.length, nB = b.en.site.length;
  if (pB < pA + nA) throw new Error(`${a.en.name} and ${b.en.name} sites overlap in the vector; pick two enzymes with separate sites.`);
  const stuffer = vector.slice(pA + nA, pB), rest = vector.length - (pB + nB - pA) ;
  const left = vector.slice(0, pA), right = vector.slice(pB + nB);
  const seq = a.en.site + insert + b.en.site + right + left;
  // seq starts at site A; keep a record of positions
  const segs: Seg[] = [
    { label: a.en.name, start: 0, end: nA, kind: 'site' },
    { label: 'insert', start: nA, end: nA + insert.length, kind: 'insert' },
    { label: b.en.name, start: nA + insert.length, end: nA + insert.length + nB, kind: 'site' },
    { label: 'vector', start: nA + insert.length + nB, end: seq.length, kind: 'vector' },
  ];
  // junctions
  const w = 24, jt = (at: number, label: string) => ({ label, at, text: (seq + seq).slice(wrap(at - w, seq.length), wrap(at - w, seq.length) + 2 * w) });
  const junctions = [
    { label: `${a.en.name} junction (vector | insert)`, at: nA, text: slice(seq, -w, nA) + '|' + seq.slice(nA, nA + w) },
    { label: `${b.en.name} junction (insert | vector)`, at: nA + insert.length, text: slice(seq, nA + insert.length - w, nA + insert.length + nB) + '|' + seq.slice(nA + insert.length + nB, nA + insert.length + nB + w) },
  ];
  void jt;
  // primers: pad + site + gap + annealing
  const fl = annealLen(insert, 'start', target, tmo), rl = annealLen(insert, 'end', target, tmo);
  const padSeq = 'ATATAT'.repeat(3).slice(0, pad), gapSeq = 'A'.repeat(gap);
  const fP = padSeq + a.en.site + gapSeq + insert.slice(0, fl), rP = padSeq + b.en.site + gapSeq + rc(insert.slice(insert.length - rl));
  const oligos: Oligo[] = [
    { name: `F_${a.en.name}`, seq: fP, tail: pad + nA + gap, tm: tmOf(insert.slice(0, fl), tmo), note: `${pad} spare bases + ${a.en.name} site + ${fl} bases that anneal to the insert start` },
    { name: `R_${b.en.name}`, seq: rP, tail: pad + nB + gap, tm: tmOf(rc(insert.slice(insert.length - rl)), tmo), note: `${pad} spare bases + ${b.en.name} site + ${rl} bases that anneal to the insert end` },
  ];
  const ovh = (en: Enz) => { const lo = Math.min(en.cut, en.bottom), hi = Math.max(en.cut, en.bottom); return hi === lo ? 'blunt' : `${hi - lo} nt ${en.cut < en.bottom ? "5′" : "3′"} overhang ${en.site.slice(lo, hi)}`; };
  if (stuffer.length < 4 && stuffer.length >= 0) warnings.push(`Only ${stuffer.length} bases lie between the two sites in the vector: cutting both ends there is hard to verify. Enzymes with a few spare bases between sites cut better, or digest one at a time.`);
  if (a.en.cut === a.en.bottom || b.en.cut === b.en.bottom) warnings.push('A blunt-cutting enzyme was chosen, so the insert could go in either direction. Use two enzymes that leave sticky ends for directional cloning.');
  if (ovh(a.en) === ovh(b.en)) warnings.push(`${a.en.name} and ${b.en.name} leave the same overhang, so they are compatible with each other and the insert could ligate in either direction.`);
  const hpF = hairpin(fP, 3), hpR = hairpin(rP, 3);
  if (hpF.stem >= 5 || hpR.stem >= 5) warnings.push('A primer has a hairpin stem of 5 or more bases; check it before ordering.');
  const facts: [string, string][] = [
    ['Construct', `${bp(seq.length)}, circular`], ['Vector', `${bp(vector.length)}; ${a.en.name} at base ${pA + 1}, ${b.en.name} at base ${pB + 1}`],
    ['Removed from the vector', `${bp(stuffer.length)} between the sites`], ['Insert', bp(insert.length)],
    [`${a.en.name} end`, ovh(a.en)], [`${b.en.name} end`, ovh(b.en)],
  ];
  void rest;
  return { name: inp.name ?? 'construct', seq, circular: true, segs, oligos, warnings, facts, junctions };
}

// ---------------------------------------------------------------- Gibson / overlap assembly
export type GibsonIn = { frags: { name: string; seq: string }[]; circular: boolean; overlap: number; tmTarget?: number; tm?: TmOpts; overlapNote?: boolean };
export function gibson(inp: GibsonIn): Design {
  const { frags, circular } = inp, ov = Math.round(inp.overlap), tmo = inp.tm ?? DEFAULT_TM, target = inp.tmTarget ?? 60;
  if (frags.length < 2) throw new Error('Paste at least two fragments as FASTA (one > line per fragment), in the order they should join.');
  if (frags.length > 12) throw new Error('Up to 12 fragments at a time, please.');
  if (!(ov >= 15 && ov <= 60)) throw new Error('Overlap length should be between 15 and 60 bases (20 to 40 is typical).');
  frags.forEach((f) => { if (f.seq.length < 40) throw new Error(`Fragment ${f.name} is only ${f.seq.length} bases. Each fragment needs at least 40.`); });
  const warnings: string[] = [], n = frags.length, hL = Math.ceil(ov / 2), hR = Math.floor(ov / 2);
  const juncs: { i: number; j: number; ovl: string }[] = [];
  const last = circular ? n : n - 1;
  for (let i = 0; i < last; i++) { const j = (i + 1) % n; juncs.push({ i, j, ovl: frags[i].seq.slice(-hL) + frags[j].seq.slice(0, hR) }); }
  const oligos: Oligo[] = [], segs: Seg[] = [];
  let seq = '', pos = 0;
  frags.forEach((f, i) => {
    const prev = juncs.find((x) => x.j === i), next = juncs.find((x) => x.i === i);
    const al = annealLen(f.seq, 'start', target, tmo), rl = annealLen(f.seq, 'end', target, tmo);
    const ft = prev ? frags[prev.i].seq.slice(-hL) : '', rt = next ? rc(frags[next.j].seq.slice(0, hR)) : '';
    const fa = f.seq.slice(0, al), ra = rc(f.seq.slice(f.seq.length - rl));
    oligos.push({ name: `F_${f.name}`, seq: ft + fa, tail: ft.length, tm: tmOf(fa, tmo), note: ft ? `${ft.length}-base tail from the end of ${frags[prev!.i].name} + ${al} bases that anneal` : `no tail (start of the assembly); ${al} bases anneal` });
    oligos.push({ name: `R_${f.name}`, seq: rt + ra, tail: rt.length, tm: tmOf(ra, tmo), note: rt ? `${rt.length}-base tail (reverse complement of the start of ${frags[next!.j].name}) + ${rl} bases that anneal` : `no tail (end of the assembly); ${rl} bases anneal` });
    segs.push({ label: f.name, start: pos, end: pos + f.seq.length, kind: 'part' }); seq += f.seq; pos += f.seq.length;
  });
  // overlap regions on the assembled sequence
  const ovSegs: Seg[] = [], junctions: Design['junctions'] = [];
  const hairpinOf = (s: string) => hairpin(s, 3).stem;
  let minTm = 1e9;
  for (const jn of juncs) {
    const endOfI = segs[jn.i].end, at = jn.j === 0 ? seq.length : segs[jn.j].start; // junction in the assembled sequence
    const a0 = at - hL, a1 = at + hR;
    const o = jn.ovl, t = tmOf(o, tmo); minTm = Math.min(minTm, t);
    ovSegs.push({ label: `overlap ${frags[jn.i].name}/${frags[jn.j].name}`, start: Math.max(0, a0), end: Math.min(seq.length, a1), kind: 'overlap' });
    junctions.push({ label: `${frags[jn.i].name} to ${frags[jn.j].name}: overlap ${o.length} bp, Tm ${t.toFixed(0)} °C, GC ${gcp(o).toFixed(0)} %`, at, text: o });
    void endOfI;
    if (t < 48) warnings.push(`The overlap between ${frags[jn.i].name} and ${frags[jn.j].name} has Tm ${t.toFixed(0)} °C, below about 48 °C. Lengthen the overlap (it is GC-poor here) or slide it to a GC-richer spot.`);
    if (gcp(o) < 30 || gcp(o) > 75) warnings.push(`The overlap between ${frags[jn.i].name} and ${frags[jn.j].name} is ${gcp(o).toFixed(0)} % GC; 40 to 60 % assembles best.`);
    if (hairpinOf(o) >= 6) warnings.push(`The overlap between ${frags[jn.i].name} and ${frags[jn.j].name} can fold on itself (a stem of ${hairpinOf(o)} bases); it may assemble poorly.`);
    const cnt = (seq + (circular ? seq.slice(0, o.length - 1) : '')).split(o).length - 1;
    if (cnt > 1) warnings.push(`The overlap between ${frags[jn.i].name} and ${frags[jn.j].name} appears ${cnt} times in the assembled sequence, so fragments could join in the wrong place.`);
  }
  oligos.forEach((o) => { if (o.tm && o.tm < target - 5) warnings.push(`${o.name}: the annealing part reaches only Tm ${o.tm.toFixed(0)} °C within 35 bases.`); });
  const sizes = frags.map((f, i) => { const prev = juncs.find((x) => x.j === i), next = juncs.find((x) => x.i === i); return `${f.name} ${bp(f.seq.length + (prev ? hL : 0) + (next ? hR : 0))}`; });
  const facts: [string, string][] = [
    ['Assembled', `${bp(seq.length)}, ${circular ? 'circular' : 'linear'}`], ['Fragments', String(n)], ['Overlap', `${ov} bp (${hL} bases from one fragment, ${hR} from the next)`],
    ['Lowest overlap Tm', Number.isFinite(minTm) && minTm < 1e9 ? `${minTm.toFixed(0)} °C` : 'n/a'], ['PCR products', sizes.join('; ')],
  ];
  if (!circular) warnings.push('Linear assembly: the two outer ends stay open. For a plasmid, tick circular and include the linearised vector as one fragment.');
  return { name: 'gibson', seq, circular, segs: [...segs, ...ovSegs], oligos, warnings, facts, junctions };
}

// ---------------------------------------------------------------- Golden Gate
export type GGIn = {
  parts: { name: string; seq: string }[]; enzyme: Enz; vector?: string; overhangs?: string[]; pad?: number; tmTarget?: number; tm?: TmOpts;
};
const hamming = (a: string, b: string) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
/** 4-mers (or k-mers) that make good fusion sites: not palindromic, no run of 3, 1 to 3 G/C. */
function candidates(k: number) {
  const out: string[] = [], B = 'ACGT';
  for (let i = 0; i < 4 ** k; i++) {
    let s = ''; for (let j = 0, x = i; j < k; j++, x = Math.floor(x / 4)) s = B[x % 4] + s;
    if (s === rc(s) || /(.)\1\1/.test(s)) continue;
    const g = gcCount(s); if (g < 1 || g > k - 1) continue;
    out.push(s);
  }
  return out.sort((x, y) => Math.abs(gcCount(x) - k / 2) - Math.abs(gcCount(y) - k / 2) || (x < y ? -1 : 1));
}
/** Fewest matching bases between two overhangs read as they would pair (a with rc of b), counting also a with b. */
export function crossMatches(a: string, b: string) { return Math.max(k(a.length) - hamming(a, rc(b)), k(a.length) - hamming(a, b)); }
const k = (x: number) => x;
export function pickOverhangs(count: number, taken: string[], len: number) {
  const chosen = [...taken];
  for (const c of candidates(len)) {
    if (chosen.length >= taken.length + count) break;
    if (chosen.every((o) => hamming(c, o) >= 2 && hamming(c, rc(o)) >= 2)) chosen.push(c);
  }
  return chosen.slice(taken.length);
}

export function goldenGate(inp: GGIn): Design {
  const { parts, enzyme: en } = inp, tmo = inp.tm ?? DEFAULT_TM, target = inp.tmTarget ?? 60, pad = inp.pad ?? 6;
  if (!parts.length) throw new Error('Paste at least one part (a FASTA record per part, in the order they should join).');
  if (parts.length > 12) throw new Error('Up to 12 parts at a time, please.');
  const ovLen = en.bottom - en.cut, warnings: string[] = [];
  parts.forEach((p) => { if (p.seq.length < 30) throw new Error(`Part ${p.name} is only ${p.seq.length} bases. Each part needs at least 30.`); });
  for (const p of parts) { const s = findSites(p.seq, en, false); if (s.length) throw new Error(`Part ${p.name} has ${s.length} internal ${en.name} site${s.length > 1 ? 's' : ''} (at base${s.length > 1 ? 's' : ''} ${s.map((x) => x.pos + 1).join(', ')}); ${en.name} would cut it during assembly. Remove them with silent changes first (the Codon optimiser can do this) or pick another enzyme.`); }
  // vector: first and last fusion sites
  let first = '', lastOv = '', backbone = '', vecName = '';
  if (inp.vector && inp.vector.length) {
    const v = inp.vector, L = v.length, s = findSites(v, en, true);
    if (s.length !== 2) throw new Error(`The destination vector has ${s.length} ${en.name} site${s.length === 1 ? '' : 's'}; it needs exactly 2, one on each side of the piece that your parts replace.`);
    const ovr = s.map((x) => ({ lo: Math.min(x.top, x.bot), hi: Math.max(x.top, x.bot), pos: x.pos, n: en.site.length }));
    const inArc = (from: number, to: number, p: number) => wrap(p - from, L) < wrap(to - from, L);
    const arcs = [{ a: 1, b: 0 }, { a: 0, b: 1 }].map(({ a, b }) => ({ a, b, free: !s.some((x) => inArc(ovr[a].hi, ovr[b].lo, x.pos) || inArc(ovr[a].hi, ovr[b].lo, x.pos + en.site.length - 1)) }));
    const keep = arcs.find((x) => x.free);
    if (!keep) throw new Error(`Neither piece of the vector is free of ${en.name} sites after cutting, so the vector would cut itself again. Turn the sites so they point outward from the backbone, or check the vector.`);
    const A = ovr[keep.a], B = ovr[keep.b];
    first = slice(v, B.lo, B.hi); lastOv = slice(v, A.lo, A.hi); backbone = slice(v, A.hi, B.lo); vecName = 'vector';
    if (first.length !== ovLen) throw new Error(`The vector overhangs are not ${ovLen} bases; check the enzyme choice.`);
  }
  const need = parts.length + 1, midNeeded = first ? need - 2 : need;
  const given = (inp.overhangs ?? []).map((x) => x.toUpperCase()).filter(Boolean);
  for (const g of given) if (!/^[ACGT]+$/.test(g) || g.length !== ovLen) throw new Error(`Each overhang must be ${ovLen} letters A, C, G or T; "${g}" is not.`);
  if (given.length && given.length !== midNeeded) throw new Error(`Give ${midNeeded} overhang${midNeeded === 1 ? '' : 's'}${first ? ' for the joins between parts (the two outer ones come from the vector)' : ' (one before the first part, one between each pair, one after the last)'}, or leave the box empty to choose them automatically.`);
  const mids = given.length ? given : pickOverhangs(midNeeded, first ? [first, lastOv] : [], ovLen);
  if (mids.length < midNeeded) throw new Error('Could not choose enough distinct overhangs; type them in by hand.');
  const ov = first ? [first, ...mids, lastOv] : mids;
  // overhang quality
  for (let i = 0; i < ov.length; i++) for (let j = i + 1; j < ov.length; j++) {
    if (ov[i] === ov[j]) warnings.push(`Overhangs ${i + 1} and ${j + 1} are both ${ov[i]}: parts could join in the wrong order.`);
    else if (ov[i] === rc(ov[j])) warnings.push(`Overhangs ${i + 1} (${ov[i]}) and ${j + 1} (${ov[j]}) are reverse complements of each other.`);
    else if (hamming(ov[i], rc(ov[j])) <= 1 || hamming(ov[i], ov[j]) <= 1) warnings.push(`Overhangs ${ov[i]} and ${ov[j]} differ by only one base; they may ligate to the wrong partner. Choose more different ones.`);
  }
  ov.forEach((o, i) => { if (o === rc(o)) warnings.push(`Overhang ${o} is its own reverse complement (palindromic) and can ligate to itself.`); if (/(.)\1\1/.test(o)) warnings.push(`Overhang ${o} has a run of three identical bases.`); void i; });
  // primers and assembled sequence
  const spacer = 'A'.repeat(Math.max(0, en.cut - en.site.length)), padSeq = 'TATATATATAT'.slice(0, pad);
  const oligos: Oligo[] = [], segs: Seg[] = [], junctions: Design['junctions'] = [];
  let seq = '', pos = 0;
  const add = (s: string, label: string, kind: Seg['kind']) => { segs.push({ label, start: pos, end: pos + s.length, kind }); seq += s; pos += s.length; };
  add(ov[0], 'overhang 1', 'overhang');
  parts.forEach((p, i) => {
    const fl = annealLen(p.seq, 'start', target, tmo, 18, 30), rl = annealLen(p.seq, 'end', target, tmo, 18, 30);
    const ft = padSeq + en.site + spacer + ov[i], rt = padSeq + en.site + spacer + rc(ov[i + 1]);
    oligos.push({ name: `F_${p.name}`, seq: ft + p.seq.slice(0, fl), tail: ft.length, tm: tmOf(p.seq.slice(0, fl), tmo), note: `${pad} spare + ${en.name} site + ${spacer.length} spacer + overhang ${ov[i]} + ${fl} annealing` });
    oligos.push({ name: `R_${p.name}`, seq: rt + rc(p.seq.slice(p.seq.length - rl)), tail: rt.length, tm: tmOf(rc(p.seq.slice(p.seq.length - rl)), tmo), note: `${pad} spare + ${en.name} site + ${spacer.length} spacer + overhang ${ov[i + 1]} (reverse complement) + ${rl} annealing` });
    add(p.seq, p.name, 'part'); add(ov[i + 1], `overhang ${i + 2}`, 'overhang');
    junctions.push({ label: `Junction ${i + 1}: ${i ? parts[i - 1].name : (first ? 'vector' : 'start')} | ${p.name}`, at: segs.find((s) => s.label === p.name)!.start, text: '' });
  });
  junctions.push({ label: `Junction ${parts.length + 1}: ${parts[parts.length - 1].name} | ${first ? 'vector' : 'end'}`, at: pos, text: '' });
  for (const j of junctions) j.text = seq.slice(Math.max(0, j.at - 12), j.at) + '|' + seq.slice(j.at, j.at + 12);
  let circular = false;
  if (first) { add(backbone, 'vector backbone', 'vector'); circular = true; }
  // the overhangs of the vector belong to the vector side: show them as overhang segments (already added)
  const remaining = findSites(seq, en, circular);
  if (remaining.length) warnings.push(`The finished construct still has ${remaining.length} ${en.name} site${remaining.length > 1 ? 's' : ''}; it would be re-cut in the one-pot reaction.`);
  const tails = oligos.filter((o) => o.tm).map((o) => o.tm as number);
  if (tails.length && Math.max(...tails) - Math.min(...tails) > 8) warnings.push('The annealing parts of the primers vary by more than 8 °C; the annealing temperature will be a compromise.');
  const facts: [string, string][] = [
    ['Assembled', `${bp(seq.length)}${circular ? ', circular' : ' (insert cassette with its end overhangs)'}`], ['Enzyme', `${en.name} (${en.site}), ${ovLen}-base overhangs`], ['Overhangs in order', ov.join(' – ')],
    ['Parts', String(parts.length)], ...(first ? [['Vector backbone', bp(backbone.length)] as [string, string]] : []),
  ];
  void vecName;
  return { name: 'golden-gate', seq, circular, segs, oligos, warnings, facts, junctions };
}
export { rc, mw };
