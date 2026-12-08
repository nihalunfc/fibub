// Maximum-likelihood tree checks against IQ-TREE 2.0.7 (log-likelihoods of 16 DNA models on a fixed tree, model numbers,
// AIC/BIC, tree search under HKY+G4, Poisson protein models). Reference values: phylogenetic-ml.ref.json, made by running
// IQ-TREE on the made-up alignments stored in that file (simulated with HKY85 + gamma on a ten-taxon tree).
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/phylogenetic-ml.ts';
const R = JSON.parse(readFileSync(new URL('./phylogenetic-ml.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const aln = M.parseAlignment(R.fasta), pat = M.patterns(aln), tree = M.parseNewick(R.tree, aln.names);
check(aln.type === 'dna' && aln.names.length === 10 && aln.len === 400 && pat.P < 400, `reads the FASTA alignment (10 taxa, 400 sites, ${pat.P} distinct patterns)`);
const fam = { JC: 'JC', K80: 'K80', HKY: 'HKY', GTR: 'GTR' };
const fits = {};
for (const [key, ref] of Object.entries(R.dna)) { const m = key.match(/^(JC|K80|HKY|GTR)(\+I)?(\+G4)?$/); fits[key] = M.fitModel(pat, 'dna', { family: fam[m[1]], inv: !!m[2], gamma: !!m[3] }, tree, undefined, true); }
const group = (f) => Object.keys(R.dna).filter(f);
const maxd = (keys) => Math.max(...keys.map((k) => Math.abs(fits[k].lnl - R.dna[k].lnl)));
const plain = group((k) => !k.includes('+')), g = group((k) => k.endsWith('+G4') && !k.includes('+I')), iv = group((k) => k.includes('+I') && !k.includes('G4')), ig = group((k) => k.includes('+I+G4'));
check(maxd(plain) < 0.005, `JC, K80, HKY, GTR on the fixed tree: log-likelihoods equal IQ-TREE (max diff ${maxd(plain).toFixed(4)})`);
check(maxd(g) < 0.01, `+G4 models: log-likelihoods equal IQ-TREE (max diff ${maxd(g).toFixed(4)}); the discrete gamma uses the mean-rate method`);
check(maxd(iv) < 0.01, `+I models: log-likelihoods equal IQ-TREE (max diff ${maxd(iv).toFixed(4)})`);
check(maxd(ig) < 0.03, `+I+G4 models (a flat ridge): log-likelihoods within 0.03 of IQ-TREE (max diff ${maxd(ig).toFixed(4)})`);
check(Object.keys(R.dna).every((k) => fits[k].lnl > R.dna[k].lnl - 0.03), 'no model is worse than IQ-TREE by more than 0.03 ln L (the optimiser finds the same maximum)');
{ const h = fits['HKY+G4'], r = R.dna['HKY+G4']; check(Math.abs(h.par.kappa - r.rates['A-G'] / r.rates['A-C']) / h.par.kappa < 0.01 && Math.abs(h.par.alpha - r.alpha) / r.alpha < 0.01, `HKY+G4: kappa ${h.par.kappa.toFixed(3)} and alpha ${h.par.alpha.toFixed(3)} equal IQ-TREE (${(r.rates['A-G'] / r.rates['A-C']).toFixed(3)}, ${r.alpha})`); }
{ const h = fits['GTR+G4'], r = R.dna['GTR+G4']; const ratio = (a, b) => Math.abs(a - b) / b; check(ratio(h.par.rates[1], r.rates['A-G'] / r.rates['G-T']) < 0.04 && ratio(h.par.rates[4], r.rates['C-T'] / r.rates['G-T']) < 0.04 && ratio(h.par.alpha, r.alpha) < 0.03, 'GTR+G4: exchangeabilities (A-G, C-T relative to G-T) and alpha within 4 % of IQ-TREE'); }
{ const h = fits['K80+I'], r = R.dna['K80+I']; check(Math.abs(h.par.pinv - r.pinv) < 0.005, `K80+I: proportion of invariant sites ${h.par.pinv.toFixed(3)} equals IQ-TREE (${r.pinv})`); }
check(Object.keys(R.dna).every((k) => fits[k].k === R.dna[k].k && Math.abs(fits[k].aic - R.dna[k].aic) < 0.1 && Math.abs(fits[k].bic - R.dna[k].bic) < 0.1 + (k.includes('+I+G4') ? 0.1 : 0)), 'number of free parameters, AIC and BIC equal IQ-TREE for all 16 models');
{ const order = (key) => Object.keys(R.dna).sort((a, b) => R.dna[a][key] - R.dna[b][key]).slice(0, 4).join(); check(Object.keys(fits).sort((a, b) => fits[a].bic - fits[b].bic).slice(0, 4).join() === order('bic'), 'the four best models by BIC are the same four, in the same order, as IQ-TREE'); }
{ const t0 = Date.now(), r = M.searchTree(pat, 'dna', { family: 'HKY', inv: false, gamma: true }), ref = M.parseNewick(R.search.tree, aln.names);
  const a = [...M.splitsOf(r.tree).keys()].sort().join('|'), b = [...M.splitsOf(ref).keys()].sort().join('|');
  check(a === b && Math.abs(r.lnl - R.search.lnl) < 0.01, `tree search from the neighbour-joining start finds IQ-TREE's tree and ln L ${r.lnl.toFixed(3)} (IQ-TREE ${R.search.lnl}) in ${Date.now() - t0} ms`);
  // bootstrap
  const reps = Array.from({ length: 30 }, (_, i) => M.bootstrapReplicate(aln, r.spec, r.par, 500 + i, 'ml')), again = M.bootstrapReplicate(aln, r.spec, r.par, 500, 'ml');
  const sup = M.supportFrom(r.tree, reps);
  check(reps[0].join() === again.join() && [...sup.values()].every((v) => v >= 0 && v <= 100) && Math.max(...sup.values()) === 100, 'bootstrap is repeatable with a seed; support values lie in 0 to 100 and the true clades reach 100');
  const njReps = Array.from({ length: 30 }, (_, i) => M.bootstrapReplicate(aln, r.spec, r.par, 500 + i, 'nj')); const sNj = M.supportFrom(r.tree, njReps);
  check([...sNj.values()].filter((v) => v >= 90).length >= sNj.size - 2, 'distance (NJ) bootstrap also supports the well-resolved clades');
  const root = M.rootTree(r.tree, aln.names, 'midpoint', sup), nw = M.newick(root), back = M.parseNewick(nw.replace(/\)\d+/g, ')'), aln.names);
  check([...M.splitsOf(back).keys()].sort().join('|') === a && (nw.match(/\(/g) ?? []).length === 9, 'Newick export with support values, rooted at the midpoint, parses back to the same tree'); }
// protein
{ const pa = M.parseAlignment(R.prot.fasta), pp = M.patterns(pa), pt = M.parseNewick(R.prot.tree, pa.names); let ok = true, msg = [];
  for (const key of ['POISSON', 'POISSON+G4', 'POISSON+F', 'POISSON+I']) { const r = R.prot[key], f = M.fitModel(pp, 'protein', { family: key.startsWith('POISSON+F') ? 'POISSON+F' : 'POISSON', gamma: key.endsWith('G4'), inv: key.endsWith('+I') }, pt, undefined, true); const d = Math.abs(f.lnl - r.lnl); msg.push(`${key} ${d.toFixed(3)}`); ok = ok && pa.type === 'protein' && d < 0.05; }
  check(ok, `protein alignment: Poisson, +G4, +F and +I log-likelihoods equal IQ-TREE (diffs ${msg.join(', ')})`); }
// parsing and edge cases
{ const ph = ' 4 12\nA  ACGTACGTAC GT\nB  ACGTACGTAC GA\nC  ACCTACGTAC GA\nD  ACCTACGAAC GA\n'; const x = M.parseAlignment(ph); check(x.names.join() === 'A,B,C,D' && x.len === 12 && x.type === 'dna', 'reads a sequential PHYLIP alignment'); }
{ const il = ' 4 20\nA  ACGTACGTAC\nB  ACGTACGTAC\nC  ACCTACGTAC\nD  ACCTACGAAC\n\nGTGTACGTAC\nGTGTACGTAC\nGTGTACGTAA\nGTGTACGTAA\n'; const x = M.parseAlignment(il); check(x.len === 20 && x.seqs[3].endsWith('GTGTACGTAA'), 'reads an interleaved PHYLIP alignment'); }
for (const [txt, re, what] of [['>a\nACGTACGTACGT\n>b\nACGTACGTACGT\n>c\nACGTACGTACGT\n', /at least 4 taxa/, 'fewer than 4 taxa'], ['>a\nACGTACGTACGT\n>b\nACGTACGTAC\n>c\nACGTACGTACGT\n>d\nACGTACGTACGT\n', /different lengths/, 'unequal lengths'], ['>a\nACGTACGTACGT\n>a\nACGTACGTACGT\n>c\nACGTACGTACGT\n>d\nACGTACGTACGT\n', /appears twice/, 'duplicate names'], ['hello', /not FASTA/, 'neither FASTA nor PHYLIP']]) { let m = ''; try { M.parseAlignment(txt); } catch (e) { m = e.message; } check(re.test(m), `edge case: ${what} gives a friendly message`); }
{ const ident = M.parseAlignment('>a\nACGTACGTACGTACGT\n>b\nACGTACGTACGTACGT\n>c\nACGTACGTACGTACGT\n>d\nACGTACGTACGTACGT\n'), r = M.searchTree(M.patterns(ident), 'dna', { family: 'JC', inv: false, gamma: false }); check(Number.isFinite(r.lnl) && r.lnl > -50, `edge case: identical sequences give a finite likelihood (${r.lnl.toFixed(3)})`); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
