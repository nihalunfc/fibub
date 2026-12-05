// Discharge note explainer (#T1086, prototype): pull out the lines of a pasted discharge or after-visit note that
// say what to do next. Pure keyword sorting of the note's own sentences: nothing is added or interpreted.

export type Group = { id: 'followup' | 'meds' | 'return' | 'activity' | 'tests'; name: string; lines: string[] };

const RULES: { id: Group['id']; name: string; re: RegExp }[] = [
  { id: 'return', name: 'When to get help (the note’s own words)', re: /\b(return to|come back|go to (the )?(emergency|er|ed|a&e)|seek (medical|urgent)|call 911|call 999|call 112|if you (have|notice|develop|feel|experience)|warning signs?|red flags?)\b/i },
  { id: 'meds', name: 'Medicines mentioned', re: /\b(\d+(\.\d+)?\s?(mg|mcg|g|ml|units?)\b|tablets?|capsules?|once daily|twice daily|bd|tds|qid|od|prn|as needed|start(ed)?|stop(ped)?|continue|increase|reduce|dose)\b/i },
  { id: 'followup', name: 'Follow-up appointments', re: /\b(follow[- ]?up|appointment|see your (family )?(doctor|gp|physician)|review in|clinic in|in \d+\s?(days?|weeks?|months?)|referr(al|ed))\b/i },
  { id: 'tests', name: 'Tests and results to chase', re: /\b(blood (test|work)|results? (pending|to follow)|repeat( \w+)? (x-?ray|scan|test|blood)|x-?ray|ultrasound|mri|ct scan|biopsy|swab|culture)\b/i },
  { id: 'activity', name: 'Activity, diet and care at home', re: /\b(avoid|do not (lift|drive|drink|bathe|swim)|no (heavy|driving|lifting)|rest|diet|fluids?|wound|dressing|stitches|sutures|shower|weight[- ]bearing|crutches|ice)\b/i },
];

/** Splits the note into sentences and sorts each one into every group it matches. */
export function sortNote(text: string): Group[] {
  const sentences = text.replace(/\r/g, '').split(/(?<=[.!?])\s+|\n+/).map((s) => s.replace(/^[\s•\-*\d.)]+/, '').trim()).filter((s) => s.length > 3);
  return RULES.map((r) => ({ id: r.id, name: r.name, lines: [...new Set(sentences.filter((s) => r.re.test(s)))] }));
}

export const LANGS = ['English (plain)', 'French', 'Hindi', 'Punjabi', 'Tamil', 'Malayalam', 'Gujarati', 'Bengali', 'Urdu', 'Mandarin Chinese', 'Arabic', 'Spanish', 'Tagalog', 'Polish', 'German'];

export function explainPrompt(note: string, lang: string) {
  return {
    system: `You rewrite a hospital discharge or after-visit note so a patient with no medical training can follow it, in ${lang}. Use short sentences, everyday words and headings: What happened, Medicines (start / change / stop, with exact doses and times), Appointments and tests, Care at home, When to get help. Keep every number, dose, date and instruction exactly as written. Never add advice, change a dose, or guess anything the note does not say; if something is unclear, write "Ask your care team: ..." instead. End with: "This is an AI rewrite of your note. Your original note and your care team's advice come first."`,
    user: note.slice(0, 16000),
  };
}
