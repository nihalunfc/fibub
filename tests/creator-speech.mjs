// Checks for src/lib/creator/speech.ts (subtitles and cuts from timed words), used by #T2300 auto-captions and
// #T2303 filler-word-remover. Run with `node tests/creator-speech.mjs`.
import { stamp, cues, toSrt, toVtt, findFillers, findGaps, mergeCuts, FILLERS } from '../src/lib/creator/speech.ts';
import { makePieces } from '../src/lib/creator/caption-styler.ts';

let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { fails++; console.log('FAIL  ' + msg); } };
const W = (s) => s.split(' ').map((t, i) => ({ text: t, start: i * 0.5, end: i * 0.5 + 0.4 }));

check(stamp(3723.4567) === '01:02:03,457', 'stamp SRT ' + stamp(3723.4567));
check(stamp(0.05, '.') === '00:00:00.050', 'stamp VTT');
check(stamp(-1) === '00:00:00,000', 'stamp never negative');

const words = W('And so my fellow Americans ask not what your country can do for you. Ask what you can do');
const c = cues(words, { maxWords: 5 });
check(c[0].text === 'And so my fellow Americans', 'first cue has 5 words: ' + c[0].text);
check(c.some((x) => x.text.endsWith('you.')), 'a cue ends at the full stop');
check(c.every((x, i) => i === 0 || x.start >= c[i - 1].end), 'cues never overlap');
const gapWords = [{ text: 'Hello', start: 0, end: 0.4 }, { text: 'there', start: 2, end: 2.3 }];
check(cues(gapWords).length === 2, 'a long pause starts a new cue');
check(cues([{ text: 'Hi', start: 0, end: 0.1 }])[0].end >= 0.7, 'short cue lasts at least minLen');

const srt = toSrt(c);
const back = makePieces(srt, 99);
check(back.length === c.length && back[0].text === c[0].text, 'SRT reads back in the caption styler');
check(toVtt(c).startsWith('WEBVTT\n\n00:00:00.000 --> '), 'VTT header and dot times');

const um = [
  { text: 'So,', start: 0, end: 0.3 }, { text: 'um,', start: 0.4, end: 0.7 }, { text: 'I', start: 0.8, end: 0.9 }, { text: 'I', start: 1.0, end: 1.1 },
  { text: 'think', start: 1.2, end: 1.5 }, { text: 'you', start: 1.6, end: 1.7 }, { text: 'know', start: 1.75, end: 1.9 }, { text: 'it', start: 2, end: 2.1 },
  { text: 'is', start: 2.2, end: 2.3 }, { text: 'like', start: 2.4, end: 2.6 }, { text: 'good.', start: 2.7, end: 3 }, { text: 'Uh', start: 5, end: 5.2 }, { text: 'yes', start: 5.3, end: 5.6 },
];
const sure = new Set(FILLERS.filter((f) => f.sure).map((f) => f.label));
const h1 = findFillers(um, sure);
check(h1.length === 2 && h1[0].text === 'um,' && h1[1].text === 'Uh', 'sure fillers found: ' + h1.map((h) => h.text));
const all = new Set([...FILLERS.map((f) => f.label), 'repeats']);
const h2 = findFillers(um, all).map((h) => h.kind);
check(h2.includes('you know') && h2.includes('like') && h2.includes('repeats') && h2.includes('so (at the start of a sentence)'), 'phrases, repeats and sentence-start so: ' + h2);
check(findFillers([{ text: 'and', start: 0, end: 0.2 }, { text: 'so', start: 0.25, end: 0.4 }, { text: 'on', start: 0.45, end: 0.6 }], all).length === 0, '"and so on" is not a filler');
const g = findGaps(um, 1, 0.2);
check(g.length === 1 && Math.abs(g[0].start - 3.2) < 1e-9 && Math.abs(g[0].end - 4.8) < 1e-9, 'gap between 3.0 and 5.0 trimmed to 3.2-4.8');
const m = mergeCuts([{ start: 1, end: 2 }, { start: 0.1, end: 0.5 }, { start: 1.9, end: 2.5 }], 0.05, 2.4);
check(m.length === 2 && Math.abs(m[0].start - 0.05) < 1e-9 && Math.abs(m[1].end - 2.4) < 1e-9, 'cuts sorted, padded, merged and clamped');

console.log(fails ? `${fails} of ${n} speech checks FAILED` : `All ${n} speech checks passed`);
process.exit(fails ? 1 : 0);
