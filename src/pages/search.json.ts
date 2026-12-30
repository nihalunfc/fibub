// Search suggestions for the search boxes: the phrases people type with the tool that does each job, and the
// categories with the words that point to them (src/data/popular.ts). Loaded with /tools.json, once, the
// first time someone searches; matching happens in the browser, so what is typed is never sent anywhere.
import type { APIRoute } from 'astro';
import { SEARCHES } from '../data/popular';
import { homeTools } from '../lib/categories';

export const GET: APIRoute = async () => {
  const { categories } = await homeTools();
  const c = categories.map((x) => ({ n: x.name, u: x.url, t: x.count, w: x.words }));
  return new Response(JSON.stringify({ s: SEARCHES, c }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
