// Notepad helpers: counts, find, titles, file names and safe loading of saved notes. Pure TypeScript, no DOM.
export type Note = { id: string; text: string; updated: number };

export function stats(text: string): { words: number; chars: number; charsNoSpaces: number; lines: number } {
  const t = text.trim();
  return {
    words: t ? t.split(/\s+/).length : 0,
    chars: [...text].length,
    charsNoSpaces: [...text.replace(/\s/g, '')].length,
    lines: text ? text.split('\n').length : 0,
  };
}

export function findAll(text: string, query: string, caseSensitive = false): number[] {
  if (!query) return [];
  const h = caseSensitive ? text : text.toLowerCase();
  const n = caseSensitive ? query : query.toLowerCase();
  const out: number[] = [];
  for (let i = h.indexOf(n); i >= 0; i = h.indexOf(n, i + Math.max(1, n.length))) out.push(i);
  return out;
}

export function titleOf(text: string): string {
  const first = text.split('\n').find((l) => l.trim()) || '';
  const t = first.replace(/^#+\s*/, '').trim();
  if (!t) return 'Empty note';
  return t.length > 40 ? t.slice(0, 40) + '...' : t;
}

export function fileName(text: string, ext: 'txt' | 'md'): string {
  const base = titleOf(text).replace(/\.\.\.$/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').toLowerCase();
  return (base && base !== 'empty-note' ? base : 'note') + '.' + ext;
}

export function newId(existing: string[]): string {
  let n = existing.length + 1;
  while (existing.includes('n' + n)) n++;
  return 'n' + n;
}

// Read saved notes back, ignoring anything that is not the expected shape.
export function parseStored(raw: string | null): Note[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return v.filter((n) => n && typeof n.id === 'string' && typeof n.text === 'string').map((n) => ({ id: n.id, text: n.text, updated: Number(n.updated) || 0 }));
  } catch { return []; }
}

export function hasText(notes: Note[]): boolean {
  return notes.some((n) => n.text.trim().length > 0);
}
