// ER wait companion (#T1082, prototype): warning signs to report to the triage nurse while waiting, and the note
// to show them. It never assigns a triage level or gives medical advice: every red sign leads to "tell the nurse now".
// Wording is fibub's own, after the public warning-sign lists that emergency departments and health lines publish.

export type Sign = { id: string; text: string; who: 'all' | 'adult' | 'child' };

export const SIGNS: Sign[] = [
  { id: 'chest', text: 'Chest pain, pressure or tightness that is new or worse', who: 'all' },
  { id: 'breath', text: 'Harder to breathe, or cannot finish a sentence', who: 'all' },
  { id: 'stroke', text: 'Face drooping, weakness in an arm or leg, or slurred or muddled speech', who: 'all' },
  { id: 'faint', text: 'Fainted, or feels about to faint', who: 'all' },
  { id: 'drowsy', text: 'Confused, very drowsy or hard to keep awake', who: 'all' },
  { id: 'bleed', text: 'Bleeding that will not stop, or vomiting or coughing up blood', who: 'all' },
  { id: 'pain', text: 'Pain that has suddenly become much worse', who: 'all' },
  { id: 'seizure', text: 'A seizure (fit)', who: 'all' },
  { id: 'rash', text: 'A new rash that does not fade when pressed, with a fever', who: 'all' },
  { id: 'allergy', text: 'Swelling of the lips, face or tongue, or a tight throat', who: 'all' },
  { id: 'harm', text: 'Thoughts of harming yourself or someone else', who: 'adult' },
  { id: 'floppy', text: 'Floppy, hard to wake, or not responding as usual', who: 'child' },
  { id: 'work', text: 'Breathing fast or noisily, grunting, or skin pulling in between the ribs', who: 'child' },
  { id: 'blue', text: 'Blue, grey or very pale lips or skin', who: 'child' },
  { id: 'drink', text: 'Will not drink, or much less pee (fewer wet diapers) than usual', who: 'child' },
];

export const signsFor = (who: 'adult' | 'child') => SIGNS.filter((s) => s.who === 'all' || s.who === who);

export type Check = { at: Date; pain: number | null; signs: string[]; note: string };

export type Alert = 'now' | 'tell' | 'none';

/** 'now' if any warning sign; 'tell' if pain rose by 3 or more since check-in or something new was written; else 'none'. */
export function alertFor(check: Check, startPain: number | null): Alert {
  if (check.signs.length) return 'now';
  if (check.pain != null && startPain != null && check.pain - startPain >= 3) return 'tell';
  if (check.note.trim()) return 'tell';
  return 'none';
}

export const hhmm = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function waited(from: Date, to: Date): string {
  const m = Math.max(0, Math.round((to.getTime() - from.getTime()) / 60000));
  const h = Math.floor(m / 60);
  return h ? `${h} h ${m % 60} min` : `${m} min`;
}

/** The plain note to show the triage nurse. */
export function nurseNote(o: { reason: string; who: 'adult' | 'child'; start: Date; startPain: number | null; checks: Check[]; now: Date }): string {
  const lines = [`Checked in at triage: ${hhmm(o.start)} (waited ${waited(o.start, o.now)}).`];
  if (o.reason.trim()) lines.push(`Came in for: ${o.reason.trim()}.`);
  if (o.who === 'child') lines.push('Patient is a child.');
  if (o.startPain != null) lines.push(`Pain at check-in: ${o.startPain}/10.`);
  for (const c of o.checks) {
    const bits: string[] = [];
    if (c.pain != null) bits.push(`pain ${c.pain}/10`);
    for (const id of c.signs) { const s = SIGNS.find((x) => x.id === id); if (s) bits.push(s.text.toLowerCase()); }
    if (c.note.trim()) bits.push(c.note.trim());
    lines.push(`${hhmm(c.at)}: ${bits.length ? bits.join('; ') : 'no change'}.`);
  }
  return lines.join('\n');
}
