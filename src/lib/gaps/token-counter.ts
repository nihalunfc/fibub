// Token counter helpers: text stats, context-window fit, cost, token pieces. No DOM, no tokenizer import here.
export const countWords = (text: string): number => (text.trim() ? text.trim().split(/\s+/).length : 0);
export const countChars = (text: string): number => Array.from(text).length;

export const stats = (text: string, tokens: number) => {
  const words = countWords(text), chars = countChars(text);
  return { tokens, words, chars, tokensPerWord: words ? tokens / words : 0, charsPerToken: tokens ? chars / tokens : 0 };
};

// Estimated cost in a currency unit given a price per 1 million tokens typed by the user.
export const cost = (tokens: number, pricePerMillion: number): number =>
  !(pricePerMillion >= 0) || !(tokens >= 0) ? 0 : (tokens * pricePerMillion) / 1e6;

export const formatMoney = (v: number): string => (v === 0 ? '0' : v >= 0.01 ? v.toFixed(2) : v.toPrecision(2));

// How much of a context window the text uses.
export const fit = (tokens: number, windowSize: number) => {
  const w = windowSize > 0 ? windowSize : 0;
  const pct = w ? (tokens / w) * 100 : 0;
  return { fits: w > 0 && tokens <= w, pct, shownPct: Math.min(100, pct), remaining: Math.max(0, w - tokens), over: Math.max(0, tokens - w) };
};

export const WINDOWS = [4096, 8192, 32768, 128000, 200000, 1000000];

// Split token ids into display pieces. A token can be half of a multi-byte character;
// those are joined with the next tokens until the text is whole. decode is the tokenizer's decode.
export const pieces = (ids: number[], decode: (ids: number[]) => string, max = 2000) => {
  const out: { text: string; n: number }[] = [];
  let pending: number[] = [];
  const lim = Math.min(ids.length, max);
  for (let i = 0; i < lim; i++) {
    pending.push(ids[i]);
    const t = decode(pending);
    if (t.includes('�') && pending.length < 4 && i < ids.length - 1) continue;
    out.push({ text: t, n: pending.length });
    pending = [];
  }
  if (pending.length) out.push({ text: decode(pending), n: pending.length });
  return out;
};
