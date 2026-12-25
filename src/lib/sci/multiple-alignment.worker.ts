// Runs the multiple alignment off the page's main thread so a big set does not freeze the page.
import { align, type Seq, type Opts } from './multiple-alignment';
self.onmessage = (e: MessageEvent<{ seqs: Seq[]; opts: Opts }>) => {
  try {
    const r = align(e.data.seqs, e.data.opts);
    (self as unknown as Worker).postMessage({ ok: true, names: r.names, aligned: r.aligned, kind: r.kind, newick: r.guide.newick, sp: r.sp, spBefore: r.spBefore, improved: r.improved, rounds: r.refinedRounds, notes: r.notes, ms: r.ms });
  } catch (err) { (self as unknown as Worker).postMessage({ ok: false, message: (err as Error).message }); }
};
