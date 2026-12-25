// Figures for src/blog/discoveries/bai-ipa-initials-and-romanisation-check.md, made with the symbol tables and
// naming functions of the IPA keyboard (src/lib/sci/ipa.ts: SEGMENTS, nameOf, describe, inventory, codePoints,
// ipaToXsampa, xsampaToIpa, TONES).
// Run: node scripts/blog-figures/bai-ipa-initials-and-romanisation-check.mjs
import fs from 'node:fs';
import * as I from '../../src/lib/sci/ipa.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bai-ipa-initials-and-romanisation-check.md', import.meta.url);

// ---- Inputs from the paper: Yang, Xue, Sun, Luo and Yang (2025), SHS Web of Conferences 210: 04003,
// doi:10.1051/shsconf/202521004003 (CC BY 4.0). Section 2.1's 23 initials as the paper spells them, and
// Table 1's initial-to-script pairs. "ph" etc. are the paper's own spelling with a plain letter h.
const INITIALS = ['p', 'ph', 'm', 'f', 'v', 'ts', 'tsh', 's', 'z', 't', 'th', 'n', 'l', 'tɕ', 'tɕh', 'ȵ', 'ɕ', 'j', 'k', 'kh', 'ŋ', 'x', 'ɣ'];
const SCRIPT = { p: 'b', ph: 'p', m: 'm', f: 'f', v: 'v', ts: 'z', tsh: 'c', s: 's', z: 'ss', t: 'd', th: 't', n: 'n', l: 'l', 'tɕ': 'j', 'tɕh': 'q', 'ȵ': 'ni', 'ɕ': 'x', j: 'y', k: 'g', kh: 'k', 'ŋ': 'ng', x: 'h', 'ɣ': 'hh' };
// Section 2.1's eight tone values (Chao digits) and the tone letters Table 3 pairs them with.
const TONES = [['55', 'l'], ['35', 'f'], ['33', 'x'], ['31', 't'], ['32', 'z'], ['42', 'p'], ['44', '(none)'], ['21', 'd']];
// Vowel symbols the paper uses (Table 2 and the text), and the apical symbol from its worked examples.
const VOWELS = ['i', 'e', 'o', 'a', 'u', 'ɯ', 'v', 'ɔ', 'ɹ', 'ɿ'];

// ---- Writing the paper's spellings in strict IPA: a plain h after a stop is an aspiration mark, and a
// two-letter stop + fricative is an affricate with a tie bar. This is OUR transcription of the paper's forms.
const STRICT = (s) => s.replace(/^(t)(s|ɕ)/, '$1͡$2').replace(/h$/, (m, o, str) => (str.length > 1 ? 'ʰ' : 'h'));
const strictOf = Object.fromEntries(INITIALS.map((s) => [s, s === 'h' ? 'h' : STRICT(s)]));

const charName = (ch) => I.nameOf(ch);
const nameSeq = (s) => [...s].map((ch) => ({ ch, code: I.codePoints(ch), name: charName(ch) }));
const tellAll = (s) => nameSeq(s).every((p) => p.name);

// Which of the paper's own spellings is a single IPA symbol the tool knows?
const asPrinted = INITIALS.map((s) => ({
  s, chars: [...s].length, code: I.codePoints(s), whole: I.nameOf(s), pieces: nameSeq(s),
  allKnown: tellAll(s), hasAsciiH: /h/.test(s) && s.length > 1,
}));
const singleIpa = asPrinted.filter((r) => r.whole);
const multiChar = asPrinted.filter((r) => r.chars > 1);
const unknownChar = asPrinted.flatMap((r) => r.pieces.filter((p) => !p.name)).map((p) => `${p.ch} (${p.code})`);

// The same inventory in strict IPA: every character named, or not.
const strict = INITIALS.map((s) => { const t = strictOf[s]; return { s, t, pieces: nameSeq(t), ok: tellAll(t), desc: nameSeq(t).map((p) => p.name ?? `no IPA name for ${p.code}`).join(' + ') }; });
const strictOkCount = strict.filter((r) => r.ok).length;

