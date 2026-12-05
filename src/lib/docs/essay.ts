// Essay outline: split a target length into a word budget for each part, and write the outline as text. No DOM.
export type Body = { point: string; topic: string; evidence: string; analysis: string };
export type Outline = {
  prompt: string; target: number; thesis: string; hook: string; background: string;
  bodies: Body[]; counter: boolean; counterClaim: string; rebuttal: string; restate: string; closing: string;
};
export const blankBody = (): Body => ({ point: '', topic: '', evidence: '', analysis: '' });
export const blank = (): Outline => ({ prompt: '', target: 1000, thesis: '', hook: '', background: '', bodies: [blankBody(), blankBody(), blankBody()], counter: true, counterClaim: '', rebuttal: '', restate: '', closing: '' });

export const words = (s: string) => (s.match(/\S+/g) ?? []).length;

export type Budget = { intro: number; bodies: number[]; counter: number; conclusion: number; total: number };
/**
 * Introduction 10%, conclusion 10%, counter-argument 10% (when included), and the rest shared equally between the body
 * paragraphs. Whole numbers that add up exactly to the target (the leftover words go to the first parts).
 */
export function budget(target: number, bodies: number, counter: boolean): Budget | null {
  const t = Math.floor(target);
  if (!Number.isFinite(t) || t < 100 || bodies < 1) return null;
  const intro = Math.round(t * 0.1), conclusion = Math.round(t * 0.1), c = counter ? Math.round(t * 0.1) : 0;
  const rest = t - intro - conclusion - c, base = Math.floor(rest / bodies), extra = rest - base * bodies;
  return { intro, bodies: Array.from({ length: bodies }, (_, i) => base + (i < extra ? 1 : 0)), counter: c, conclusion, total: t };
}

export function toText(o: Outline): string {
  const b = budget(o.target, o.bodies.length, o.counter);
  const w = (n?: number) => (n ? ` (about ${n} words)` : '');
  const line = (label: string, v: string) => (v.trim() ? [`   ${label}: ${v.trim()}`] : []);
  const out: string[] = [o.prompt.trim() ? `ESSAY OUTLINE: ${o.prompt.trim()}` : 'ESSAY OUTLINE'];
  if (b) out.push(`Target length: ${b.total} words`);
  out.push('', `1. Introduction${w(b?.intro)}`, ...line('Hook', o.hook), ...line('Background', o.background), ...line('Thesis', o.thesis));
  o.bodies.forEach((p, i) => out.push('', `${i + 2}. Body paragraph ${i + 1}${p.point.trim() ? ': ' + p.point.trim() : ''}${w(b?.bodies[i])}`, ...line('Topic sentence', p.topic), ...line('Evidence', p.evidence), ...line('Analysis', p.analysis)));
  let n = o.bodies.length + 2;
  if (o.counter) { out.push('', `${n}. Counter-argument${w(b?.counter)}`, ...line('Opposing view', o.counterClaim), ...line('Response', o.rebuttal)); n++; }
  out.push('', `${n}. Conclusion${w(b?.conclusion)}`, ...line('Restate the thesis', o.restate), ...line('Closing thought', o.closing));
  return out.join('\n') + '\n';
}
