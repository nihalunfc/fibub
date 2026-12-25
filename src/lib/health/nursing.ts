// Nursing station helper (#T1083, prototype): vital signs flagged against broad age bands, and an SBAR call script
// for phoning the on-call doctor from a remote nursing station. The bands are a rough teaching guide, NOT the
// station's protocol: they have not been clinically validated, and local clinical practice guidelines always win.

export type Band = { id: string; name: string; hr: [number, number]; rr: [number, number]; sbp: [number, number] };

// Broad awake resting ranges by age, as commonly printed in paediatric teaching references.
export const BANDS: Band[] = [
  { id: 'infant', name: 'Baby under 1 year', hr: [100, 160], rr: [30, 60], sbp: [70, 100] },
  { id: 'toddler', name: 'Child 1 to 4 years', hr: [90, 150], rr: [24, 40], sbp: [80, 110] },
  { id: 'child', name: 'Child 5 to 12 years', hr: [70, 120], rr: [18, 30], sbp: [90, 120] },
  { id: 'teen', name: 'Teen 13 to 17 years', hr: [60, 100], rr: [12, 20], sbp: [90, 130] },
  { id: 'adult', name: 'Adult', hr: [60, 100], rr: [12, 20], sbp: [100, 140] },
];

export type Vitals = { hr?: number; rr?: number; sbp?: number; dbp?: number; spo2?: number; temp?: number; gcs?: number; glucose?: number };
export type Flag = { key: keyof Vitals; label: string; value: string; level: 'ok' | 'watch' | 'out' };

const lvl = (v: number, [lo, hi]: [number, number], slack = 0.15): Flag['level'] =>
  v >= lo && v <= hi ? 'ok' : v >= lo * (1 - slack) && v <= hi * (1 + slack) ? 'watch' : 'out';

export function flags(bandId: string, v: Vitals): Flag[] {
  const b = BANDS.find((x) => x.id === bandId) ?? BANDS[4];
  const out: Flag[] = [];
  if (v.hr != null) out.push({ key: 'hr', label: 'Heart rate', value: `${v.hr} /min`, level: lvl(v.hr, b.hr) });
  if (v.rr != null) out.push({ key: 'rr', label: 'Breathing rate', value: `${v.rr} /min`, level: lvl(v.rr, b.rr) });
  if (v.sbp != null) out.push({ key: 'sbp', label: 'Blood pressure', value: `${v.sbp}${v.dbp != null ? '/' + v.dbp : ''} mmHg`, level: lvl(v.sbp, b.sbp, 0.1) });
  if (v.spo2 != null) out.push({ key: 'spo2', label: 'Oxygen saturation', value: `${v.spo2}%`, level: v.spo2 >= 95 ? 'ok' : v.spo2 >= 92 ? 'watch' : 'out' });
  if (v.temp != null) out.push({ key: 'temp', label: 'Temperature', value: `${v.temp} °C`, level: v.temp >= 36 && v.temp < 38 ? 'ok' : v.temp >= 35 && v.temp < 39 ? 'watch' : 'out' });
  if (v.gcs != null) out.push({ key: 'gcs', label: 'GCS', value: `${v.gcs}/15`, level: v.gcs === 15 ? 'ok' : v.gcs >= 13 ? 'watch' : 'out' });
  if (v.glucose != null) out.push({ key: 'glucose', label: 'Blood glucose', value: `${v.glucose} mmol/L`, level: v.glucose >= 4 && v.glucose <= 11 ? 'ok' : v.glucose >= 3 && v.glucose <= 20 ? 'watch' : 'out' });
  return out;
}

export type Sbar = { situation: string; background: string; assessment: string; recommendation: string };

/** The SBAR script for phoning the doctor: Situation, Background, Assessment (with the vitals), Recommendation. */
export function sbar(o: { who: string; age: string; band: string; complaint: string; background: string; findings: string; concern: string; ask: string; v: Vitals }): string {
  const fl = flags(o.band, o.v);
  const vit = fl.map((f) => `${f.label} ${f.value}${f.level === 'out' ? ' (outside the usual range)' : f.level === 'watch' ? ' (borderline)' : ''}`).join(', ');
  return [
    `S (Situation): I am calling about ${o.who || 'a patient'}${o.age ? `, ${o.age}` : ''}, who has ${o.complaint || '[main problem]'}.${o.concern ? ` I am concerned because ${o.concern}.` : ''}`,
    `B (Background): ${o.background || '[relevant history, medications, allergies]'}`,
    `A (Assessment): ${vit ? `Vital signs: ${vit}.` : 'Vital signs: [not entered].'}${o.findings ? ` Findings: ${o.findings}.` : ''}`,
    `R (Recommendation): ${o.ask || '[what you need: advice, a visit, medevac, orders]'}`,
  ].join('\n');
}
