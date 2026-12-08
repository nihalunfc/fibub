// #T1521 NMR processor. The transform, window and phase were compared with NumPy 2 (numpy.fft.fft, fftshift) on a
// 64-point FID: window exp(-pi LB t - (pi GW t)^2 / (4 ln 2)), first point halved, zero filled to 128; the numbers
// below are NumPy's. Peak positions, widths and areas are checked against the made-up FID's known lines.
import * as N from '../../src/lib/sci/nmr-processor.ts';

export default async (check) => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  // NumPy reference
  const n = 64, sw = 1000, re = [], im = [];
  for (let i = 0; i < n; i++) { const t = i / sw, a = Math.exp(-t / 0.02), b = 0.5 * Math.exp(-t / 0.03); re.push(Math.cos(2 * Math.PI * 120 * t + 0.3) * a + Math.cos(2 * Math.PI * -210 * t) * b); im.push(Math.sin(2 * Math.PI * 120 * t + 0.3) * a + Math.sin(2 * Math.PI * -210 * t) * b); }
  const S = N.transform({ re, im, sf: 400, sw }, { lb: 2, gw: 3 }, 2);
  const ks = [0, 40, 64, 73, 77, 100], refRe = [0.100089659, 1.003339872, -0.261546923, -0.314647841, 1.344636489, 0.367137669], refIm = [0.040389504, -3.107264783, 0.912748934, 2.871552793, 7.398439345, -0.830823119];
  check('nmr: FFT with window, half first point and zero fill matches NumPy', S.n === 128 && ks.every((k, j) => near(S.re[k], refRe[j], 1e-6) && near(S.im[k], refIm[j], 1e-6)));
  const R = N.phased(S, 25, 40, 64).re, refP = [0.09618861, 1.891274784, -0.622786381, -1.618107469, -2.418557236, 0.787349919];
  check('nmr: phase correction ph0 + ph1 matches NumPy', ks.every((k, j) => near(R[k], refP[j], 1e-6)));
  check('nmr: zero filling gives a power of two', N.transform({ re: new Array(1000).fill(1), im: new Array(1000).fill(0), sf: 400, sw: 1000 }, { lb: 0, gw: 0 }, 1).n === 1024 && N.transform({ re: new Array(1000).fill(1), im: new Array(1000).fill(0), sf: 400, sw: 1000 }, { lb: 0, gw: 0 }, 4).n === 4096);

  // Made-up FID: quartet at 4.12, singlet at 2.05, triplet at 1.26 ppm, areas 2 : 3 : 3, T2 0.35 s (FWHM 0.91 Hz), 35 degree phase error
  const e = N.exampleFid(), sp = N.transform(e, { lb: 0, gw: 0 }, 2), kp = sp.n / 2, ppmOf = (k) => e.carrier + N.hzAt(sp, k) / e.sf;
  const ph = N.autoPhase(sp, 'acme', kp);
  check('nmr: ACME finds the 35 degree phase error within 5 degrees', near(ph.ph0, -35, 5) && Math.abs(ph.ph1) < 30);
  const y0 = N.phased(sp, -35, 0, kp).re, nz = N.noiseLevel(y0);
  const pk = N.pickPeaks(y0, ppmOf, sp.sw / sp.n, 0.05 * Math.max(...y0), e.sf);
  const single = pk.find((p) => near(p.ppm, 2.05, 0.003));
  check('nmr: singlet at 2.050 ppm, width equal to 1/(pi T2) = 0.91 Hz', single && near(single.ppm, 2.05, 0.001) && near(single.fwhmHz, 0.91, 0.12));
  check('nmr: eight lines picked (4 + 1 + 3)', pk.length === 8 && pk.filter((p) => p.ppm > 4).length === 4 && pk.filter((p) => p.ppm < 1.5).length === 3);
  const sp2 = N.transform(e, { lb: 2, gw: 0 }, 2), y2 = N.phased(sp2, -35, 0, kp).re, s2 = N.pickPeaks(y2, ppmOf, sp2.sw / sp2.n, 0.05 * Math.max(...y2), e.sf).find((p) => near(p.ppm, 2.05, 0.003));
  check('nmr: 2 Hz line broadening widens a Lorentzian line by 2 Hz', s2 && near(s2.fwhmHz, 0.91 + 2, 0.15));
  const regs = N.autoRegions(y0, 8 * nz, 60, 100), dppm = Math.abs(ppmOf(1) - ppmOf(0));
  const ints = regs.map(([a, b]) => N.integrate(y0, a, b, dppm)), tot = ints[1];
  check('nmr: three regions, integrals 3 : 3 : 2 (triplet, singlet, quartet) within 3 %', regs.length === 3 && near(ints[0] / tot, 1, 0.03) && near(ints[2] / tot * 3, 2, 0.06));
  const bl = N.polyBaseline(Float64Array.from(y0, (v, k) => v + 2000 + 3000 * (k / y0.length)), 1);
  check('nmr: polynomial baseline recovers a sloping offset beside peaks', near(bl[1000], 2000 + 3000 * 1000 / y0.length, 3 * nz) && near(bl[y0.length - 5], 5000, 3 * nz));

  // Gaussian window: a pure sinusoid with no decay gets a Gaussian line of FWHM = GW
  const t = Array.from({ length: 4096 }, (_, i) => i / 4000), g = N.transform({ re: t.map((x) => Math.cos(2 * Math.PI * 300 * x)), im: t.map((x) => Math.sin(2 * Math.PI * 300 * x)), sf: 400, sw: 4000 }, { lb: 0, gw: 6 }, 4);
  const gp = N.pickPeaks(g.re, (k) => k, 4000 / g.n, 0.1 * Math.max(...g.re), 400);
  check('nmr: Gaussian window of 6 Hz gives a line 6 Hz wide', gp.length === 1 && near(gp[0].fwhmHz, 6, 0.15));

  // Readers
  const ac = '##$BYTORDA= 0\n##$DTYPA= 0\n##$TD= 8\n##$SFO1= 500.13\n##$BF1= 500.13\n##$O1= 2350.65\n##$SW_h= 10000\n##$GRPDLY= 67.9\n';
  const buf = new ArrayBuffer(32), dv = new DataView(buf); [10, -20, 30, -40, 50, -60, 70, -80].forEach((v, i) => dv.setInt32(i * 4, v, true));
  const b = N.parseBrukerFid(buf, ac);
  check('nmr: Bruker fid (little-endian int32) with acqus', b.re.join() === '10,30,50,70' && b.im.join() === '-20,-40,-60,-80' && b.sf === 500.13 && b.sw === 10000 && near(b.carrier, 4.7, 0.001) && b.grpdly === 67.9 && b.flip);
  const jd = '##TITLE= test fid\n##JCAMP-DX= 5.00\n##DATA TYPE= NMR FID\n##NTUPLES= NMR FID\n##VAR_NAME= TIME, FID/REAL, FID/IMAG\n##SYMBOL= X, R, I\n##VAR_DIM= 4, 4, 4\n##FACTOR= 0.001, 2, 2\n##FIRST= 0, 1, 0\n##LAST= 0.0003, 4, 3\n##$SW_h= 3333.33\n##.OBSERVE FREQUENCY= 300.13\n##PAGE= N=1\n##DATA TABLE= (X++(R..R)), XYDATA\n0 1 2 3 4\n##PAGE= N=2\n##DATA TABLE= (X++(I..I)), XYDATA\n0 -1 -2 -3 -4\n##END NTUPLES= NMR FID\n##END=\n';
  const j = N.parseJcampFid(jd);
  check('nmr: JCAMP-DX NTUPLES FID with factors', j.re.join() === '2,4,6,8' && j.im.join() === '-2,-4,-6,-8' && j.sf === 300.13 && near(j.sw, 3333.33, 0.01));
  const c = N.parseFidColumns('# real imag\n1 2\n3 4\n5 6\n7 8\n');
  check('nmr: two-column text; a header line and short data are handled', c.re.join() === '1,3,5,7' && c.im.join() === '2,4,6,8');
  let msg = ''; try { N.parseFidColumns('1 2\n3 4'); } catch (x) { msg = x.message; }
  check('nmr: too few lines gives a plain message', /fewer than 4/.test(msg));
};
