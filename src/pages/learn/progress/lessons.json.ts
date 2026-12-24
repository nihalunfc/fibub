// Course and lesson names for /learn/progress/, which turns a progress code (src/lib/progress/code.ts) back into lessons.
import type { APIRoute } from 'astro';
import { syllabi } from '../../../lib/learn';
import { flatLessons } from '../../../courses/types';
import { slugHash, type LessonIndex } from '../../../lib/progress/code';

export const GET: APIRoute = () => {
  const index: LessonIndex = {};
  for (const c of syllabi) {
    const lessons = flatLessons(c), hashes = new Set(lessons.map((l) => slugHash(l.slug)));
    if (hashes.size !== lessons.length) throw new Error(`course ${c.id}: two lesson slugs share a progress-code hash; rename the newer one`);
    index[c.id] = [c.name, lessons.map((l) => [l.n, l.slug, l.title])];
  }
  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
