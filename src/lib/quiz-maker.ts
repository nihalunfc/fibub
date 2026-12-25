// Pure logic for the Quiz maker (#T1251). No DOM.
export type QType = 'mc' | 'tf' | 'short';
export type MQ = { type: QType; q: string; opts: string[]; correct: number; answers: string };

export const blank = (type: QType = 'mc'): MQ => ({ type, q: '', opts: type === 'mc' ? ['', '', '', ''] : [], correct: 0, answers: '' });
/** Lower case, no accents, no punctuation, single spaces: so "The  Cat." matches "the cat". */
export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\s.-]/gu, '').replace(/\.(?!\d)/g, '').replace(/\s+/g, ' ').trim();
export const accepted = (q: MQ) => q.answers.split(/[\n;|]/).map((x) => x.trim()).filter(Boolean);
/** What is wrong with a question, or '' when it can be used. */
export function problem(q: MQ): string {
  if (!q.q.trim()) return 'has no question text';
  if (q.type === 'mc') { const o = q.opts.map((x) => x.trim()); if (o.filter(Boolean).length < 2) return 'needs at least 2 choices'; if (!o[q.correct]) return 'needs its correct choice marked'; }
  if (q.type === 'short' && !accepted(q).length) return 'needs at least one accepted answer';
  return '';
}
/** Is the typed or chosen reply right? For mc and tf, reply is the index. */
export function isRight(q: MQ, reply: string | number): boolean {
  if (q.type === 'short') return accepted(q).some((a) => norm(a) === norm(String(reply)));
  return Number(reply) === q.correct;
}
export const answerText = (q: MQ) => q.type === 'tf' ? (q.correct === 0 ? 'True' : 'False') : q.type === 'mc' ? `${String.fromCharCode(65 + q.correct)}. ${q.opts[q.correct]}` : accepted(q).join(' or ');
export function shuffle<T>(a: T[], rnd: () => number = Math.random) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
/** Shuffle the blank-free choices of a multiple-choice question, keeping the right one marked. */
export function shuffleOpts(q: MQ, rnd: () => number = Math.random): MQ {
  if (q.type !== 'mc') return q;
  const items = q.opts.map((o, i) => ({ o, ok: i === q.correct })).filter((x) => x.o.trim());
  const s = shuffle(items, rnd); return { ...q, opts: s.map((x) => x.o), correct: s.findIndex((x) => x.ok) };
}
/** Read a quiz file; anything that is not a valid quiz returns an error text. */
export function fromJson(text: string): { title: string; questions: MQ[] } | string {
  let d: any; try { d = JSON.parse(text); } catch { return 'That is not a quiz file (it is not valid JSON).'; }
  const arr = Array.isArray(d) ? d : d?.questions; if (!Array.isArray(arr) || !arr.length) return 'No questions were found in that file.';
  if (arr.length > 200) return 'That file has more than 200 questions.';
  const qs: MQ[] = arr.map((x: any) => { const t: QType = x?.type === 'tf' || x?.type === 'short' ? x.type : 'mc'; const b = blank(t); return { type: t, q: String(x?.q ?? '').slice(0, 500), opts: t === 'mc' ? Array.from({ length: Math.max(2, Math.min(8, Array.isArray(x?.opts) ? x.opts.length : 4)) }, (_, i) => String(x?.opts?.[i] ?? '').slice(0, 200)) : [], correct: Math.max(0, Math.floor(Number(x?.correct) || 0)), answers: String(x?.answers ?? b.answers).slice(0, 300) }; });
  return { title: String(d?.title ?? 'My quiz').slice(0, 80), questions: qs };
}
