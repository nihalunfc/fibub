// Meshes and solves one finite element job off the page's main thread.
import { runJob, convergenceStudy, buildMesh, type Job } from '../../lib/sci/fem-solver';

const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  try {
    if (m.type === 'run') {
      const r = runJob(m.job as Job);
      if (typeof r === 'string') post({ type: 'error', id: m.id, message: r });
      else post({ type: 'done', id: m.id, mesh: r.mesh, sol: r.sol });
    } else if (m.type === 'mesh') {
      const r = buildMesh(m.geometry, { n: m.n, grade: m.grade }); if (typeof r === 'string') post({ type: 'error', id: m.id, message: r, meshOnly: true }); else post({ type: 'mesh', id: m.id, mesh: r });
    } else if (m.type === 'conv') {
      const out: Record<string, unknown> = {};
      for (const o of [1, 2] as const) out['p' + o] = convergenceStudy(o, o === 1 ? [4, 8, 16, 32, 64] : [4, 8, 16, 32]);
      post({ type: 'conv', id: m.id, data: out });
    }
  } catch (e) { post({ type: 'error', id: m.id, message: 'Something went wrong: ' + (e as Error).message }); }
};
