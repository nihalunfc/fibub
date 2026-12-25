// Guide RNA finder: protospacers for Cas9-type (PAM after the guide) and Cas12a-type (PAM before the guide) nucleases in a
// pasted sequence, with cut site, GC, poly-T and hairpin filters, a rule-of-thumb activity estimate, and a count of
// mismatch-tolerant off-target sites inside the pasted sequence only, scored with the Hsu 2013 position weights (the
// weights behind the MIT specificity score). No genome is searched. No DOM.
import { rc, hairpin } from './primer.ts';

export type Nuclease = { id: string; name: string; pam: string; side: 'after' | 'before'; guideLen: number; cut: number; cut2?: number; note: string; scored: boolean };
/** cut = bases of the guide on the PAM-distal side of the cut (for 'after' nucleases cut sits 3 bp from the PAM); for 'before' nucleases bases from the PAM to the cut on the PAM strand. */
export const NUCLEASES: Nuclease[] = [
  { id: 'spcas9', name: 'SpCas9 (NGG)', pam: 'NGG', side: 'after', guideLen: 20, cut: 17, note: 'Streptococcus pyogenes Cas9: 20-base guide, PAM NGG after it, blunt cut 3 bases from the PAM.', scored: true },
  { id: 'spcas9-nag', name: 'SpCas9 (NAG, weak PAM)', pam: 'NAG', side: 'after', guideLen: 20, cut: 17, note: 'The weaker alternative SpCas9 PAM; activity is typically several-fold lower than NGG.', scored: true },
  { id: 'spcas9-ng', name: 'SpCas9-NG (NG)', pam: 'NG', side: 'after', guideLen: 20, cut: 17, note: 'Engineered SpCas9 variant that needs only NG.', scored: true },
  { id: 'sacas9', name: 'SaCas9 (NNGRRT)', pam: 'NNGRRT', side: 'after', guideLen: 21, cut: 18, note: 'Staphylococcus aureus Cas9: 21 to 23 base guide (21 used here), PAM NNGRRT, cut 3 bases from the PAM.', scored: false },
  { id: 'cas12a', name: 'Cas12a / Cpf1 (TTTV)', pam: 'TTTV', side: 'before', guideLen: 23, cut: 18, cut2: 23, note: 'PAM TTTV comes before a 23-base guide. The PAM strand is cut after base 18, the other strand after base 23, leaving a staggered end.', scored: false },
  { id: 'custom', name: 'Custom PAM', pam: 'NGG', side: 'after', guideLen: 20, cut: 17, note: 'Type your own PAM (IUPAC letters) and guide length.', scored: false },
];
const IUP: Record<string, string> = { A: 'A', C: 'C', G: 'G', T: 'T', R: 'AG', Y: 'CT', S: 'CG', W: 'AT', K: 'GT', M: 'AC', B: 'CGT', D: 'AGT', H: 'ACT', V: 'ACG', N: 'ACGT' };
const pamOk = (p: string, pam: string) => { if (p.length !== pam.length) return false; for (let i = 0; i < pam.length; i++) if (!(IUP[pam[i]] ?? '').includes(p[i])) return false; return true; };

/** Hsu et al. (2013) position weights for mismatches, position 1 = PAM-distal base, position 20 = next to the PAM. */
export const HSU = [0, 0, 0.014, 0, 0, 0.395, 0.317, 0, 0.389, 0.079, 0.445, 0.508, 0.613, 0.851, 0.732, 0.828, 0.615, 0.804, 0.685, 0.583];
/** MIT-style hit score (0 to 1) for a guide against a site: 1 means a perfect site. Only the 20 PAM-proximal bases count. */
export function hitScore(guide: string, site: string) {
  const L = guide.length, off = L - 20; // use the last 20 bases
  const mm: number[] = [];
  for (let i = Math.max(0, off); i < L; i++) if (guide[i] !== site[i]) mm.push(i - off);
  if (!mm.length) return 1;
  let s = 1; for (const p of mm) s *= 1 - HSU[p];
  let d = 19; if (mm.length > 1) { let sum = 0; for (let i = 1; i < mm.length; i++) sum += mm[i] - mm[i - 1]; d = sum / (mm.length - 1); }
  s *= 1 / (((19 - d) / 19) * 4 + 1);
  s *= 1 / (mm.length * mm.length);
  return s;
}

