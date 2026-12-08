// #T2036 Phonon transport, pinned to recent papers (see /mnt/project-files/fibub/ideas/paper-tests/phonon-transport.md):
//  - arXiv:2603.28267 (Re6Se8Te7 and Re6Te15 thermal transport): average sound speeds 1425 and 1478 m/s from longitudinal 2145 / 2110 m/s and transverse 1290 / 1345 m/s.
//  - arXiv:2406.16744 (CuBiSCl2, Debye-Callaway analysis): calculated average sound speed 2067 m/s from 3332 (longitudinal) and 1857 m/s (transverse).
import { averageSpeed } from '../../src/lib/sci/phonon-transport.ts';
const sp = (l, t) => averageSpeed([{ name: 'LA', v: l, g: 1 }, { name: 'TA', v: t, g: 2 }]);
export default async (check) => {
  check(`phonon-transport: Re6Se8Te7 average sound speed ${sp(2145, 1290).toFixed(0)} m/s (paper: 1425)`, Math.abs(sp(2145, 1290) - 1425) < 3);
  check(`phonon-transport: Re6Te15 average sound speed ${sp(2110, 1345).toFixed(0)} m/s (paper: 1478)`, Math.abs(sp(2110, 1345) - 1478) < 3);
  check(`phonon-transport: CuBiSCl2 average sound speed ${sp(3332, 1857).toFixed(0)} m/s (paper: 2067)`, Math.abs(sp(3332, 1857) - 2067) < 3);
};
