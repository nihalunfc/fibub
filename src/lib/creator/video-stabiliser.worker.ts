// Web Worker for the Video stabiliser (#T2328): receives small grey frames one by one, keeps the previous one and answers
// with the motion between them, so the page stays responsive. In: { frame: k, data: Uint8Array, width, height } or { reset: true }.
// Out: { frame: k, motion } for each frame.
import { estimateMotion, NO_MOTION, type Grey } from './video-stabiliser.ts';

let prev: Grey | null = null;
self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.reset) { prev = null; return; }
  const cur: Grey = { data: m.data, width: m.width, height: m.height };
  const motion = prev && prev.width === cur.width && prev.height === cur.height ? estimateMotion(prev, cur) : { ...NO_MOTION };
  prev = cur;
  (self as unknown as Worker).postMessage({ frame: m.frame, motion });
};
