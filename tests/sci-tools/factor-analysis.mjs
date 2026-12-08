// #724 Factor analysis: checked against Python factor_analyzer (minres, ml, varimax and promax run to tol 1e-14, KMO, Bartlett) and numpy on
// the page's made-up example (tests/fixtures/factor-analysis.tsv, b2/efa_check.py).
import { readFileSync } from 'node:fs';
import { correlation, eigenSym, kmo, bartlett, efa, parallel, chi2Sf, varimax } from '../../src/lib/sci/efa.ts';

const REF = {"R01": 0.4527940042391893, "eig": [3.1227533028030683, 1.4793048159676523, 0.7614051940575837, 0.6391962477808264, 0.5617748361145724, 0.5423562996074385, 0.4774328145780931, 0.4157764890907665], "kmo": 0.8010877888489352, "kmoItems": [0.8298117506413805, 0.7613515220547437, 0.7875878013114845, 0.7672445251218056, 0.8159225176439678, 0.8122331491923989, 0.8406248478641934, 0.7927465047032223], "bart": [290.3120148098885, 2.0396330134905275e-45], "minres_None": {"L": [[0.6173177961699229, -0.2858867028337213], [0.6030293390376102, -0.4616041270599519], [0.5708974476418526, -0.20464539757866065], [0.5075485928779854, -0.3312798217428737], [0.60657871385095, 0.34922612091330285], [0.6501361531131823, 0.3290974505073293], [0.5314203653095357, 0.25704990806401246], [0.41416157269413123, 0.42839098898077227]], "h2": [0.46281246832522693, 0.5767227538589172, 0.36780363447410985, 0.36735189442641314, 0.48989661962522546, 0.5309821495152313, 0.34848225990143766, 0.3550486477364003], "phi": null}, "minres_varimax": {"L": [[0.6454674950255395, 0.21490505157087814], [0.7554931433349802, 0.07715480693221953], [0.5559842781937724, 0.24225011223002482], [0.5966443900021189, 0.10661785172011466], [0.20236344183619132, 0.6700340715466906], [0.24787745078438977, 0.6852290995775526], [0.2108074408184481, 0.5514004740631024], [0.007988465983220394, 0.595806035675735]], "h2": [0.46281246832522693, 0.5767227538589172, 0.36780363447410985, 0.36735189442641314, 0.48989661962522546, 0.5309821495152313, 0.34848225990143766, 0.3550486477364003], "phi": null}, "minres_promax": {"L": [[0.6496488470289389, 0.06105883208101786], [0.8079947140624663, -0.11998547099001218], [0.5439869487347827, 0.11532509234939649], [0.6256346687074391, -0.04460006857518481], [0.039145244004640076, 0.6807927859458333], [0.08494279804056615, 0.6851436675243993], [0.08079911296177407, 0.5482588226173709], [-0.15389209523864228, 0.6519626565404327]], "h2": [0.46281246832522693, 0.5767227538589172, 0.36780363447410985, 0.36735189442641314, 0.48989661962522546, 0.5309821495152313, 0.34848225990143766, 0.3550486477364003], "phi": [[1.0, 0.466897544453047], [0.466897544453047, 1.0000000000000004]]}, "ml_None": {"L": [[0.6149090423617474, -0.2583185790402285], [0.6118435278534734, -0.44573205717990266], [0.5854852726236636, -0.19375021802138004], [0.5204551945016449, -0.32775881657319195], [0.5940715706743935, 0.3641726130429274], [0.6405493725349156, 0.3431533670892673], [0.5277048181600864, 0.26842050385920896], [0.4051594294727124, 0.4403464427657461]], "h2": [0.444841618655604, 0.5730295693740121, 0.38033215144253796, 0.37829945132520426, 0.48554272317405467, 0.5280577319995755, 0.35052194200140147, 0.3580591529471003], "phi": null}, "ml_varimax": {"L": [[0.6302476584940655, 0.21824185578928662], [0.7530942318685738, 0.07667233725598048], [0.5652328877620707, 0.24666563205012634], [0.6062926306346573, 0.10348283608073063], [0.19912155820863048, 0.6677524453198369], [0.24775639821751247, 0.6831357838247539], [0.21364381306884198, 0.5521578244839126], [0.007624738523081413, 0.5983318613525064]], "h2": [0.444841618655604, 0.5730295693740121, 0.38033215144253796, 0.37829945132520426, 0.48554272317405467, 0.5280577319995755, 0.35052194200140147, 0.3580591529471003], "phi": null}, "ml_promax": {"L": [[0.6321536937598937, 0.06855441574576199], [0.8057155260022107, -0.12027018929303428], [0.553013784917836, 0.11742127144265078], [0.6372383032157751, -0.05096922881213532], [0.03598431341261363, 0.6792583840116458], [0.08516489726094038, 0.682947510968799], [0.08353442333631475, 0.5483701894433631], [-0.15524145769363706, 0.6550140953440211]], "h2": [0.444841618655604, 0.5730295693740121, 0.38033215144253796, 0.37829945132520426, 0.48554272317405467, 0.5280577319995755, 0.35052194200140147, 0.3580591529471003], "phi": [[0.9999999999999999, 0.46754143498404344], [0.46754143498404344, 0.9999999999999998]]}, "ml1": [[-0.6110284412990387], [-0.5604519273264716], [-0.5838779536693087], [-0.4994015521280388], [-0.5827426039329129], [-0.6253918483030046], [-0.5275727319238166], [-0.3972158753540588]], "mlobj": 0.07468175957639644, "mlchi": [10.766620338930487, 13.0, 0.6303613566605447]};