export type Guide = {
  id: number; strand: '+' | '−'; /** 1-based, on the top strand, first and last base of the protospacer */ start: number; end: number;
  guide: string; pam: string; /** 1-based number of bases before the cut on the top strand */ cut: number; cut2?: number;
  gc: number; polyT: boolean; gggg: boolean; hairpinStem: number; activity: number; reasons: string[];
  offTargets: number; offList: { pos: number; strand: '+' | '−'; mm: number; site: string; pam: string; score: number }[]; specificity: number; flags: string[]; ok: boolean; editDist?: number;
};
export type Opts = { nuclease: Nuclease; pam: string; guideLen: number; side: 'after' | 'before'; cut: number; cut2?: number; minGC: number; maxGC: number; noPolyT: boolean; maxHairpin: number; maxMM: number; regionStart?: number; regionEnd?: number; edit?: number; offTargets: boolean };

export function activityEstimate(g: string, scored: boolean): { score: number; reasons: string[] } {
  if (!scored) return { score: NaN, reasons: [] };
  const L = g.length, gc = (100 * (g.match(/[GC]/g) ?? []).length) / L, r: string[] = []; let s = 50;
  const add = (pts: number, why: string) => { s += pts; r.push(`${pts > 0 ? '+' : '−'}${Math.abs(pts)}: ${why}`); };
  if (gc >= 40 && gc <= 70) add(20, `GC ${gc.toFixed(0)} % is in the 40 to 70 % range that works best`);
  else if (gc >= 30 && gc <= 80) add(6, `GC ${gc.toFixed(0)} % is a little outside the best range`);
  else add(-18, `GC ${gc.toFixed(0)} % is far from the best range`);
  const last = g[L - 1];
  if (last === 'G') add(10, 'G next to the PAM is favoured');
  else if (last === 'T') add(-5, 'T next to the PAM is disfavoured');
  const seed = g.slice(L - 4), sg = (seed.match(/[GC]/g) ?? []).length;
  if (sg >= 2 && sg <= 3) add(6, 'the 4 bases next to the PAM are mixed G/C and A/T');
  if (/TTTT/.test(g)) add(-25, 'TTTT stops transcription from a U6 promoter');
  if (/GGGG/.test(g)) add(-15, 'GGGG runs fold and cut poorly');
  if (/(.)\1\1\1\1/.test(g)) add(-6, 'a run of five or more identical bases');
  const hp = hairpin(g, 3).stem; if (hp >= 5) add(-10, `a stem of ${hp} bases can fold the guide on itself`);
  if (g[0] === 'G') add(3, 'starts with G, as a U6 promoter likes');
  return { score: Math.max(0, Math.min(100, s)), reasons: r };
}

