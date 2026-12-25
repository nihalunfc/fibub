// Interview question bank (fibub's own wording) and small helpers. Plain TypeScript, no DOM.
export const BANK: Record<string, { name: string; star: boolean; qs: string[] }> = {
  behavioural: { name: 'Behavioural (use STAR)', star: true, qs: [
    'Tell me about a time you disagreed with a colleague. How did you handle it?',
    'Describe a time you missed a deadline or nearly did. What happened next?',
    'Give an example of a time you took the lead without being asked.',
    'Tell me about a mistake you made at work and what you learned from it.',
    'Describe a time you had to learn something new very quickly.',
    'Tell me about a time you dealt with a difficult customer or client.',
    'Give an example of when you had to work with limited information to make a decision.',
    'Describe a time you helped a teammate who was struggling.',
    'Tell me about a goal you set and how you reached it.',
    'Describe a time you had several priorities at once. How did you choose?',
  ] },
  common: { name: 'Common questions', star: false, qs: [
    'Tell me about yourself.',
    'Why do you want this job?',
    'Why do you want to work for us?',
    'What are your greatest strengths?',
    'What is a weakness you are working on?',
    'Where do you see yourself in five years?',
    'Why did you leave your last job, or why are you looking to move?',
    'What do you know about our organisation?',
    'What are your salary expectations?',
    'Do you have any questions for us?',
  ] },
  analyst: { name: 'Analyst', star: false, qs: [
    'Walk me through how you would check a new data set before using it.',
    'How would you explain a technical result to someone who does not work with numbers?',
    'Tell me about an analysis that changed a decision.',
    'How do you deal with missing or messy data?',
    'A report shows sales fell 10% last month. How do you find out why?',
    'What is the difference between correlation and causation? Give an example.',
    'Which tools do you use for analysis and why?',
    'How do you make sure your numbers are right before you share them?',
  ] },
  it: { name: 'IT and software', star: false, qs: [
    'Describe how you would troubleshoot a problem you have never seen before.',
    'Explain a technical idea to a non-technical person.',
    'Tell me about a system you built or supported and what went wrong with it.',
    'How do you keep your skills current?',
    'How do you handle a bug you cannot reproduce?',
    'What do you do when the deadline is close and the code is not ready?',
    'Describe how you protect data and keep systems secure in your work.',
    'How would you review someone else\'s work, and how do you take feedback on yours?',
  ] },
  retail: { name: 'Retail and customer service', star: false, qs: [
    'How would you greet a customer who is clearly upset?',
    'Tell me about a time you went the extra mile for a customer.',
    'What would you do if a customer asks for something we do not stock?',
    'How do you stay calm and friendly during a very busy shift?',
    'How would you handle a queue that is getting longer while a till is down?',
    'Why do you want to work in retail?',
    'What would you do if you saw a colleague breaking a store rule?',
    'Are you comfortable working weekends and evenings?',
  ] },
  health: { name: 'Health and care', star: false, qs: [
    'Why do you want to work in healthcare?',
    'How would you comfort a patient who is anxious or in pain?',
    'Tell me about a time you worked as part of a care team.',
    'How do you keep patient information private?',
    'What would you do if you thought a colleague was not following safe practice?',
    'How do you cope with the emotional side of this work?',
    'Describe how you would handle several patients needing you at once.',
    'How do you communicate with a patient who does not speak your language well?',
  ] },
};
export const STAR = [
  ['S', 'Situation', 'Where and when? Set the scene in one or two sentences.'],
  ['T', 'Task', 'What was your job or goal? What was at stake?'],
  ['A', 'Action', 'What did YOU do, step by step? Say "I", not "we".'],
  ['R', 'Result', 'What happened? Add a number if you can, and what you learned.'],
];
export function pool(cat: string, mine: string, useMine: boolean): string[] {
  const own = mine.split('\n').map((s) => s.trim()).filter(Boolean);
  const base = cat === 'all' ? Object.values(BANK).flatMap((c) => c.qs) : cat === 'mine' ? [] : BANK[cat]?.qs || [];
  return useMine || cat === 'mine' ? [...base, ...own] : base;
}
/** A random question that is not the one just shown (when there is another). */
export function pick(qs: string[], not = '', rnd = Math.random): string {
  if (!qs.length) return '';
  const rest = qs.filter((q) => q !== not);
  const from = rest.length ? rest : qs;
  return from[Math.floor(rnd() * from.length)];
}
export const fmt = (s: number) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
export const secs = (v: string, lo: number, hi: number, d: number) => { const n = Number(v); return v.trim() !== '' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d; };
