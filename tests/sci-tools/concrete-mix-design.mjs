// #649 concrete mix calculator. Checked against an independent SciPy calculation (brentq on the absolute-volume
// sum, scipy.stats.norm for the share below f'c), written for these tests. The example mix is made up.
import * as CM from '../../src/lib/sci/eng-concrete.ts';
const near = (a, b, t) => Number.isFinite(a) && Math.abs(a - b) <= t;
export default async (check, h) => {
  const ex = { wc: 0.45, water: 180, air: 2, caFrac: 0.6, caRodded: 1600, sgC: 3.15, sgCA: 2.68, sgFA: 2.62, caM: 1, caA: 0.5, faM: 4, faA: 1 };
  const m = CM.mixDesign(ex);
  check('concrete: cement = water / (w/c) = 400', near(m.cement, 400, 1e-9));
  check('concrete: coarse = 0.6 × 1600 = 960', near(m.ca, 960, 1e-9));
  check('concrete: fine aggregate fills the rest (SciPy 824.7941)', near(m.fa, 824.7941246150202, 1e-6));
  check('concrete: volumes add to 1 m³', near(m.vol.water + m.vol.cement + m.vol.air + m.vol.ca + m.vol.fa, 1, 1e-12));
  check('concrete: fresh density (SciPy 2364.794)', near(m.density, 2364.7941246150203, 1e-6));
  check('concrete: field water (SciPy 150.4562)', near(m.field.water, 150.4561762615494, 1e-6));
  check('concrete: wet coarse 969.6 and fine (SciPy 857.7859)', near(m.field.ca, 969.6, 1e-9) && near(m.field.fa, 857.7858895996211, 1e-6));
  check('concrete: mass ratio 1 : 2.06 : 2.4', near(m.ratio[1], 824.7941246150202 / 400, 1e-9) && near(m.ratio[2], 2.4, 1e-12));
  const m2 = CM.mixDesign({ wc: 0.5, water: 160, air: 5, caFrac: 0.65, caRodded: 1550, sgC: 3.1, sgCA: 2.7, sgFA: 2.6, caM: 0.2, caA: 0.8, faM: 6, faA: 1.5 });
  check('concrete: second mix, dry coarse absorbs water (SciPy FA 815.4277, water 129.3508)', near(m2.fa, 815.4277180406211, 1e-6) && near(m2.field.water, 129.35075268817204, 1e-6) && m2.caFree < 0);
  const t = CM.targetStrength(30, 1.65, 4);
  check("concrete: f'cr = 30 + 1.65 × 4 = 36.6", near(t.fcr, 36.6, 1e-12));
  check('concrete: share below f\'c for k 1.65 (SciPy 0.0494715)', near(t.below, 0.0494714680336481, 2e-7));
  check('concrete: normal cdf at −2.33 and −1.34 (SciPy)', near(CM.normCdf(-2.33), 0.009903075559164245, 2e-7) && near(CM.normCdf(-1.34), 0.09012267246445244, 2e-7) && near(CM.normCdf(0), 0.5, 1e-9));
  check('concrete: too much stone leaves no room for sand', CM.mixDesign({ ...ex, caFrac: 1.2 }).vol.fa < 0);

  // New with the article on high-volume fly ash self-compacting concrete (ETASR 15(6) 30112, doi:10.48084/etasr.13726).
  // Table III's 15 trial mixes: free water, water/powder ratio, powder (half cement, half fly ash), sand, stone.
  {
    const SG_C = 3.15, SG_FA = 2.54, SG_CA = 2.63, SG_FLY = 2.18;
    const ROWS = [[150, 500, 848, 848], [150, 376, 910, 910], [150, 300, 948, 948], [150, 250, 973, 973], [150, 214, 990, 990],
      [175, 584, 793, 793], [175, 438, 866, 866], [175, 350, 910, 910], [175, 292, 939, 939], [175, 250, 960, 960],
      [200, 666, 750, 750], [200, 500, 823, 823], [200, 400, 873, 873], [200, 334, 906, 906], [200, 286, 930, 930]]
      .map(([w, powder, sand, stone]) => ({ w, powder, sand, stone }));
    // Volumes add, so a 50/50 powder by mass has the exact harmonic-mean specific gravity.
    const blend = 2 / (1 / SG_C + 1 / SG_FLY);
    h.rel('concrete: a 50/50 cement and fly ash powder has specific gravity 2/(1/3.15 + 1/2.18)', blend, 2 / (1 / SG_C + 1 / SG_FLY), 1e-15);
    // With no air, the leftover volume is the fly ash's, so one division returns its specific gravity.
    const sgFly = (r) => (r.powder / 2) / ((1 - (r.w / 1000 + (r.powder / 2) / (SG_C * 1000) + r.sand / (SG_FA * 1000) + r.stone / (SG_CA * 1000))) * 1000);
    const g = (w) => ROWS.filter((r) => r.w === w);
    check('concrete: the 150 kg water mixes imply a fly ash specific gravity inside 1.9 to 2.6',
      g(150).every((r) => sgFly(r) > 1.9 && sgFly(r) < 2.6));
    check('concrete: the 200 kg water mixes imply a fly ash specific gravity above any real fly ash',
      g(200).filter((r) => sgFly(r) > 2.6).length === 5 && Math.max(...g(200).map(sgFly)) > 4);
    // Give mixDesign the paper's own water, powder, stone and specific gravities and let it derive the sand.
    const sandFor = (r) => CM.mixDesign({ wc: r.w / r.powder, water: r.w, air: 0, caFrac: 1, caRodded: r.stone,
      sgC: blend, sgCA: SG_CA, sgFA: SG_FA, caM: 0, caA: 0, faM: 0, faA: 0 });
    check('concrete: absolute volume reproduces the printed sand to 2 kg/m3 at 150 kg of water',
      g(150).every((r) => Math.abs(sandFor(r).fa - r.sand) < 2));
    check('concrete: absolute volume falls over 30 kg/m3 short of the printed sand at 175 and 200 kg of water',
      ROWS.filter((r) => r.w > 150).every((r) => r.sand - sandFor(r).fa > 30));
    check('concrete: the design volumes sum to exactly one cubic metre for all fifteen rows',
      ROWS.every((r) => { const v = sandFor(r).vol; return Math.abs(v.water + v.cement + v.air + v.ca + v.fa - 1) < 1e-12; }));
    // The free-water correction on oven-dry aggregate: the stockpiles drink the paper's own absorptions.
    const dry = CM.mixDesign({ wc: 0.5, water: 200, air: 0, caFrac: 1, caRodded: 873, sgC: blend, sgCA: SG_CA, sgFA: SG_FA, caM: 0, caA: 2.23, faM: 0, faA: 3.52 });
    h.near('concrete: oven-dry stone absorbs 2.23 % of its mass', -dry.caFree, 873 * 0.0223, 1e-9);
    h.near('concrete: batch water is the free water plus what both aggregates absorb', dry.field.water, 200 + 873 * 0.0223 + dry.fa * 0.0352, 1e-9);
  }
};
