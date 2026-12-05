// Doctor visit prep (#T1084): a one-page sheet for a short appointment, and the referral wait tracker's
// sums (#T1085). Plain text building only: no diagnosis, no advice.

export type VisitType = 'family' | 'walkin' | 'specialist' | 'virtual';
export const VISIT_TYPES: { id: VisitType; name: string; tip: string }[] = [
  { id: 'family', name: 'Family doctor or GP', tip: 'Appointments are often 10 to 15 minutes. Lead with the one problem that matters most; ask to book again for the rest.' },
  { id: 'walkin', name: 'Walk-in or urgent care', tip: 'You may not see this doctor again: bring your medication list and ask them to send notes to your usual doctor.' },
  { id: 'specialist', name: 'Specialist', tip: 'Bring results and scans from other clinics, and ask what happens next and who will follow up.' },
  { id: 'virtual', name: 'Phone or video visit', tip: 'Sit somewhere quiet, have a pen ready, and keep any readings (blood pressure, temperature) to hand.' },
];

export const GOALS = ['Understand what is going on', 'Get tests', 'Start, stop or change a medicine', 'Renew a prescription', 'A referral to a specialist', 'A sick note or form filled in', 'Talk about test results'];

/** Questions many patient-safety groups suggest asking at the end of any visit. Our wording. */
export const ALWAYS_ASK = [
  'What do you think is causing this, and what else could it be?',
  'What should I watch for, and when should I come back or go to emergency?',
  'What are the side effects of any new medicine, and how long until it works?',
  'When and how will I get my test results?',
];

export type Event = { date: string; text: string };
export type Visit = {
  type: VisitType; concern: string; since: string; events: Event[]; better: string; worse: string;
  tried: string; meds: string; allergies: string; goals: string[]; questions: string[]; extra: string; always: boolean;
};

const clean = (s: string) => s.trim().replace(/\s+\n/g, '\n');

/** The sheet as plain text, in the order a doctor reads it. Empty parts are left out. */
export function sheet(v: Visit): string {
  const L: string[] = [];
  if (v.concern.trim()) L.push(`MAIN CONCERN: ${clean(v.concern)}${v.since.trim() ? ` (since ${v.since.trim()})` : ''}`);
  if (v.goals.length) L.push(`WHAT I HOPE TO GET FROM TODAY: ${v.goals.join('; ')}`);
  const ev = v.events.filter((e) => e.text.trim()).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
  if (ev.length) L.push('TIMELINE:\n' + ev.map((e) => `- ${e.date || 'date?'}: ${clean(e.text)}`).join('\n'));
  if (v.better.trim()) L.push(`MAKES IT BETTER: ${clean(v.better)}`);
  if (v.worse.trim()) L.push(`MAKES IT WORSE: ${clean(v.worse)}`);
  if (v.tried.trim()) L.push(`ALREADY TRIED: ${clean(v.tried)}`);
  L.push(`MEDICINES: ${v.meds.trim() ? clean(v.meds) : 'none written'}`);
  L.push(`ALLERGIES: ${v.allergies.trim() ? clean(v.allergies) : 'none written'}`);
  const qs = [...v.questions.filter((q) => q.trim()).map(clean), ...(v.always ? ALWAYS_ASK : [])];
  if (qs.length) L.push('MY QUESTIONS:\n' + qs.map((q, i) => `${i + 1}. ${q}`).join('\n'));
  if (v.extra.trim()) L.push(`ALSO: ${clean(v.extra)}`);
  return L.join('\n\n');
}

/** A rough reading time for the doctor: about 200 words a minute. */
export const readSeconds = (text: string) => Math.round((text.split(/\s+/).filter(Boolean).length / 200) * 60);

// ---------- Referral wait tracker ----------
export type Status = 'sent' | 'confirmed' | 'booked' | 'seen';
export const STATUSES: { id: Status; name: string }[] = [
  { id: 'sent', name: 'Sent, not confirmed' },
  { id: 'confirmed', name: 'Clinic has it, no date' },
  { id: 'booked', name: 'Appointment booked' },
  { id: 'seen', name: 'Seen' },
];
export type Referral = { id: string; specialty: string; clinic: string; phone: string; sent: string; status: Status; appt: string; lastContact: string; note: string };

export const dayDiff = (from: string, to: string) => Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400000);
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

export type Next = { kind: 'call' | 'wait' | 'appt' | 'done'; text: string; date?: string };

/** What to do next. `confirmDays`: chase if not confirmed after this many days; `chaseDays`: chase again after this many days of silence. */
export function nextStep(r: Referral, today: string, confirmDays = 14, chaseDays = 60): Next {
  if (r.status === 'seen') return { kind: 'done', text: 'Seen. Ask for the specialist\u2019s letter to be copied to your family doctor.' };
  if (r.status === 'booked') {
    if (!r.appt) return { kind: 'wait', text: 'Booked: add the date so you get a reminder.' };
    const d = dayDiff(today, r.appt);
    return d >= 0 ? { kind: 'appt', text: d === 0 ? 'Appointment today.' : `Appointment in ${d} day${d === 1 ? '' : 's'}.`, date: r.appt } : { kind: 'call', text: 'The appointment date has passed: mark it seen, or call to rebook.' };
  }
  if (!r.sent) return { kind: 'wait', text: 'Add the date the referral was sent.' };
  const last = r.lastContact && r.lastContact > r.sent ? r.lastContact : r.sent;
  const limit = r.status === 'sent' ? confirmDays : chaseDays;
  const due = addDays(last, limit);
  return dayDiff(today, due) <= 0
    ? { kind: 'call', text: r.status === 'sent' ? `Not confirmed after ${dayDiff(r.sent, today)} days: call the clinic to check they received it.` : `No news for ${dayDiff(last, today)} days: call to ask where you are on the list.`, date: today }
    : { kind: 'wait', text: `Follow up on ${due} if you have not heard.`, date: due };
}

/** A polite follow-up message the patient can read out or send. */
export function followUp(r: Referral, name: string, dob: string, healthId: string): string {
  return [
    `Hello, I am calling about a referral to ${r.specialty || 'your clinic'}${r.clinic ? ` (${r.clinic})` : ''}.`,
    `Patient: ${name || '[your name]'}, date of birth ${dob || '[date of birth]'}${healthId ? `, ${healthId} [number]` : ''}.`,
    `The referral was sent on ${r.sent || '[date]'} by my doctor.`,
    r.status === 'sent' ? 'Could you confirm you have received it, and whether anything is missing?' : 'Could you tell me roughly how long the wait is, and whether I can be added to a cancellation list?',
    'If my symptoms get worse, who should I contact? Thank you.',
  ].join('\n');
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/** All-day calendar reminders for each referral's next step and appointment. */
export function referralIcs(rs: Referral[], today: string): string {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub//referral wait tracker//EN', 'CALSCALE:GREGORIAN'];
  for (const r of rs) {
    const n = nextStep(r, today);
    if (!n.date) continue;
    const d = n.date.replace(/-/g, ''), d2 = addDays(n.date, 1).replace(/-/g, '');
    L.push('BEGIN:VEVENT', `UID:${r.id}-${d}@fibub.com`, `DTSTAMP:${today.replace(/-/g, '')}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`,
      `SUMMARY:${esc(n.kind === 'appt' ? `Appointment: ${r.specialty}` : `Follow up referral: ${r.specialty}`)}`,
      `DESCRIPTION:${esc(`${n.text}${r.clinic ? ' ' + r.clinic : ''}${r.phone ? ' ' + r.phone : ''}`)}`, 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
