// #663 room heating and cooling load. Reference values from an independent Python calculation written for these
// tests (fabric U·A·ΔT, glazing A·SHGC·I, outdoor air with Hyland-Wexler humidity ratios and ASHRAE moist-air
// specific volume, people, lighting and equipment), and a check that sensible plus latent outdoor-air load equals
// the enthalpy difference.
import { roomLoad, W_TO_BTUH, W_PER_TON } from '../../src/lib/sci/hvacload.ts';
import { air } from '../../src/lib/sci/psychro.ts';
export default async (check, h) => {
  const near = (a, b, rel) => Math.abs(a - b) <= rel * Math.max(Math.abs(b), 1e-300);
  const base = { elements: [{ name: 'External wall', area: 10.5, U: 0.35, extraDT: 5 }, { name: 'Window', area: 3, U: 1.6, shgc: 0.4, sun: 400 }, { name: 'Roof', area: 20, U: 0.2, extraDT: 10 }], volume: 54, ach: 0.5, ventLps: 20, p: 101325, tiH: 21, toH: -10, rhoH: 0.8, tiC: 24, rhiC: 0.5, toC: 32, rhoC: 0.4, people: 2, perSens: 75, perLat: 55, lightW: 200, equipW: 300, creditHeating: false, margin: 0.1 };
  const r = roomLoad(base);
  check('hvac: example heating matches Python (1691.26 W)', near(r.heat, 1691.2596939100574, 1e-10));
  check('hvac: example cooling sensible and latent match Python (1699.41 W, 349.00 W)', near(r.sens, 1699.4105861255111, 1e-10) && near(r.lat, 349.00477107997295, 1e-10) && near(r.total, 2048.4153572054843, 1e-10));
  { const a = r.rows.find((x) => x.name.startsWith('Outdoor air')), o = air(32, 101325, { rh: 0.4 }), i = air(24, 101325, { rh: 0.5 });
    check('hvac: outdoor-air sensible + latent equals mass flow × enthalpy difference', near(a.sens + a.lat, (r.mC * (o.h - i.h)) * 1000, 1e-12) && near(a.sens + a.lat, 464.0207792777128, 1e-10)); }
  check('hvac: fabric and solar rows', r.rows[0].heat === 0.35 * 10.5 * 31 && near(r.rows[2].sens, 3 * 0.4 * 400, 1e-12) && r.rows[2].name === 'Window: sun');
  check('hvac: unit conversions (1 ton = 12,000 BTU/h)', near(W_PER_TON * W_TO_BTUH, 12000, 1e-6));
  { const c = roomLoad({ ...base, creditHeating: true, margin: 0 }), n = roomLoad({ ...base, margin: 0 });
    check('hvac: crediting internal gains lowers heating by exactly the gains', near(n.heat - c.heat, 2 * 75 + 200 + 300, 1e-9)); }
  { const z = roomLoad({ ...base, margin: 0, people: 0, ach: 0, ventLps: 0, lightW: 0, equipW: 0, elements: [{ name: 'Wall', area: 10, U: 0.5 }] });
    check('hvac: single wall alone is U·A·ΔT both ways', z.heat === 0.5 * 10 * 31 && z.sens === 0.5 * 10 * 8 && z.lat === 0); }
  { const d = roomLoad({ ...base, rhoC: 0.1, people: 0, margin: 0 });
    check('hvac: dry outdoor air gives no negative latent total', d.lat === 0); }
  { const hi = roomLoad({ ...base, p: 79500 }); check('hvac: thinner air at altitude carries less heat', hi.heat < r.heat && hi.sens < r.sens); }
  // From src/blog/discoveries/cleanroom-production-room-cooling-load-sensible-latent-check.md: the production room
  // of Kusaeri et al. (2026), doi:10.1051/e3sconf/202675403002, rebuilt with our envelope and outdoor state.
  {
    const a60 = air(23, 101325, { rh: 0.6 }), a25 = air(23, 101325, { rh: 0.25 });
    check('hvac: cleanroom article, the paper two air states', near(a60.abs, 12.337315383553845, 1e-12) && near(a25.abs, 5.1405480387438525, 1e-12)
      && near((a60.abs - a25.abs) * 600 / 1000, 4.318060406885996, 1e-12));
    const room = roomLoad({
      elements: [{ name: 'Partition walls and door', area: 2 * (4.5 + 4.56) * 2.8, U: 0.5 }, { name: 'Ceiling', area: 20.54, U: 0.4 }],
      volume: 57.5, ach: 0, ventLps: 424.02 * 1000 / 3600, p: 101325 * (1 - 2.25577e-5 * 700) ** 5.2559,
      tiH: 25, toH: 25, rhoH: 0.5, tiC: 25, rhiC: 0.25, toC: 32, rhoC: 0.7,
      people: 4, perSens: 75, perLat: 55, lightW: 205.4, equipW: 1700, creditHeating: false, margin: 0,
    });
    check('hvac: cleanroom article, sensible, latent and the sensible heat ratio', near(room.sens * W_TO_BTUH, 11354.585916921542, 1e-9)
      && near(room.lat * W_TO_BTUH, 19364.362540632097, 1e-9) && near(room.shr, 0.3696280793143329, 1e-9));
  }
  // From src/blog/discoveries/campus-roof-rttv-index-leaves-out-its-own-absorptance.md: the envelope heat-gain
  // indices of Halim et al. (2025), doi:10.48084/etasr.10859. One surface, no air and no gains, the whole
  // temperature difference carried by extraDT, so the sensible load is exactly U x A x dTeq.
  {
    const only = (area, U, dTeq) => roomLoad({
      elements: [{ name: 'Surface', area, U, extraDT: dTeq }], volume: 0, ach: 0, ventLps: 0, p: 101325,
      tiH: 28.8, toH: 28.8, rhoH: 0.5, tiC: 28.8, rhiC: 0.5, toC: 28.8, rhoC: 0.5,
      people: 0, perSens: 0, perLat: 0, lightW: 0, equipW: 0, creditHeating: false, margin: 0,
    });
    h.near('hvac: campus article, roof index is U x dTeq (3.18 x 20)', only(1, 3.18, 20).sens, 3.18 * 20, 1e-12);
    h.near('hvac: campus article, roof index with the printed absorptance (0.26 x 3.18 x 20)', only(1, 0.26 * 3.18, 20).sens, 0.26 * 3.18 * 20, 1e-12);
    h.rel('hvac: campus article, the two roof readings differ by exactly 1/0.26', only(1, 3.18, 20).sens / only(1, 0.26 * 3.18, 20).sens, 1 / 0.26, 1e-12);
    h.near('hvac: campus article, the 495 m2 OEED roof is 495 x 63.6 W', only(495, 3.18, 20).sens, 495 * 3.18 * 20, 1e-9);
    h.near('hvac: campus article, the windowless wall with alpha (0.86 x 3.58 x 10)', only(1, 0.86 * 3.58, 10).sens, 0.86 * 3.58 * 10, 1e-12);
    check('hvac: campus article, a single surface carries no latent load', only(495, 3.18, 20).lat === 0);
  }
};
