// Flight delay compensation rules: EU261, UK261 and Canada APPR. Plain TypeScript, no DOM. #T1980
// Not legal advice. Amounts and rules change: check the official source before claiming.
export type Region = 'eu' | 'uk' | 'ca' | 'other';
export type Event = 'delay' | 'cancel' | 'denied';
export type Verdict = 'owed' | 'depends' | 'no' | 'outside';
export interface Input {
  km: number; event: Event; delayH: number; // hours late at the final destination (after rerouting, for a cancellation)
  noticeDays: number; // cancellation: days before departure you were told
  from: Region; to: Region; carrier: Region; large: boolean; reason: string;
}
export interface Result { regime: 'EU261' | 'UK261' | 'APPR'; currency: 'EUR' | 'GBP' | 'CAD'; amount: number; verdict: Verdict; notes: string[]; }

export const REASONS: { id: string; name: string; cls: 'excl' | 'incl' | 'maybe' | 'none'; say: string }[] = [
  { id: 'none', name: 'Not told / not sure', cls: 'none', say: 'The airline has not said why, or you do not know.' },
  { id: 'technical', name: 'Technical fault with the aircraft', cls: 'incl', say: 'Most technical problems are not "extraordinary", so the airline normally still pays.' },
  { id: 'crew', name: 'Crew shortage or crew out of hours', cls: 'incl', say: 'Normal airline operations: the airline normally still pays.' },
  { id: 'ownstrike', name: 'Strike by the airline\'s own staff', cls: 'incl', say: 'A strike by the airline\'s own staff is not normally extraordinary.' },
  { id: 'late-aircraft', name: 'Aircraft arrived late from an earlier flight', cls: 'maybe', say: 'Depends on what delayed the earlier flight.' },
  { id: 'extstrike', name: 'Strike by others (airport, air traffic)', cls: 'maybe', say: 'External strikes can count as extraordinary; the airline must show it could not avoid the delay.' },
  { id: 'other', name: 'Something else', cls: 'maybe', say: 'The airline must prove the cause was extraordinary and could not be avoided.' },
  { id: 'weather', name: 'Bad weather', cls: 'excl', say: 'Weather that makes the flight unsafe usually counts as extraordinary: no compensation.' },
  { id: 'atc', name: 'Air traffic control decision', cls: 'excl', say: 'Air traffic management decisions usually count as extraordinary.' },
  { id: 'security', name: 'Security risk or political unrest', cls: 'excl', say: 'Usually counts as extraordinary.' },
  { id: 'safety', name: 'Required for safety (Canada wording)', cls: 'excl', say: 'Under APPR a delay required for safety is not compensated.' },
];
const cls = (id: string) => REASONS.find((r) => r.id === id)?.cls ?? 'none';
const say = (id: string) => REASONS.find((r) => r.id === id)?.say ?? '';

/** EU261 (Art. 7) amount in euros for the distance band, before the 50% cut. */
export function euAmount(km: number, intraEu: boolean, delayH: number, event: Event): number {
  if (!(km > 0)) return NaN;
  if (km <= 1500) return 250;
  if (km <= 3500 || intraEu) return 400;
  // over 3,500 km outside the EU: 600, but 300 for a 3 to 4 hour arrival delay (delay claims only)
  return event === 'delay' && delayH < 4 ? 300 : 600;
}
/** Arrival-delay limit (hours) under which a re-routed passenger gets only 50% (EU261 Art. 7(2)). */
export const halfLimit = (km: number) => (km <= 1500 ? 2 : km <= 3500 ? 3 : 4);

export function ukAmount(km: number, delayH: number): number {
  if (!(km > 0)) return NaN;
  if (km <= 1500) return 220;
  if (km <= 3500) return 350;
  return delayH < 4 ? 260 : 520;
}
/** APPR delay or cancellation amount in Canadian dollars by arrival delay and airline size. */
export function apprAmount(delayH: number, large: boolean): number {
  if (delayH < 3) return 0;
  const i = delayH < 6 ? 0 : delayH < 9 ? 1 : 2;
  return (large ? [400, 700, 1000] : [125, 250, 500])[i];
}

