// #T1649 Reporting checklist: the six guideline item lists, and the progress counter's N/A rule.
// Added 2026-12-08 with src/blog/discoveries/consort-audit-nutrition-trials-mild-cognitive-impairment.md,
// which audits Xu L, Tan K, Zhou B, Tang X, Yu J (2026), Front. Nutr. 13:1785846 (doi:10.3389/fnut.2026.1785846,
// CC BY): 75 randomised nutrition trials scored out of 37, mean 20.4 (SD 5.2), split nine ways in its Table 2.
import { GUIDES, progress, sections, itemKey, csvOf, emptyState, readBackup } from '../../src/lib/sci/reporting-checklist.ts';

export default async (check, h) => {
  const by = (id) => GUIDES.find((g) => g.id === id);

  // ---- the item lists themselves. CONSORT 2010 is 25 numbered items in 37 sub-items across 9 sections ----
  const sizes = { consort: [37, 25, 9], strobe: [33, 22, 8], prisma: [42, 27, 9], arrive: [22, 10, 10], stard: [34, 30, 7], care: [27, 13, 7] };
  for (const [id, [subs, nums, secs]] of Object.entries(sizes)) {
    const g = by(id);
    check(`reporting-checklist: ${id} exists`, !!g);
    if (!g) continue;
    check(`reporting-checklist: ${id} has ${subs} sub-items`, g.items.length === subs);
    check(`reporting-checklist: ${id} has ${nums} numbered items`, new Set(g.items.map((i) => i.n.replace(/[a-z]$/, ''))).size === nums);
    check(`reporting-checklist: ${id} has ${secs} sections`, sections(g).length === secs);
    check(`reporting-checklist: ${id} item numbers are unique`, new Set(g.items.map((i) => i.n)).size === g.items.length);
    check(`reporting-checklist: ${id} every item belongs to a listed section`, g.items.every((i) => sections(g).includes(i.sec)));
  }

  // ---- the counter, and the rule that an N/A item leaves the denominator ----
  const G = by('consort');
  const all = (f) => Object.fromEntries(G.items.map((it) => [itemKey(G, it), f(it)]));
  const none = all(() => ({ done: false, na: false, loc: '' }));
  const p0 = progress(G, none);
  check('reporting-checklist: nothing ticked gives 0 of 37 and 0 %', p0.done === 0 && p0.total === 37 && p0.pct === 0 && p0.na === 0);
  const every = all(() => ({ done: true, na: false, loc: '' }));
  const pAll = progress(G, every);
  check('reporting-checklist: all ticked gives 37 of 37 and 100 %', pAll.done === 37 && pAll.total === 37 && pAll.pct === 100);
  const naAll = all(() => ({ done: false, na: true, loc: '' }));
  const pNa = progress(G, naAll);
  check('reporting-checklist: all N/A gives an empty denominator and 100 %', pNa.total === 0 && pNa.na === 37 && pNa.pct === 100);
  // N/A wins over done, and the section totals must add up to the whole
  const mixed = all((it) => ({ done: true, na: it.n === '1a', loc: '' }));
  const pm = progress(G, mixed);
  check('reporting-checklist: an N/A item is not also counted as reported', pm.done === 36 && pm.na === 1 && pm.total === 36);
  const bySec = sections(G).map((s) => progress(G, mixed, s));
  check('reporting-checklist: section totals add up to the whole', bySec.reduce((a, b) => a + b.total, 0) === pm.total && bySec.reduce((a, b) => a + b.done, 0) === pm.done);

  // ---- the 18 CONSORT items whose adherence the 2026 audit quotes (our mapping, see the article) ----
  const RATE = new Map([['3a', 0.107], ['3b', 0.080], ['4a', 0.947], ['4b', 0.840], ['6b', 0], ['7b', 0], ['8a', 0.667], ['9', 0.333],
    ['11a', 0.453], ['13a', 0.947], ['13b', 0.827], ['14b', 0.067], ['15', 0.960], ['16', 0.200], ['17a', 0.240], ['17b', 0], ['20', 0.867], ['25', 0.867]]);
  check('reporting-checklist: every quoted item number is a real CONSORT 2010 item', [...RATE.keys()].every((n) => G.items.some((i) => i.n === n)));
  const audit = all((it) => (RATE.has(it.n) ? { done: RATE.get(it.n) >= 0.5, na: false, loc: '' } : { done: false, na: true, loc: '' }));
  const pa = progress(G, audit);
  check('reporting-checklist: the audit leaves 18 items in the denominator and 19 N/A', pa.total === 18 && pa.na === 19);
  check('reporting-checklist: 8 of the 18 were reported by more than half the trials (44 %)', pa.done === 8 && pa.pct === 44);
  // the 37 items split into the 18 quoted and the 19 not
  check('reporting-checklist: 18 + 19 = 37', pa.total + pa.na === G.items.length);

  // ---- the audit's own additive arithmetic: the mean total is the sum of the per-item mean scores ----
  const quoted = [...RATE.values()].reduce((a, b) => a + b, 0) + 0.147 + 0.427 + 0.133; // + 3 nutrition items
  h.near('reporting-checklist audit: the 21 quoted item rates sum to 9.109', quoted, 9.109, 5e-4);
  // scores are yes = 1, partial = 0.5, no = 0, so each item's mean score is at most 1
  h.near('reporting-checklist audit: the 16 unquoted items must average 0.7056875 of 1', (20.4 - quoted) / 16, (20.4 - 9.109) / 16, 5e-5);
  check('reporting-checklist audit: 0.706 is a possible average (under 1)', (20.4 - quoted) / 16 < 1 && (20.4 - quoted) / 16 > 0.7);
  check('reporting-checklist audit: the ceiling with all 16 unquoted items perfect is 25.11, above 20.4', quoted + 16 > 20.4 && quoted + 16 < 25.2);

  // ---- the nine Table 2 splits must each re-pool to the printed overall mean 20.4 and SD 5.2 ----
  const ROWS = [[36, 18.8, 4.8, 39, 21.8, 5.2], [32, 19.5, 5.1, 43, 21.0, 5.3], [37, 18.3, 5.0, 38, 22.4, 4.7],
    [27, 19.5, 5.1, 48, 20.8, 5.3], [47, 22.4, 4.6, 28, 17.0, 4.5], [6, 28.9, 2.4, 69, 19.6, 4.7],
    [46, 21.4, 4.8, 29, 18.8, 5.5], [65, 21.1, 5.0, 10, 15.7, 4.5], [65, 21.0, 4.8, 10, 16.4, 6.1]];
  const pool = ([n1, m1, s1, n2, m2, s2]) => {
    const n = n1 + n2, mean = (n1 * m1 + n2 * m2) / n;
    const ss = (n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2 + n1 * (m1 - mean) ** 2 + n2 * (m2 - mean) ** 2;
    return { n, mean, sd: Math.sqrt(ss / (n - 1)) };
  };
  const pooled = ROWS.map(pool);
  check('reporting-checklist audit: all nine splits cover 75 trials', pooled.every((p) => p.n === 75));
  check('reporting-checklist audit: all nine pooled means are within the 0.10 rounding budget of 20.4', pooled.every((p) => Math.abs(p.mean - 20.4) <= 0.1));
  check('reporting-checklist audit: all nine pooled SDs are within half a printed decimal of 5.2', pooled.every((p) => Math.abs(p.sd - 5.2) <= 0.05));
  // the protocol row read the other way (n = 7, as Table 1 says) moves the pooled mean the wrong side of 20.4
  const seven = pool([7, 28.9, 2.4, 68, 19.6, 4.7]);
  check('reporting-checklist audit: the n = 7 reading of the protocol row pools above 20.4 but still inside the budget', seven.mean > 20.4 && seven.mean - 20.4 < 0.1);
  check('reporting-checklist audit: the widest pooled-mean miss is the journal-type split, 0.068', Math.max(...pooled.map((p) => Math.abs(p.mean - 20.4))) > 0.065 && Math.max(...pooled.map((p) => Math.abs(p.mean - 20.4))) < 0.07);
  // Table 1's printed 22.7 % for 23 of 75 is the industry-funding share, not the conflict-of-interest one
  h.near('reporting-checklist audit: 23 of 75 is 30.67 %, not 22.7', (23 / 75) * 100, 30 + 2 / 3, 1e-9);
  h.near('reporting-checklist audit: 22.67 % is 17 of 75', (17 / 75) * 100, 22 + 2 / 3, 1e-9);

  // ---- exports and the backup round trip ----
  const csv = csvOf(G, audit, 'Round 42 audit');
  check('reporting-checklist: the CSV has a header row plus one row per item', csv.trim().split('\n').length === G.items.length + 2);
  const back = readBackup(JSON.stringify({ fibub: 'reporting-checklist', states: { consort: { project: 'x', items: audit } } }));
  check('reporting-checklist: a backup round trips', typeof back === 'object' && progress(G, back.consort.items).done === 8);
  check('reporting-checklist: a foreign JSON file is refused with a message', typeof readBackup('{"a":1}') === 'string');
  check('reporting-checklist: an empty state has no ticks', Object.keys(emptyState().items).length === 0);
};
