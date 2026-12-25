// #168 Restriction digest simulator: a typed-in enzyme with wobble positions and an internal blunt cut.
// Added with the blog article on the quail COX1 BsaBI PCR-RFLP test
// (src/blog/discoveries/quail-coi-bsabi-rflp-637-213-fragment-coordinate-audit.md): BsaBI is GATNN^NNATC, so the
// cut falls halfway through a 10-base site, the site is its own reverse complement, and only the six specified
// bases matter. The 850 bp amplicon is made up; the geometry (site at 633-642, cut at 637, fragments 637 + 213)
// is the geometry the paper reports.
import { parseEnzyme, cuts, fragments, rcSite } from '../../src/lib/sci/digest.ts';

export default async (check) => {
  const e = parseEnzyme('BsaBI GATNN^NNATC');
  check('digest: BsaBI reads as a 10-base site cut after base 5 on both strands (blunt)', e !== null && e.name === 'BsaBI' && e.site === 'GATNNNNATC' && e.cut === 5 && e.bottom === 5);
  check('digest: GATNNNNATC is its own reverse complement, so it is found once per position', rcSite(e.site) === e.site);

  // A made-up 850-base amplicon with one site on bases 633 to 642, so the cut lands after base 637.
  const SITE_START = 633, CUT = 637, L = 850;
  let s = 20250604 >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const B = 'ACGT', build = () => {
    let q = ''; for (let i = 0; i < L; i++) q += B[Math.floor(rnd() * 4)];
    const core = 'GAT' + q.slice(SITE_START + 2, SITE_START + 6) + 'ATC';
    return q.slice(0, SITE_START - 1) + core + q.slice(SITE_START + 9);
  };
  let seq = build(), tries = 1;
  while (cuts(seq, e, false).length !== 1 && tries < 50) { seq = build(); tries++; }
  const c = cuts(seq, e, false), fr = fragments(L, c.map((pos) => ({ pos, enz: 'BsaBI' })), false);
  check(`digest: one BsaBI cut at ${c.join()} in the 850-base amplicon (found in ${tries} tries)`, seq.length === L && c.length === 1 && c[0] === CUT);
  check(`digest: fragments ${fr.map((f) => f.size).join(' + ')} = 850`, fr.length === 2 && fr[0].size === 637 && fr[1].size === 213 && fr[0].size + fr[1].size === L);

  // The diagnostic base is site position 9 (amplicon base 641): T in one species, C in the other.
  const at = SITE_START + 8;
  check('digest: changing site position 9 from T to C leaves no cut and one 850-base fragment', seq[at - 1] === 'T' && cuts(seq.slice(0, at - 1) + 'C' + seq.slice(at), e, false).length === 0);

  // Of the 30 single-base variants of the site, exactly the 18 at the six specified bases abolish the cut.
  let killed = 0, survived = 0, killedAtN = 0;
  for (let i = 0; i < 10; i++) {
    const p = SITE_START + i;
    for (const nb of B) {
      if (nb === seq[p - 1]) continue;
      const gone = cuts(seq.slice(0, p - 1) + nb + seq.slice(p), e, false).length === 0;
      if (gone) { killed++; if (e.site[i] === 'N') killedAtN++; } else survived++;
    }
  }
  check(`digest: ${killed} of 30 single-base changes in GATNNNNATC abolish the cut, all six specified bases and none of the four N positions`, killed === 18 && survived === 12 && killedAtN === 0);
};
