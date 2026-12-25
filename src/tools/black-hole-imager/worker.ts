import * as B from '../../lib/sci/black-hole-imager';
type Msg = { cfg: B.Cfg };
const post = (m: unknown, t?: Transferable[]) => (self as unknown as Worker).postMessage(m, t ?? []);
self.onmessage = (ev: MessageEvent<Msg>) => {
  try {
    const cfg = ev.data.cfg, levels = [Math.max(24, Math.round(cfg.res / 8)), Math.max(32, Math.round(cfg.res / 4)), Math.round(cfg.res / 2), cfg.res].filter((v, i, a) => a.indexOf(v) === i && v <= cfg.res);
    for (const lv of levels) {
      const fr = B.newFrame(lv); const c = { ...cfg, res: lv };
      for (let y = 0; y < lv; y += 8) { B.renderRows(c, fr, y, Math.min(lv, y + 8)); }
      post({ kind: 'frame', res: lv, final: lv === cfg.res, rgb: fr.rgb, ring: fr.ring, captured: fr.captured, gmap: fr.gmap }, [fr.rgb.buffer, fr.ring.buffer, fr.captured.buffer, fr.gmap.buffer]);
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
