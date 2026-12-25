// Pure helpers for the online piano: note numbers, names, computer-key map, recording.
const LETTER = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
const SARGAM = ['Sa', 're', 'Re', 'ga', 'Ga', 'Ma', 'Ma#', 'Pa', 'dha', 'Dha', 'ni', 'Ni'];
export type Names = 'letters' | 'solfege' | 'sargam';
export const BLACK_PC = [1, 3, 6, 8, 10];
const WHITE_PC = [0, 2, 4, 5, 7, 9, 11];

export function isBlack(midi: number): boolean { return BLACK_PC.includes(((midi % 12) + 12) % 12); }
/** Frequency in Hz, equal temperament, A4 = 440 (MIDI 69). */
export function midiFreq(midi: number, a4 = 440): number { return a4 * Math.pow(2, (midi - 69) / 12); }
/** Note name without octave, in the chosen naming style. Sargam takes Sa = C. */
export function noteName(midi: number, style: Names = 'letters'): string {
  const pc = ((midi % 12) + 12) % 12;
  return (style === 'solfege' ? SOLFEGE : style === 'sargam' ? SARGAM : LETTER)[pc];
}
/** Name with octave number (scientific: middle C = C4). */
export function fullName(midi: number): string { return LETTER[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1); }

/** Keys for a keyboard that starts on a C: octaves*7 white keys, black keys in between. */
export function buildKeys(startMidi: number, octaves: number): { midi: number; black: boolean; whiteIndex: number }[] {
  const out: { midi: number; black: boolean; whiteIndex: number }[] = [];
  let w = 0;
  const n = octaves * 12;
  for (let i = 0; i < n; i++) {
    const m = startMidi + i, b = isBlack(m);
    if (!b) { out.push({ midi: m, black: false, whiteIndex: w }); w++; } else out.push({ midi: m, black: true, whiteIndex: w - 1 });
  }
  return out;
}

/** Computer keys: the A row plays white keys, the Q and W row plays the black keys above them. */
export const WHITE_KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"];
export const BLACK_KEYS: Record<number, string> = { 0: 'w', 1: 'e', 3: 't', 4: 'y', 5: 'u', 7: 'o', 8: 'p' };
export function keyToMidi(key: string, startMidi: number): number | null {
  const k = key.toLowerCase();
  let i = WHITE_KEYS.indexOf(k);
  if (i >= 0) return startMidi + Math.floor(i / 7) * 12 + WHITE_PC[i % 7];
  for (const [wi, c] of Object.entries(BLACK_KEYS)) if (c === k) { i = +wi; return startMidi + Math.floor(i / 7) * 12 + WHITE_PC[i % 7] + 1; }
  return null;
}
/** The computer key that plays a note, or '' if none. */
export function midiToKey(midi: number, startMidi: number): string {
  for (const k of [...WHITE_KEYS, ...Object.values(BLACK_KEYS)]) if (keyToMidi(k, startMidi) === midi) return k;
  return '';
}

/** Last notes played, newest last, at most max. */
export function pushRecent(list: string[], name: string, max = 12): string[] { const a = [...list, name]; return a.slice(Math.max(0, a.length - max)); }

export type Ev = { t: number; midi: number; on: boolean };
/** Shift a recording so it starts at time 0 (no silence at the start), times in ms. */
export function normalizeRecording(ev: Ev[]): Ev[] {
  if (!ev.length) return [];
  const t0 = Math.min(...ev.map((e) => e.t));
  return ev.map((e) => ({ ...e, t: e.t - t0 })).sort((a, b) => a.t - b.t);
}
export function recordingLength(ev: Ev[]): number { return ev.length ? Math.max(...ev.map((e) => e.t)) - Math.min(...ev.map((e) => e.t)) : 0; }
/** How many octaves fit: 2 on phones, 3 on tablets, 4 on wide screens. */
export function octavesFor(width: number): number { return width < 560 ? 2 : width < 860 ? 3 : 4; }
/** First C for a number of octaves (C4 for 2 octaves, else C3). */
export function defaultStart(octaves: number): number { return octaves <= 2 ? 60 : 48; }
