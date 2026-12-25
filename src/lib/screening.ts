// Breast screening rules by country, as published (checked 19 December 2026). Plain data and date maths, no DOM.
export type Rule = { from: number; to: number; every: number; test: string; how: string };
export type Country = { id: string; name: string; rules: Rule[]; note: string; source: string; url: string };
export const COUNTRIES: Country[] = [
  { id: 'us', name: 'United States (USPSTF)', rules: [{ from: 40, to: 74, every: 2, test: 'mammogram', how: 'recommended (grade B)' }],
    note: 'From 75 the USPSTF says the evidence is not enough to advise for or against; decide with your doctor. For dense breasts it makes no recommendation on extra ultrasound or MRI.',
    source: 'US Preventive Services Task Force, Breast Cancer: Screening, final recommendation, 30 April 2024', url: 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/breast-cancer-screening' },
  { id: 'ca-on', name: 'Canada: Ontario (OBSP)', rules: [{ from: 40, to: 74, every: 2, test: 'mammogram', how: 'self-referral from 40, invitations from 50; usually every 2 years, yearly for some' }],
    note: 'Ontario lowered the self-referral age to 40 in October 2024. Other provinces differ (several also accept self-referral from 40); check your province. The Canadian Task Force draft (2024) advised screening every 2 to 3 years from 50 to 74 and on request from 40.',
    source: 'Ontario Health, Ontario Breast Screening Program (expanded October 2024)', url: 'https://www.ontariohealth.ca/news/breast-cancer-screening-lowering-starting-age' },
  { id: 'uk', name: 'United Kingdom (NHS England)', rules: [{ from: 50, to: 71, every: 3, test: 'mammogram', how: 'invited every 3 years until your 71st birthday' }],
    note: 'After 71 you can ask for a screen every 3 years. Some areas take part in a trial that invites some women from 47 to 73. Scotland, Wales and Northern Ireland run similar programmes.',
    source: 'NHS, Breast screening (mammogram)', url: 'https://www.nhs.uk/tests-and-treatments/breast-screening-mammogram/' },
  { id: 'in', name: 'India (national NCD programme)', rules: [{ from: 30, to: 65, every: 5, test: 'clinical breast examination', how: 'a trained health worker examines the breasts' }],
    note: 'India does not run population mammography screening. Under the national programme, women aged 30 to 65 are offered a clinical breast examination every 5 years at Ayushman Arogya Mandirs (health and wellness centres); a lump or other finding leads to a mammogram or ultrasound.',
    source: 'Ministry of Health and Family Welfare, population-based screening of common NCDs (training module for staff nurses)', url: 'https://aam.mohfw.gov.in/download/document/829bf86e304132dfae9962855c57dcd8.pdf' },
];

/** Ages (from `age` up to the last age of the rule) at which a screen falls, counting from the first eligible age. */
export function screenAges(rule: Rule, age: number): number[] {
  const out: number[] = [];
  for (let a = rule.from; a <= rule.to; a += rule.every) if (a >= age) out.push(a);
  return out;
}
/** Next due date (ISO) from the last screen and the interval in years. */
export function nextDue(last: string, years: number): string {
  const d = new Date(last + 'T12:00:00Z');
  if (Number.isNaN(d.getTime())) return '';
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString().slice(0, 10);
}
export function status(c: Country, age: number) {
  const r = c.rules[0];
  if (age < r.from) return { now: false, text: `Routine ${r.test} screening starts at ${r.from}: in ${r.from - age} year${r.from - age === 1 ? '' : 's'}.` };
  if (age > r.to) return { now: false, text: `Routine invitations stop after ${r.to}. You can still be screened if you and your doctor decide to.` };
  return { now: true, text: `At ${age} you are in the screening ages: ${r.test} every ${r.every} years (${r.how}).` };
}
