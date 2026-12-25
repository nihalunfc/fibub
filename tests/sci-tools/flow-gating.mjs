// flow-gating: robust SD (rSD = 0.7413 x IQR) used for the spillover index MMI = (positive MFI - negative MFI) / negative rSD,
// Bhowmick, Lowe and Ratliff 2023, ImmunoHorizons 7(12):819-833 (CC BY 4.0). Pinned: 1..101 has quartiles 26 and 76 (numpy linear), so rSD = 0.7413 x 50.
import { channelStats } from '../../src/lib/sci/flow-gating.ts';

export default async (check) => {
  const v = Float32Array.from({ length: 101 }, (_, i) => i + 1);
  const s = channelStats(v, null);
  check('flow-gating: rSD of 1..101 is 0.7413 x (76 - 26) = 37.065', Math.abs(s.rsd - 37.065) < 1e-9 && s.median === 51);
  check('flow-gating: robust CV is 100 x rSD / median', Math.abs(s.rcv - (100 * 37.065) / 51) < 1e-9);
  const m = new Uint8Array(101); for (let i = 0; i < 51; i++) m[i] = 1;
  check('flow-gating: rSD of a gated half (1..51: quartiles 13.5 and 38.5) is 18.5325', Math.abs(channelStats(v, m).rsd - 0.7413 * 25) < 1e-9);
};
