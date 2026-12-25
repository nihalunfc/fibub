// #T59 Link budget calculator: free-space path loss, aperture gain and beamwidth, slant range to a satellite, the
// required Eb/N0 of a modulation at a bit error rate, and the C/N0 -> Eb/N0 -> margin chain.
// General checks are against standard reference values (92.4478 dB at 1 km and 1 GHz; 6.0206 dB per doubling;
// 9.59 dB for BPSK at a 1e-5 bit error rate) and against the geometry's own limits.
// New with the article on a 27 GHz LEO piggyback link budget (Ramalakshmi et al. 2024, ETASR 14(4): 16054-16060,
// doi:10.48084/etasr.7449, CC BY 4.0): its three printed path losses, the transmit gains its printed EIRPs imply,
// and the Eb/N0 and margin of all three links. Tolerances here are absolute differences in dB.
import { fspl, dishGain, beamwidth, slantRange, requiredEbN0, budget, K_DB, C, R_EARTH_KM } from '../../src/lib/sci/linkbudget.ts';

export default async (check) => {
  const abs = (a, b, tol) => Math.abs(a - b) <= tol;

  // --- General: free-space loss -----------------------------------------------------------------------------
  check('link: free-space loss 92.4478 dB at 1 km and 1 GHz', abs(fspl(1000, 1e9), 92.4478, 1e-4));
  check('link: 6.0206 dB per doubling of distance or frequency',
    abs(fspl(2000, 1e9) - fspl(1000, 1e9), 6.0206, 1e-4) && abs(fspl(1000, 2e9) - fspl(1000, 1e9), 6.0206, 1e-4));
  check('link: Boltzmann constant and the speed of light', abs(K_DB, -228.5991, 1e-4) && C === 2.99792458e8 && R_EARTH_KM === 6371);

  // --- General: apertures ------------------------------------------------------------------------------------
  check('link: 1 m aperture at 10 GHz, 55 % efficient, gives 37.81 dBi', abs(dishGain(1, 10e9, 0.55), 37.8102, 1e-3));
  check('link: gain rises 6.0206 dB per doubling of diameter', abs(dishGain(2, 10e9, 0.55) - dishGain(1, 10e9, 0.55), 6.0206, 1e-4));
  check('link: gain falls 2.5964 dB going from perfect to 55 % efficiency', abs(dishGain(1, 10e9, 1) - dishGain(1, 10e9, 0.55), 2.5964, 1e-3));
  check('link: half-power beam 2.0985 degrees for a 1 m dish at 10 GHz', abs(beamwidth(1, 10e9), 2.0985, 1e-3) && abs(beamwidth(2, 10e9), 1.04925, 1e-3));

  // --- General: slant range ----------------------------------------------------------------------------------
  check('link: at the zenith the slant range is the altitude', abs(slantRange(600, 90) / 1000, 600, 1e-6));
  check('link: at 0 degrees it is the geometric horizon, 2829.35 km for a 600 km orbit',
    abs(slantRange(600, 0) / 1000, Math.sqrt((6371 + 600) ** 2 - 6371 ** 2), 1e-6) && abs(slantRange(600, 0) / 1000, 2829.35, 0.01));
  check('link: slant range grows as the elevation falls', [90, 60, 30, 20, 10, 5, 0].every((e, i, a) => i === 0 || slantRange(600, e) > slantRange(600, a[i - 1])));

  // --- General: required Eb/N0 -------------------------------------------------------------------------------
  check('link: BPSK needs 9.59 dB for a 1 in 100,000 bit error rate', abs(requiredEbN0('bpsk', 1e-5), 9.5879, 1e-3));
  check('link: coherent FSK needs 3.0103 dB more than BPSK', abs(requiredEbN0('cfsk', 1e-5) - requiredEbN0('bpsk', 1e-5), 3.0103, 1e-4));
  check('link: non-coherent FSK needs more still, 13.35 dB at 1e-5', abs(requiredEbN0('fsk', 1e-5), 13.3525, 1e-3));
  check('link: a lower error rate needs more Eb/N0', requiredEbN0('bpsk', 1e-6) > requiredEbN0('bpsk', 1e-5));

  // --- General: the chain ------------------------------------------------------------------------------------
  {
    const base = { f: 1e9, d: 1e6, ptW: 1, gt: 0, lt: 0, gr: 0, lr: 0, tsys: 100, latm: 0, lpol: 0, lpoint: 0, req: 10, impl: 0 };
    const b1 = budget({ ...base, rate: 1e3 }), b2 = budget({ ...base, rate: 2e3 });
    check('link: doubling the data rate costs exactly 3.0103 dB of Eb/N0 and margin',
      abs(b1.ebn0 - b2.ebn0, 3.0103, 1e-6) && abs(b1.margin - b2.margin, 3.0103, 1e-6));
    check('link: maxRate is the rate at which the margin reaches zero', abs(budget({ ...base, rate: b1.maxRate }).margin, 0, 1e-9));
    check('link: G/T is receive gain minus losses minus 10 log10 of the temperature', abs(b1.gOverT, -20, 1e-9));
    check('link: received power in dBm is 30 dB above dBW', abs(b1.prxDbm - b1.prx, 30, 1e-12));
    let msg = ''; try { budget({ ...base, rate: 0 }); } catch (e) { msg = e.message; }
    check('link: a zero data rate is refused', msg.includes('data rate'));
    msg = ''; try { dishGain(1, 10e9, 0.55) && budget({ ...base, rate: 1e3, tsys: 0 }); } catch (e) { msg = e.message; }
    check('link: a zero noise temperature is refused', msg.length > 0);
  }

  // --- The paper's three links --------------------------------------------------------------------------------
  const F = 27000e6, TSYS = 100, CODING = 6, IMPL = 2.5;
  const LINKS = [
    { name: 'ground', km: 1932.4, path: 186.8, ptW: 2, lt: 4, los: 4.6, gt: 36.5, rate: 2250e6, eirp: 33.3, ebn0: 16.0, req: 14.0, margin: 3.0, gtImplied: 34.29, mine: 13.48, myMargin: 2.98 },
    { name: 'ISL-1', km: 3600, path: 192.2, ptW: 4, lt: 5.7, los: 1, gt: 23, rate: 500e6, eirp: 37.3, ebn0: 8.7, req: 10.8, margin: 1.4, gtImplied: 36.98, mine: 8.71, myMargin: 1.41 },
    { name: 'ISL-2', km: 1803.9, path: 186.2, ptW: 4, lt: 5.7, los: 1, gt: 23, rate: 2250e6, eirp: 37.3, ebn0: 8.2, req: 10.8, margin: 0.9, gtImplied: 36.98, mine: 8.18, myMargin: 0.88 },
  ];
  const rebuild = (L) => budget({
    f: F, d: L.km * 1000, ptW: L.ptW, gt: L.gtImplied, lt: L.lt, gr: L.gt + 10 * Math.log10(TSYS), lr: 0, tsys: TSYS,
    latm: L.los, lpol: 0, lpoint: 0, rate: L.rate, req: L.req - CODING, impl: IMPL,
  });
  check("link: the paper's three printed path losses at 27 GHz come back exactly",
    LINKS.every((L) => abs(fspl(L.km * 1000, F), L.path, 0.005)));
  check("link: each printed EIRP implies a transmit gain of 34.29 or 36.98 dBi",
    LINKS.every((L) => abs(L.eirp - 10 * Math.log10(L.ptW) + L.lt, L.gtImplied, 0.005)));
  check("link: rebuilt EIRPs match the printed ones", LINKS.every((L) => abs(rebuild(L).eirp, L.eirp, 0.005)));
  check("link: rebuilt Eb/N0 is 13.48, 8.71 and 8.18 dB", LINKS.every((L) => abs(rebuild(L).ebn0, L.mine, 0.005)));
  check("link: all three printed link margins come back within 0.03 dB",
    LINKS.every((L) => abs(rebuild(L).margin, L.myMargin, 0.005) && abs(rebuild(L).margin, L.margin, 0.03)));
  check("link: the two inter-satellite Eb/N0 cells are reproduced within 0.03 dB",
    LINKS.slice(1).every((L) => abs(rebuild(L).ebn0, L.ebn0, 0.03)));
  check("link: the ground link's printed Eb/N0 is high by the 2.5 dB implementation margin",
    abs(LINKS[0].ebn0 - rebuild(LINKS[0]).ebn0, 2.52, 0.01) && abs(LINKS[0].ebn0 - rebuild(LINKS[0]).ebn0, IMPL, 0.05));
  check("link: a 0.035 m aperture at 27 GHz cannot reach the printed 36 dBi",
    dishGain(0.035, F, 1) < 20 && abs(dishGain(0.035, F, 0.55), 17.32, 0.01));
  check("link: 0.30 m at 55 % efficiency gives the printed 36 dBi, with a 2.59 degree beam",
    abs(dishGain(0.3, F, 0.55), 35.98, 0.01) && abs(beamwidth(0.3, F), 2.59, 0.01));
  check("link: 600 km at 10 degrees is the paper's 1932.4 km slant range to within a kilometre",
    abs(slantRange(600, 10) / 1000, 1932.4, 1) && abs(slantRange(600, 10, 6378.137) / 1000, 1932.4, 0.2));
};