export default async (check, hh) => {
  const rows = readFileSync(new URL('../fixtures/factor-analysis.tsv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t').map(Number));
  const { R, n } = correlation(rows);
  check('efa: correlation', n === 150 && Math.abs(R[0][1] - REF.R01) < 1e-12);
  const ev = eigenSym(R).values;
  check('efa: eigenvalues (numpy)', ev.every((v, i) => Math.abs(v - REF.eig[i]) < 1e-10));
  const k = kmo(R);
  check('efa: KMO overall and per item', Math.abs(k.overall - REF.kmo) < 1e-10 && k.items.every((v, i) => Math.abs(v - REF.kmoItems[i]) < 1e-10));
  const b = bartlett(R, n);
  check('efa: Bartlett', Math.abs(b.chi2 - REF.bart[0]) < 1e-8 && b.df === 28 && Math.abs(b.p / REF.bart[1] - 1) < 1e-6);
  check('efa: chi-square tail', Math.abs(chi2Sf(3.841458820694124, 1) - 0.05) < 1e-12 && Math.abs(chi2Sf(10, 13) - 0.693934367980749) < 1e-10 && Math.abs(chi2Sf(50, 5) / 1.3857973367009573e-09 - 1) < 1e-8);
  // Match columns up to order and sign, then the largest difference.
  const diff = (A, B) => {
    const m = B[0].length; let worst = 0;
    for (let j = 0; j < m; j++) {
      let best = Infinity;
      for (let c = 0; c < m; c++) for (const s of [1, -1]) best = Math.min(best, Math.max(...A.map((r, i) => Math.abs(s * r[c] - B[i][j]))));
      worst = Math.max(worst, best);
    }
    return worst;
  };
  for (const [meth, key] of [['pa', 'minres'], ['ml', 'ml']]) for (const rot of ['none', 'varimax', 'promax']) {
    const ref = REF[`${key}_${rot === 'none' ? 'None' : rot}`], res = efa(R, n, { factors: 2, method: meth, rotation: rot });
    const d = diff(res.loadings, ref.L), dh = Math.max(...res.communalities.map((h, i) => Math.abs(h - ref.h2[i])));
    const dphi = rot === 'promax' ? Math.abs(Math.abs(res.phi[0][1]) - Math.abs(ref.phi[0][1])) : 0;
    check(`efa: ${meth} ${rot} loadings match factor_analyzer ${key} (${d.toExponential(1)})`, d < 2e-5 && dh < 2e-5 && dphi < 2e-5 && res.converged);
  }
  const one = efa(R, n, { factors: 1, method: 'ml', rotation: 'none' });
  check('efa: one-factor ML', diff(one.loadings, REF.ml1) < 2e-4);
  const ml = efa(R, n, { factors: 2, method: 'ml', rotation: 'varimax' }).ml;
  check('efa: ML chi-square (factanal formula, scipy chi2)', Math.abs(ml.objective - REF.mlobj) < 1e-5 && Math.abs(ml.chi2 - REF.mlchi[0]) < 2e-3 && ml.df === REF.mlchi[1] && Math.abs(ml.p - REF.mlchi[2]) < 1e-3);
  const pa = parallel(150, 8, 50, 1), pa2 = parallel(150, 8, 50, 1);
  check('efa: parallel analysis is repeatable and near 1', JSON.stringify(pa) === JSON.stringify(pa2) && pa.mean[0] > 1.1 && pa.mean[0] < 1.5 && pa.mean[7] < 0.9 && pa.p95[0] > pa.mean[0]);
  check('efa: two factors kept by parallel analysis', ev[0] > pa.p95[0] && ev[1] > pa.p95[1] && ev[2] < pa.p95[2]);
  const vm = varimax([[0.8, 0.3], [0.7, 0.4], [0.3, 0.8], [0.2, 0.7]]);
  check('efa: varimax keeps communalities', [[0.8, 0.3], [0.7, 0.4], [0.3, 0.8], [0.2, 0.7]].every((r, i) => Math.abs(r[0] ** 2 + r[1] ** 2 - vm.L[i][0] ** 2 - vm.L[i][1] ** 2) < 1e-12));
  check('efa: too many factors refused', (() => { try { efa(R, n, { factors: 8, method: 'pa', rotation: 'none' }); return false; } catch { return true; } })());

  // --- Congeneric reliability from one-factor loadings: the identity a validation table rests on.
  // Checked against the Generation Z future time perspective scale (SHS Web Conf 224:04003,
  // doi 10.1051/shsconf/202522404003), which prints CR 0.960, AVE 0.573 and alpha 0.843 together.
  {
    const LAM = [0.618, 0.700, 0.781, 0.863, 0.945, 0.777, 0.803, 0.830, 0.856, 0.722, 0.766, 0.810, 0.854, 0.588, 0.628, 0.668, 0.708, 0.748];
    const kk = LAM.length, Sl = LAM.reduce((a, b) => a + b, 0), Ql = LAM.reduce((a, b) => a + b * b, 0), Vl = Sl * Sl + kk - Ql;
    hh.near('efa: congeneric AVE of the reconstructed 18-item scale', Ql / kk, 0.585024, 1e-6);
    hh.near('efa: congeneric CR of the reconstructed 18-item scale', Sl * Sl / Vl, 0.961537, 1e-6);
    hh.near('efa: standardised alpha of the same model', (kk / (kk - 1)) * (1 - kk / Vl), 0.9606843, 1e-6);
    const Rc = Array.from({ length: kk }, (_, i) => Array.from({ length: kk }, (_, j) => (i === j ? 1 : LAM[i] * LAM[j])));
    const f1 = efa(Rc, 352, { factors: 1, method: 'ml', rotation: 'none' });
    const rec = f1.loadings.map((r) => Math.abs(r[0]));
    check('efa: one ml factor recovers the loadings of a one-factor matrix', rec.every((x, i) => Math.abs(x - LAM[i]) < 1e-7) && f1.rmsr < 1e-8 && f1.converged);
    hh.near('efa: AVE from the tool communalities', f1.communalities.reduce((a, b) => a + b, 0) / kk, Ql / kk, 1e-7);
    hh.near('efa: CR from the tool loadings and uniquenesses', (() => { const S2 = rec.reduce((a, b) => a + b, 0) ** 2; return S2 / (S2 + f1.uniqueness.reduce((a, b) => a + b, 0)); })(), Sl * Sl / Vl, 1e-7);
    check('efa: a one-factor matrix explains all of its own common variance', Math.abs(100 * f1.propVar[0] - 58.5024) < 1e-3);

    // CR and AVE alone fix (sum of loadings)^2 = c*k, which bounds k and floors alpha.
    const CR = 0.960, AVE = 0.573, cc = CR * (1 - AVE) / (1 - CR);
    hh.near('efa: CR 0.960 with AVE 0.573 gives S^2 = 10.248 k', cc, 10.248, 1e-12);
    hh.near('efa: Cauchy-Schwarz floor on the item count', cc / AVE, 17.8848167539267, 1e-10);
    const alphaCrAve = (k) => (k / (k - 1)) * (1 - k / (cc * k / CR));
    hh.near('efa: alpha forced at 18 items', alphaCrAve(18), 0.9596363, 1e-6);
    hh.near('efa: alpha forced in the long-scale limit', 1 - CR / cc, 0.9063232, 1e-6);
    check('efa: the forced alpha never reaches the printed 0.843', [18, 20, 30, 60, 200, 2000].every((k) => alphaCrAve(k) > 0.9), 1);
    // The mean inter-item correlation the printed alpha implies, against the one CR and AVE imply.
    const rbarAlpha = 0.843 / (18 - 0.843 * 17);
    hh.near('efa: printed alpha implies a mean inter-item r of 0.2298', rbarAlpha, 0.2297628, 1e-6);
    hh.near('efa: CR and AVE imply a mean inter-item r of 0.5691', (cc * 18 - 18 * AVE) / (18 * 17), 0.5691176, 1e-6);
  }
};