const finish = (r: Result, reason: string, extra: string[]): Result => {
  const c = cls(reason);
  r.notes.push(...extra);
  if (r.amount > 0) {
    if (c === 'excl') { r.verdict = 'no'; r.notes.push(say(reason) + ' The amount shown is what it would be without that reason.'); }
    else if (c === 'maybe' || c === 'none') { r.verdict = 'depends'; r.notes.push(say(reason)); }
    else { r.verdict = 'owed'; r.notes.push(say(reason)); }
  } else r.verdict = 'no';
  return r;
};

export function check(i: Input): Result[] {
  const out: Result[] = [];
  const intraEu = i.from === 'eu' && i.to === 'eu';
  if (i.from === 'eu' || (i.to === 'eu' && i.carrier === 'eu')) {
    const r: Result = { regime: 'EU261', currency: 'EUR', amount: 0, verdict: 'no', notes: [] };
    const ex: string[] = [];
    let amt = euAmount(i.km, intraEu, i.delayH, i.event);
    if (i.event === 'delay') { if (i.delayH < 3) { amt = 0; ex.push('EU261 pays for an arrival at least 3 hours late. Under 3 hours there is no money, but the airline still owes meals and help.'); } }
    else {
      if (i.event === 'cancel') {
        const n = i.noticeDays;
        if (n >= 14) { amt = 0; ex.push('Told 14 or more days ahead: no compensation.'); }
        else if (n >= 7 && i.delayH < 4) { amt = 0; ex.push('Told 7 to 13 days ahead and re-routed to arrive under 4 hours late: no compensation.'); }
        else if (n < 7 && i.delayH < 2) { amt = 0; ex.push('Told under 7 days ahead and re-routed to arrive under 2 hours late: no compensation.'); }
      }
      if (amt > 0 && i.delayH < halfLimit(i.km)) { amt = amt / 2; ex.push(`Re-routed to arrive under ${halfLimit(i.km)} hours late: the airline may cut the amount by 50%.`); }
    }
    if (i.event === 'denied') ex.push('Only involuntary denied boarding counts (you had a confirmed booking and checked in on time).');
    r.amount = amt || 0; out.push(finish(r, i.reason, ex));
  }
  if (i.from === 'uk' || (i.to === 'uk' && i.carrier === 'uk')) {
    const r: Result = { regime: 'UK261', currency: 'GBP', amount: 0, verdict: 'no', notes: [] };
    const ex: string[] = [];
    let amt = ukAmount(i.km, i.delayH);
    if (i.event === 'delay') { if (i.delayH < 3) { amt = 0; ex.push('UK261 pays for an arrival at least 3 hours late.'); } }
    else {
      if (i.event === 'cancel') {
        const n = i.noticeDays;
        if (n >= 14) { amt = 0; ex.push('Told 14 or more days ahead: no compensation.'); }
        else if (n >= 7 && i.delayH < 4) { amt = 0; ex.push('Told 7 to 13 days ahead and re-routed to arrive under 4 hours late: no compensation.'); }
        else if (n < 7 && i.delayH < 2) { amt = 0; ex.push('Told under 7 days ahead and re-routed to arrive under 2 hours late: no compensation.'); }
      }
      if (amt > 0 && i.delayH < halfLimit(i.km)) { amt = amt / 2; ex.push(`Re-routed to arrive under ${halfLimit(i.km)} hours late: the amount may be cut by 50%.`); }
    }
    r.amount = amt || 0; out.push(finish(r, i.reason, ex));
  }
  if (i.from === 'ca' || i.to === 'ca') {
    const r: Result = { regime: 'APPR', currency: 'CAD', amount: 0, verdict: 'no', notes: [] };
    const ex: string[] = [];
    if (i.event === 'denied') { ex.push('Denied-boarding amounts under APPR are higher and set by a different table. This tool does not work them out: read the Canadian Transportation Agency page.'); r.verdict = 'depends'; r.notes.push(...ex); out.push(r); }
    else {
      let amt = apprAmount(i.delayH, i.large);
      if (i.event === 'cancel' && i.noticeDays >= 14) { amt = 0; ex.push('Told 14 or more days ahead: no compensation under APPR.'); }
      if (i.delayH < 3) ex.push('APPR pays when you reach your destination 3 or more hours late.');
      ex.push('APPR pays only when the cause was within the airline\'s control and not required for safety. Distance does not matter.');
      r.amount = amt; out.push(finish(r, i.reason, ex));
    }
  }
  return out;
}
