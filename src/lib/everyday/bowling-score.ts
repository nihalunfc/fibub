// Ten-pin bowling scoring and validation. Plain maths, no DOM.
export type Frame = { pins: number[]; marks: string[]; score: number | null };
export type Game = { frames: Frame[]; total: number; complete: boolean; rackLeft: number; frameNo: number; error: string | null; tokens: string[] };

// Read a roll string such as "X 9/ 8- X" (spaces and | ignored; X strike, / spare, - or 0 miss, 1-9 pins).
export const tokenise = (s: string) => [...s.replace(/[\s|,]/g, '').toUpperCase()];

export const scoreGame = (input: string | string[]): Game => {
  const tokens = Array.isArray(input) ? input : tokenise(input);
  const frames: Frame[] = [];
  const flat: number[] = []; const starts: number[] = [];
  let f = 0, ball = 0, rack = 10, refreshes = 0, error: string | null = null;
  let cur: Frame = { pins: [], marks: [], score: null };
  const used: string[] = [];
  starts.push(0);
  for (const t of tokens) {
    if (f >= 10) { error = 'Too many rolls: the game is over after the 10th frame.'; break; }
    let pins: number;
    if (t === 'X') { if (rack !== 10) { error = `Frame ${f + 1}: a strike (X) needs all 10 pins standing, but only ${rack} were.`; break; } pins = 10; }
    else if (t === '/') { if (rack === 10) { error = `Frame ${f + 1}: a spare (/) needs a first ball in the rack before it.`; break; } pins = rack; }
    else if (t === '-') pins = 0;
    else if (/^[0-9]$/.test(t)) pins = Number(t);
    else { error = `"${t}" is not a bowling symbol. Use X, /, - or a number 0 to 9.`; break; }
    if (pins > rack) { error = `Frame ${f + 1}: only ${rack} pin${rack === 1 ? ' was' : 's were'} standing, so ${pins} is impossible.`; break; }
    const before = rack;
    cur.marks.push(pins === before ? (before === 10 ? 'X' : '/') : pins === 0 ? '-' : String(pins));
    cur.pins.push(pins); flat.push(pins); used.push(t);
    rack -= pins; ball++;
    let done = false;
    if (f < 9) { if (rack === 0 || ball === 2) done = true; }
    else {
      if (rack === 0) { rack = 10; refreshes++; }
      if (ball === 3 || (ball === 2 && refreshes === 0)) done = true;
    }
    if (done) { frames.push(cur); f++; ball = 0; rack = 10; cur = { pins: [], marks: [], score: null }; starts.push(flat.length); }
  }
  if (cur.pins.length && f < 10) frames.push(cur);
  // Scores, using the rolls that follow each frame for strikes and spares.
  let run = 0, ok = true;
  frames.forEach((fr, i) => {
    const s = starts[i], complete = i < f;
    let sc: number | null = null;
    if (complete) {
      if (i === 9) sc = fr.pins.reduce((a, b) => a + b, 0);
      else if (fr.pins[0] === 10) sc = flat[s + 1] !== undefined && flat[s + 2] !== undefined ? 10 + flat[s + 1] + flat[s + 2] : null;
      else if (fr.pins[0] + fr.pins[1] === 10) sc = flat[s + 2] !== undefined ? 10 + flat[s + 2] : null;
      else sc = fr.pins[0] + fr.pins[1];
    }
    if (sc === null) ok = false;
    if (ok && sc !== null) { run += sc; fr.score = run; }
  });
  return { frames, total: run, complete: f >= 10, rackLeft: rack, frameNo: Math.min(f + 1, 10), error, tokens: used };
};
