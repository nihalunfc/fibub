// The site-wide search index: every live tool's name, summary, #number, link and place on the site.
// Search boxes (home page and the Tools panel) load it once; it is a plain file, so it works offline
// once loaded and sends nothing about the visitor.
import type { APIRoute } from 'astro';
import { shelfById } from '../site';
import { allTools, toolPlace, toolUrl } from '../lib/tools';
import { homeTools } from '../lib/categories';
import viewsCsv from '../../data/views/all-time.csv?raw';

// w: how wanted a tool is (0 to 10), so a search lists the everyday tool before a rare one with the same word:
// the popular list first, then each category's main jobs, then how often the tool has been used on fibub.
const used = new Map(viewsCsv.trim().split('\n').slice(1).map((l) => l.split(',')).map(([, id, , u]) => [id, +u]));
const plain = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);

export const GET: APIRoute = async () => {
  const tools = (await allTools()).filter((t) => t.data.status === 'live');
  const { popular, categories } = await homeTools();
  const top = new Set(categories.flatMap((c) => c.top.map(([, id]) => id)));
  const want = (id: string) => {
    const i = popular.findIndex((p) => p.id === id);
    return Math.round(Math.max(i >= 0 ? 10 - i / 7 : 0, top.has(id) ? 5 : 0, Math.min(3, Math.log10((used.get(id) ?? 0) + 1) * 1.3)) * 10) / 10;
  };
  const rows = tools.map((t) => {
    const { section, subject } = toolPlace(t);
    const p = [shelfById(t.data.shelf).name, subject?.name, section?.name].filter(Boolean).join(' › ');
    // x: words of the page's title that the name, summary and place do not have, so they are found too.
    const has = new Set(plain(`${t.data.name} ${t.data.summary} ${p}`));
    const x = [...new Set(plain(t.data.title))].filter((w) => !has.has(w)).join(' ');
    return {
      id: t.id,
      n: t.data.name,
      s: t.data.summary,
      k: t.data.code,
      a: t.data.num,
      u: toolUrl(t),
      p,
      x: x || undefined,
      w: want(t.id) || undefined,
    };
  });
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
