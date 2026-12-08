// #T1290 PRISMA 2020 flow diagram: the box arithmetic, the warnings, and the counts of a published
// systematic review (SHS Web Conf 243:02016, doi 10.1051/shsconf/202624302016).
import { compute, emptyModel, exampleModel, layout, toSvg, approxMeasure } from '../../src/lib/sci/prisma-flow-diagram.ts';
import { fisherExact } from '../../src/lib/sci/crosstab.ts';

export default async (check, h) => {
  // --- the module's own example: 412 + 530 + 388 + 64 records, 421 + 35 + 10 removed, and so on down.
  const ex = compute(exampleModel());
  check('prisma: example identified 1394', ex.idDb === 1330 && ex.idReg === 64 && ex.identified === 1394);
  check('prisma: example removed 466 and screened 928', ex.removed === 466 && ex.screened === 928);
  check('prisma: example sought 58, assessed 54, 36 reasons, 18 reports', ex.sought === 58 && ex.assessed === 54 && ex.reasonsTotal === 36 && ex.includedReports === 18);
  check('prisma: example has no warnings', ex.warnings.length === 0);

  const base = { ...emptyModel(), variant: 'db', registers: [], otherSources: [], duplicates: null, automation: null, otherRemoved: null, notRetrieved: null };
  // --- the whole review: 93 Scopus + 100 Google Scholar, 160 excluded on title and abstract,
  // 14 + 2 excluded at full text, 17 articles included. No duplicate stage is reported.
  const whole = compute({
    ...base,
    databases: [{ name: 'Scopus', n: 93 }, { name: 'Google Scholar', n: 100 }],
    screenExcluded: 160,
    reasons: [{ name: 'Not aligned with the research variables', n: 14 }, { name: 'Elementary-school population', n: 2 }],
    studies: 17,
  });
  check('prisma: review identified 193 with nothing removed before screening', whole.identified === 193 && whole.removed === 0 && whole.screened === 193);
  check('prisma: review 33 sought and assessed, 16 reasons, 17 reports', whole.sought === 33 && whole.assessed === 33 && whole.reasonsTotal === 16 && whole.includedReports === 17 && whole.totalReports === 17);
  check('prisma: review flow raises no warning', whole.warnings.length === 0);

  // --- each database as its own review; the two must close alone and add to the combined figures.
  const one = (n, tx, ft) => compute({ ...base, databases: [{ name: 'd', n }], screenExcluded: tx, reasons: [{ name: 'r', n: ft }], studies: n === 93 ? 6 : 11 });
  const sc = one(93, 73, 14), gs = one(100, 87, 2);
  check('prisma: Scopus stream 93 -> 20 -> 6', sc.screened === 93 && sc.sought === 20 && sc.includedReports === 6 && sc.warnings.length === 0);
  check('prisma: Google Scholar stream 100 -> 13 -> 11', gs.screened === 100 && gs.sought === 13 && gs.includedReports === 11 && gs.warnings.length === 0);
  check('prisma: the two streams add to the combined flow', sc.includedReports + gs.includedReports === whole.includedReports && sc.sought + gs.sought === whole.sought);

  // --- the warnings must fire when a flow does not close.
  const w = (over) => compute({ ...base, databases: [{ name: 'd', n: 93 }], screenExcluded: over, reasons: [{ name: 'r', n: 14 }], studies: 6 }).warnings;
  check('prisma: more excluded than screened warns', w(120).some((s) => s.includes('more than the records screened')));
  const tooManyReasons = compute({ ...base, databases: [{ name: 'd', n: 93 }], screenExcluded: 73, reasons: [{ name: 'r', n: 25 }], studies: 1 }).warnings;
  check('prisma: more reasons than reports assessed warns', tooManyReasons.some((s) => s.includes('more than the reports assessed')));
  const tooManyStudies = compute({
    ...base, databases: [{ name: 'Scopus', n: 93 }, { name: 'Google Scholar', n: 100 }],
    screenExcluded: 161, reasons: [{ name: 'a', n: 14 }, { name: 'b', n: 2 }], studies: 17,
  });
  check('prisma: 17 studies from 16 reports warns', tooManyStudies.includedReports === 16 && tooManyStudies.warnings.some((s) => s.includes('at least one report')));
  check('prisma: a missing study count warns', compute({ ...base, databases: [{ name: 'd', n: 10 }], reasons: [], studies: null }).warnings.some((s) => s.includes('number of studies')));

  // --- drawing: the layout must place a box for every stage and the SVG must carry them.
  const L = layout({ ...base, databases: [{ name: 'Scopus', n: 93 }, { name: 'Google Scholar', n: 100 }], screenExcluded: 160, reasons: [{ name: 'a', n: 14 }, { name: 'b', n: 2 }], studies: 17 }, whole, approxMeasure);
  check('prisma: layout draws 12 boxes and a positive canvas', L.shapes.filter((s) => s.k === 'rect').length === 12 && L.w > 0 && L.h > 0);
  const svg = toSvg(L);
  check('prisma: svg carries the identified and included counts', svg.includes('193') && svg.includes('17'));

  // --- the two-database comparison quoted in the article.
  h.near('prisma: title/abstract exclusion rates do not differ (Fisher)', fisherExact([[73, 20], [87, 13]]).p, 0.1294439995, 1e-8);
  h.near('prisma: full-text exclusion rates do differ (Fisher)', fisherExact([[14, 6], [2, 11]]).p, 0.0038593606, 1e-9);
  h.near('prisma: full-text odds ratio', fisherExact([[14, 6], [2, 11]]).oddsRatio, 12.833333333333334, 1e-12);
  h.near('prisma: overall yield 17 of 193 is 8.808 %', 100 * whole.includedReports / whole.identified, 8.8082902, 1e-6);
};