// X-SAMPA round trip on every symbol the paper prints (initials, vowels, strict spellings).
const roundTrip = [...new Set([...INITIALS, ...Object.values(strictOf), ...VOWELS])].map((s) => {
  const xs = I.ipaToXsampa(s), back = I.xsampaToIpa(xs);
  return { s, xs, back, ok: back === s };
});
const rtBad = roundTrip.filter((r) => !r.ok);

// ---- The romanisation read as if it were IPA: does each script letter denote the sound it spells?
const cat = (ph) => {
  const sc = SCRIPT[ph], target = strictOf[ph];
  if ([...sc].length > 1) return { sc, kind: 'not one letter', note: `${sc} is ${[...sc].length} letters` };
  const name = I.nameOf(sc);
  if (!name) return { sc, kind: 'not an IPA letter', note: `${sc} is not on the IPA chart` };
  const want = nameSeq(target).map((p) => p.name).join(' + ');
  return { sc, kind: name === want ? 'same sound' : 'different sound', note: `${sc} = ${name}; the phoneme is ${want}` };
};
const roman = INITIALS.map((ph) => ({ ph, ...cat(ph) }));
const counts = { same: roman.filter((r) => r.kind === 'same sound').length, diff: roman.filter((r) => r.kind === 'different sound').length, multi: roman.filter((r) => r.kind === 'not one letter').length, nonIpa: roman.filter((r) => r.kind === 'not an IPA letter').length };
// Of the "different sound" letters, how many differ only in voicing or only in aspiration?
const voicingOnly = roman.filter((r) => r.kind === 'different sound' && /voiced /.test(I.nameOf(r.sc) ?? '') && /voiceless /.test(nameSeq(strictOf[r.ph])[0].name ?? '')
  && (I.nameOf(r.sc) ?? '').replace('voiced ', '') === (nameSeq(strictOf[r.ph])[0].name ?? '').replace('voiceless ', ''));
const aspirationOnly = roman.filter((r) => r.kind === 'different sound' && strictOf[r.ph].endsWith('ʰ') && I.nameOf(r.sc) === nameSeq(strictOf[r.ph])[0].name);

// ---- Places and manners, from the tool's own tables.
const PLACE_ORDER = [...I.PLACES, 'alveolo-palatal', 'labial-velar', 'labial-palatal', 'epiglottal'];
const MANNER_ORDER = ['plosive', 'affricate', 'nasal', 'trill', 'tap', 'fricative', 'lateral fricative', 'approximant', 'lateral approximant'];
/** Place and manner of a strict spelling: from the tool for a listed segment, else from its last letter. */
const slot = (t) => {
  const base = [...t].filter((ch) => !I.isCombining(ch) && !['ʰ', '͡'].includes(ch)).join('');
  const seg = I.SEGMENTS.find((x) => x.ch === t) ?? I.SEGMENTS.find((x) => x.ch === base);
  if (seg && seg.kind === 'C') return { place: seg.place, manner: t.includes('͡') ? 'affricate' : seg.manner, voice: seg.voice };
  if (t.includes('͡')) { const last = I.SEGMENTS.find((x) => x.ch === t.replace(/^.͡/, '').replace('ʰ', '')); if (last && last.kind === 'C') return { place: last.place, manner: 'affricate', voice: last.voice }; }
  return null;
};
const placed = strict.map((r) => ({ ...r, slot: slot(r.t) })).filter((r) => r.slot);
const unplaced = strict.filter((r) => !slot(r.t));
const px = (p) => PLACE_ORDER.indexOf(p), my = (m) => MANNER_ORDER.indexOf(m);

// Every cell of the IPA chart that the tool's own pulmonic table fills, for context in the figure.
const chartCells = I.PULMONIC.filter((c) => PLACE_ORDER.includes(c.place) && MANNER_ORDER.includes(c.manner));

