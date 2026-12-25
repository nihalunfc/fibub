// The Markdown text of a content entry, read from its file at build time. The content collections
// do not keep the raw text (retainBody: false in src/content.config.ts), which keeps the build's
// data store small enough to build in 8 GB; the few build-time helpers that need it read it here.
import { readFileSync } from 'node:fs';

const cache = new Map<string, string>();

export function bodyOf(e: { filePath?: string; body?: string }): string {
  if (e.body) return e.body;
  if (!e.filePath) return '';
  let b = cache.get(e.filePath);
  if (b === undefined) {
    b = readFileSync(e.filePath, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
    cache.set(e.filePath, b);
  }
  return b;
}
