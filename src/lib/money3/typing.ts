// Typing test maths. A "word" is 5 characters (the usual standard). No DOM.
export interface TypingStats { typed: number; correct: number; errors: number; accuracy: number; gross: number; net: number; wrongWords: string[] }
export function typingStats(target: string, typed: string, seconds: number): TypingStats {
  const t = [...typed], g = [...target];
  let correct = 0;
  const bad = new Set<number>();
  t.forEach((c, i) => { if (c === g[i]) correct++; else bad.add(i); });
  const errors = t.length - correct, min = Math.max(seconds, 1) / 60;
  // words with at least one wrong character
  const wrongWords: string[] = [];
  let pos = 0;
  for (const w of target.split(/(\s+)/)) {
    const len = [...w].length;
    if (w.trim() && [...Array(len).keys()].some((j) => bad.has(pos + j))) wrongWords.push(w);
    pos += len;
    if (pos >= t.length) break;
  }
  return {
    typed: t.length, correct, errors,
    accuracy: t.length ? (correct / t.length) * 100 : 0,
    gross: t.length / 5 / min,
    net: Math.max(0, (t.length / 5 - errors) / min),
    wrongWords: [...new Set(wrongWords)],
  };
}