// ---- Tone letters for the eight Chao values, named by the tool.
const LETTER = { 1: '˩', 2: '˨', 3: '˧', 4: '˦', 5: '˥' };
const tones = TONES.map(([digits, sc]) => {
  const letters = [...digits].map((d) => LETTER[d]).join('');
  return { digits, sc, letters, names: [...letters].map((ch) => I.nameOf(ch)), ok: [...letters].every((ch) => I.nameOf(ch)) };
});

// ---- Figures
const fig1 = chart({
  title: 'The 23 Bai initials on the IPA consonant grid', xLabel: 'Place of articulation', yLabel: 'Manner',
  series: [
    { name: 'IPA chart cells', kind: 'dots', x: chartCells.map((c) => px(c.place) + (c.voice ? 0.18 : -0.18)), y: chartCells.map((c) => my(c.manner)), size: 2, colour: 'var(--muted)', opacity: 0.55 },
    { name: "Bai initials", kind: 'dots', x: placed.map((r) => px(r.slot.place) + (r.slot.voice ? 0.18 : -0.18)), y: placed.map((r) => my(r.slot.manner)), size: 5 },
  ],
  xDomain: [-0.6, 10.6], yDomain: [-0.6, 8.6], yReverse: true,
  xTicks: [0, 1, 3, 6, 8, 11], xFmt: (v) => ({ 0: 'bilab', 1: 'labdent', 3: 'alv', 6: 'palat', 8: 'velar', 11: 'alv-pal' })[Math.round(v)] ?? '',
  yTicks: [0, 1, 2, 5, 7, 8], yFmt: (v) => ({ 0: 'plosive', 1: 'affricate', 2: 'nasal', 5: 'fricative', 7: 'approx', 8: 'lat appr' })[Math.round(v)] ?? '',
  desc: `The paper's 23 initial consonants placed on the IPA grid by place and manner, using the IPA keyboard's own symbol table. Voiceless symbols sit slightly left of their cell, voiced ones slightly right. The plosive row is filled twice over, once plain and once aspirated, and no cell holds a voiced plosive.`, height: 300,
});
const steps = 24;
const fig2 = chart({
  title: 'The eight tones as Chao pitch values', xLabel: 'Through the syllable', yLabel: 'Pitch level (1 low to 5 high)',
  series: tones.map((t) => ({
    name: `${t.digits} ${t.letters}`, kind: 'line',
    x: Array.from({ length: steps + 1 }, (_, i) => i / steps),
    y: Array.from({ length: steps + 1 }, (_, i) => +(+t.digits[0] + (+t.digits[1] - +t.digits[0]) * (i / steps)).toFixed(3)),
    colour: t.digits[0] === t.digits[1] ? 'var(--c-blog)' : +t.digits[1] > +t.digits[0] ? 'var(--c-tools)' : 'var(--ink)',
    label: { text: `${t.digits}`, at: [1, +t.digits[1]], dx: 5, dy: 4 },
    noLegend: true,
  })),
  xDomain: [0, 1.1], yDomain: [0.5, 5.5], xTicks: [0, 0.5, 1], xFmt: (v) => ({ 0: 'start', 0.5: 'middle', 1: 'end' })[v] ?? '',
  yTicks: [1, 2, 3, 4, 5],
  desc: `The paper's eight tone values drawn as Chao pitch contours: three level (blue), one rising and four falling. Each is written here with the IPA tone letters the IPA keyboard supplies, from extra-low to extra-high.`, height: 280,
});
const KIND_Y = { 'same sound': 0, 'different sound': 1, 'not an IPA letter': 2, 'not one letter': 3 };
const fig3 = chart({
  title: 'Reading the romanisation as if it were IPA', xLabel: 'Initial, in the order the paper lists them', yLabel: '',
  series: [
    { name: 'Same sound', kind: 'dots', x: roman.map((r, i) => (r.kind === 'same sound' ? i + 1 : NaN)).filter(Number.isFinite), y: roman.filter((r) => r.kind === 'same sound').map(() => 0), size: 5 },
    { name: 'IPA, other sound', kind: 'dots', x: roman.map((r, i) => (r.kind === 'different sound' ? i + 1 : NaN)).filter(Number.isFinite), y: roman.filter((r) => r.kind === 'different sound').map(() => 1), size: 5 },
    { name: 'Not one letter', kind: 'dots', x: roman.map((r, i) => (r.kind === 'not an IPA letter' || r.kind === 'not one letter' ? i + 1 : NaN)).filter(Number.isFinite), y: roman.filter((r) => r.kind === 'not an IPA letter' || r.kind === 'not one letter').map(() => 2), size: 5, colour: 'var(--muted)' },
  ],
  xDomain: [0, 24], yDomain: [-0.6, 2.6], yReverse: true, xTicks: [1, 5, 10, 15, 20, 23],
  yTicks: [0, 1, 2], yFmt: (v) => ({ 0: 'same', 1: 'differs', 2: 'no letter' })[Math.round(v)] ?? '',
  desc: `Each of the 23 romanised initials, classed by what its script letter means when read as IPA: ${counts.same} stand for the sound they spell, ${counts.diff} are IPA letters for a different sound, and ${counts.multi + counts.nonIpa} are not a single IPA letter.`, height: 250,
});