export function findGuides(seqIn: string, o: Opts): Guide[] {
  const seq = seqIn.toUpperCase().replace(/U/g, 'T').replace(/[^ACGT]/g, 'N'), n = seq.length, L = o.guideLen, P = o.pam.length;
  const rcSeq = rc(seq).replace(/[^ACGT]/g, 'N');
  type Raw = { strand: '+' | '−'; s: number; guide: string; pam: string };
  const raws: Raw[] = [];
  const scan = (s: string, strand: '+' | '−') => {
    for (let i = 0; i + L + P <= n; i++) {
      let g: string, p: string;
      if (o.side === 'after') { g = s.slice(i, i + L); p = s.slice(i + L, i + L + P); } else { p = s.slice(i, i + P); g = s.slice(i + P, i + P + L); }
      if (g.includes('N') || p.includes('N') || !pamOk(p, o.pam)) continue;
      raws.push({ strand, s: i, guide: g, pam: p });
    }
  };
  scan(seq, '+'); scan(rcSeq, '−');
  const out: Guide[] = [];
  for (const r of raws) {
    // coordinates on the top strand, 1-based inclusive
    const gStart0 = o.side === 'after' ? r.s : r.s + P;
    let start: number, end: number, cut: number, cut2: number | undefined;
    if (r.strand === '+') {
      start = gStart0 + 1; end = gStart0 + L;
      if (o.side === 'after') cut = gStart0 + o.cut; else { cut = gStart0 + o.cut; cut2 = o.cut2 != null ? gStart0 + o.cut2 : undefined; }
    } else {
      start = n - (gStart0 + L) + 1; end = n - gStart0;
      const c = (k: number) => n - (gStart0 + k); // k bases of the guide, counted from its own 5' end, mapped to bases before the cut on the top strand
      cut = c(o.cut); cut2 = o.cut2 != null && o.side === 'before' ? c(o.cut2) : undefined;
    }
    if (o.regionStart && o.regionEnd && (cut < o.regionStart - 1 || cut > o.regionEnd)) continue;
    const g = r.guide, gc = (100 * (g.match(/[GC]/g) ?? []).length) / L;
    const polyT = /TTTT/.test(g), hp = hairpin(g, 3).stem, gggg = /GGGG/.test(g);
    const flags: string[] = [];
    if (gc < o.minGC) flags.push(`GC ${gc.toFixed(0)} % is below ${o.minGC} %`);
    if (gc > o.maxGC) flags.push(`GC ${gc.toFixed(0)} % is above ${o.maxGC} %`);
    if (o.noPolyT && polyT) flags.push('contains TTTT (stops U6 transcription)');
    if (hp > o.maxHairpin) flags.push(`self-complementary stem of ${hp} bases`);
    const act = activityEstimate(g, o.nuclease.scored);
    out.push({ id: 0, strand: r.strand, start, end, guide: g, pam: r.pam, cut, cut2, gc, polyT, gggg, hairpinStem: hp, activity: act.score, reasons: act.reasons, offTargets: 0, offList: [], specificity: 100, flags, ok: !flags.length, editDist: o.edit ? Math.abs(cut - o.edit) : undefined });
  }
  out.sort((a, b) => a.start - b.start || (a.strand < b.strand ? -1 : 1));
  out.forEach((g, i) => (g.id = i + 1));
  // off-targets inside the pasted sequence (same PAM, up to maxMM mismatches over the 20 PAM-proximal bases)
  if (o.offTargets && o.nuclease.scored !== undefined) {
    const sites = raws; // every window with a valid PAM on both strands
    const W = Math.min(20, L), off0 = L - W;
    // For 'before' nucleases the PAM-proximal end is the start of the guide, so compare reversed
    const key = (g: string) => (o.side === 'after' ? g : g.split('').reverse().join(''));
    const sk = sites.map((s) => key(s.guide));
    for (const g of out) {
      const gk = key(g.guide), self = sites.findIndex((s) => s.guide === g.guide && s.strand === g.strand && (s.strand === '+' ? s.s : s.s) === (g.strand === '+' ? (o.side === 'after' ? g.start - 1 : g.start - 1 - P) : (o.side === 'after' ? n - g.end : n - g.end - P)));
      for (let j = 0; j < sites.length; j++) {
        if (j === self) continue;
        const k = sk[j]; let mm = 0;
        for (let i = off0; i < L; i++) if (gk[i] !== k[i] && ++mm > o.maxMM) break;
        // for exact duplicates (mm = 0) elsewhere count them as perfect repeats
        if (mm > o.maxMM) continue;
        const sc = hitScore(gk, k);
        const st = sites[j];
        const gs0 = o.side === 'after' ? st.s : st.s + P;
        const pos = st.strand === '+' ? gs0 + 1 : n - (gs0 + L) + 1;
        g.offList.push({ pos, strand: st.strand, mm, site: st.guide, pam: st.pam, score: sc });
      }
      g.offList.sort((a, b) => b.score - a.score);
      g.offTargets = g.offList.length;
      const total = g.offList.reduce((a, x) => a + x.score, 0);
      g.specificity = (100 * 100) / (100 + 100 * total);
      if (g.offList.some((x) => x.mm === 0)) { g.flags.push('an identical site elsewhere in the sequence'); g.ok = false; }
    }
  }
  return out;
}

/** Plain-letter or FASTA first record, A/C/G/T/N kept (others dropped). */
export function readSeq(text: string) {
  let name = 'sequence', body = text;
  const m = text.match(/^\s*>([^\n\r]*)/);
  if (m) { name = m[1].trim() || name; body = text.replace(/^\s*>[^\n]*\n?/, ''); const nx = body.search(/\n\s*>/); if (nx >= 0) body = body.slice(0, nx); }
  const up = body.toUpperCase().replace(/U/g, 'T').replace(/[\s\d]/g, '');
  const seq = up.replace(/[^ACGTN]/g, '');
  return { name, seq, dropped: up.length - seq.length };
}
export { rc };
