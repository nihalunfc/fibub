// Breast cancer scores and rules in src/lib/sci/breast.ts (#T2227-#T2231), pinned to the published definitions.
import { npi, cts5, nottinghamGrade, her2, subtype, tCategory, pnCategory, anatomicStage, erStatus } from '../../src/lib/sci/breast.ts';

export default async (check, h) => {
  // NPI = 0.2 x size (cm) + grade + node score (Haybittle 1982); groups 2.4 / 3.4 / 4.4 / 5.4 (Blamey 2007).
  h.near('npi: 15 mm, grade 2, 0 nodes', npi(15, 2, 0).score, 3.3, 1e-12);
  check('npi: 3.3 is the good group', npi(15, 2, 0).group.id === 'GPG');
  check('npi: 2.4 exactly is excellent', npi(20, 1, 0).group.id === 'EPG');
  check('npi: 6.5 is poor', npi(25, 3, 5).group.id === 'PPG');
  // CTS5 (Dowsett et al. 2018): their worked example, 54 years, 12 mm, node negative, grade 2 -> 2.61, about 3 %.
  const c = cts5(54, 12, 2, 0);
  h.near('cts5: paper example score', c.score, 2.61, 0.005);
  h.near('cts5: paper example risk', c.risk, 0.03, 0.002);
  h.near('cts5: 3.13 cut-off is about 5 %', 1 - 0.99777 ** Math.exp(3.13), 0.05, 0.002);
  // Size is capped at 30 mm: a 100 mm tumour scores the same as a 30 mm one, never lower than a small one.
  h.near('cts5: size cap', cts5(60, 100, 3, 4).score, cts5(60, 30, 3, 4).score, 1e-12);
  check('cts5: large tumour never scores below a small one', cts5(60, 100, 3, 4).score > cts5(60, 15, 3, 4).score);
  check('cts5: capped flag', cts5(60, 100, 3, 4).capped && !cts5(60, 30, 3, 4).capped);
  // Nottingham grade (Elston and Ellis 1991): 3-5 grade 1, 6-7 grade 2, 8-9 grade 3.
  check('grade: score bands', nottinghamGrade(1, 2, 2).grade === 1 && nottinghamGrade(2, 2, 2).grade === 2 && nottinghamGrade(3, 3, 2).grade === 3);
  // ER low positive 1-10 % (ASCO/CAP 2020).
  check('er: low positive band', erStatus(0.5) === 'negative' && erStatus(5) === 'low' && erStatus(11) === 'positive');
  // HER2 (ASCO/CAP 2018): IHC 3+ positive; ISH group 1 positive; group 3 with IHC 2+ positive; group 4 negative; IHC 1+ is HER2-low.
  check('her2: IHC 3+', her2('3+').status === 'positive');
  check('her2: IHC 2+ alone', her2('2+').status === 'equivocal');
  check('her2: ISH group 1', her2('2+', { ratio: 2.3, copies: 5 }).status === 'positive');
  check('her2: ISH group 3 with IHC 2+', her2('2+', { ratio: 1.5, copies: 6.5 }).status === 'positive');
  check('her2: ISH group 3 with IHC 1+', her2('1+', { ratio: 1.5, copies: 6.5 }).status === 'negative');
  check('her2: group 4 with IHC 2+ is HER2-low', her2('2+', { ratio: 1.4, copies: 4.5 }).low === 'HER2-low');
  check('her2: low and zero', her2('1+').low === 'HER2-low' && her2('0').low === 'HER2-0');
  check('subtype: St Gallen surrogates', subtype(90, 50, 'negative', 10).id === 'luma' && subtype(90, 5, 'negative', 10).id === 'lumb' && subtype(0, 0, 'negative', 40).id === 'tn');
  // AJCC 8 T: rounding to whole mm, 1.0-1.5 mm rounds up to 2 (T1a), bands 1/5/10/20/50 mm.
  check('T: size bands and rounding', tCategory(1) === 'T1mi' && tCategory(1.2) === 'T1a' && tCategory(5.4) === 'T1a' && tCategory(5.6) === 'T1b' && tCategory(20.4) === 'T1c' && tCategory(51) === 'T3');
  // AJCC 8 pN.
  const N = (ax, mm, im = 'none', infra = false, supra = false) => pnCategory({ axillary: ax, largestMm: mm, internalMammary: im, infraclavicular: infra, supraclavicular: supra }).sub;
  check('pN: N0 and isolated tumour cells', N(0, 0) === 'pN0' && N(0, 0.1) === 'pN0(i+)');
  check('pN: nodes with only isolated tumour cells are not positive', N(2, 0.1) === 'pN0(i+)');
  check('pN: micrometastases only is pN1mi whatever the count', N(2, 1.5) === 'pN1mi' && N(5, 1.5) === 'pN1mi' && N(12, 1.8) === 'pN1mi');
  check('pN1a/b/c', N(2, 5) === 'pN1a' && N(0, 0, 'sentinel') === 'pN1b' && N(2, 5, 'sentinel') === 'pN1c');
  check('pN2a/b', N(5, 5) === 'pN2a' && N(0, 0, 'clinical') === 'pN2b');
  check('pN3a/b/c', N(12, 0) === 'pN3a' && N(2, 5, 'clinical') === 'pN3b' && N(5, 5, 'sentinel') === 'pN3b' && N(0, 0, 'none', false, true) === 'pN3c');
  // AJCC 8 anatomic stage groups.
  const S = [['Tis', 'N0', '0'], ['T1c', 'N0', 'IA'], ['T0', 'N1mi', 'IB'], ['T1a', 'N1mi', 'IB'], ['T0', 'N1', 'IIA'], ['T1c', 'N1', 'IIA'], ['T2', 'N0', 'IIA'], ['T2', 'N1', 'IIB'], ['T3', 'N0', 'IIB'], ['T0', 'N2', 'IIIA'], ['T2', 'N2', 'IIIA'], ['T3', 'N1', 'IIIA'], ['T4b', 'N0', 'IIIB'], ['T4d', 'N2', 'IIIB'], ['T1c', 'N3', 'IIIC'], ['T4a', 'N3', 'IIIC']];
  check('stage: AJCC 8 anatomic table', S.every(([t, n, g]) => anatomicStage(t, n, false) === g));
  check('stage: M1 is IV', anatomicStage('T1c', 'N0', true) === 'IV');
};
