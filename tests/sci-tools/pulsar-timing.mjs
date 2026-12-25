// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/pulsar-timing.md).
import * as T from '../../src/lib/sci/pulsar-timing.ts';
export default async (check) => {
  // PSR J1728-4608, arXiv 2512.09339 (2025): F0 349.1603451421 Hz, F1 -9.56e-16 -> age 5.8 Gyr, B 1.5e8 G
  { const s = T.spinFacts(349.1603451421, -9.56e-16); check('pulsar-timing: J1728-4608 age 5.8 Gyr and B 1.5e8 G (arXiv 2512.09339)', Math.abs(s.age / 1e9 - 5.8) < 0.05 && Math.abs(s.B / 1.5e8 - 1) < 0.02); }
  // PSR J1602-0611, arXiv 2410.09518 (2024): PB 18.23999206 d, x 12.179114 lt-s -> mass function 5.8e-3 Msun
  check('pulsar-timing: J1602-0611 mass function 5.8e-3 (arXiv 2410.09518)', Math.abs(T.massFunction(18.23999206, 12.179114) / 5.8e-3 - 1) < 0.01);
  // PSR J1932+2121, arXiv 2504.05372 (2025): P 14.245 ms, Pdot 3.53e-19 -> B 2.27e9 G, Edot 4.81e33 erg/s
  { const P = 14.245e-3, s = T.spinFacts(1 / P, -3.53e-19 / P / P); check('pulsar-timing: J1932+2121 B 2.27e9 G and Edot 4.8e33 (arXiv 2504.05372)', Math.abs(s.B / 2.27e9 - 1) < 0.01 && Math.abs(s.Edot / 4.81e33 - 1) < 0.01); }
};