console.log(JSON.stringify({
  nInitials: INITIALS.length,
  asPrinted: { singleIpa: singleIpa.length, singleIpaList: singleIpa.map((r) => r.s), multiChar: multiChar.map((r) => `${r.s} (${r.code})`), unknownChar },
  aspirates: asPrinted.filter((r) => r.hasAsciiH).map((r) => ({ printed: r.s, code: r.code, strict: strictOf[r.s], strictCode: I.codePoints(strictOf[r.s]), readLiterally: nameSeq(r.s).map((p) => p.name).join(' + ') })),
  strict: { named: strictOkCount, of: INITIALS.length, notNamed: strict.filter((r) => !r.ok).map((r) => ({ s: r.s, t: r.t, desc: r.desc })) },
  affricates: strict.filter((r) => r.t.includes('͡')).map((r) => ({ printed: r.s, strict: r.t, code: I.codePoints(r.t), named: I.nameOf(r.t), desc: r.desc })),
  roundTrip: { tested: roundTrip.length, failed: rtBad.map((r) => ({ s: r.s, xs: r.xs, back: r.back })) },
  roman: { counts, rows: roman.map((r) => `${r.ph} -> ${r.sc}: ${r.kind} (${r.note})`), voicingOnly: voicingOnly.map((r) => `${r.sc} for ${strictOf[r.ph]}`), aspirationOnly: aspirationOnly.map((r) => `${r.sc} for ${strictOf[r.ph]}`) },
  grid: { placed: placed.length, unplaced: unplaced.map((r) => r.s), voicedPlosives: placed.filter((r) => r.slot.manner === 'plosive' && r.slot.voice).length, plosiveCells: placed.filter((r) => r.slot.manner === 'plosive').map((r) => r.t) },
  vowels: VOWELS.map((v) => ({ v, code: I.codePoints(v), name: I.nameOf(v) ?? 'not an IPA symbol' })),
  tones: tones.map((t) => ({ ...t, names: t.names })),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'grid', figure(fig1, "Figure 1. The paper's 23 initial consonants on the IPA grid, placed by the IPA keyboard's own symbol table once the spellings are written in strict IPA. Small grey dots are the cells the IPA chart itself has. The whole voiced-plosive column is empty: Bai's contrast is plain against aspirated, not voiceless against voiced."));
  md = inject(md, 'tones', figure(fig2, 'Figure 2. The eight tone values of section 2.1 drawn as Chao pitch contours, with the IPA tone letters the tool supplies for each digit. Three are level, one rises and four fall.'));
  md = inject(md, 'roman', figure(fig3, 'Figure 3. Every romanised initial read as if its letter were an IPA symbol. Only six letters stand for the sound they spell; thirteen are IPA letters with another value, and four are not a single IPA letter.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
