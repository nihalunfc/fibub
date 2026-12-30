// The home page's popular tools and categories (src/data/popular.ts), joined to the real tools. Fails the
// build on an id that is not a live tool, so a renamed or archived tool cannot leave a dead link behind.
import { CATEGORIES, POPULAR, SEARCHES, type Category } from '../data/popular';
import { allTools, bySubject, type Tool } from './tools';

export type CategoryView = Category & { url: string; own: boolean; tools: Tool[]; groups: { name: string; tools: Tool[] }[]; count: number };

let memo: ReturnType<typeof load> | null = null;
async function load() {
  const { SECTIONS } = await import('../site');
  const live = (await allTools()).filter((t) => t.data.status === 'live');
  const byId = new Map(live.map((t) => [t.id, t]));
  const missing = new Set<string>();
  const get = (id: string) => { const t = byId.get(id); if (!t) missing.add(id); return t; };
  const some = (ids: string[]) => ids.map(get).filter((t): t is Tool => !!t);
  const secName = new Map(Object.values(SECTIONS).flat().map((s) => [s.id, s.name]));

  const popular = POPULAR.map((p) => ({ ...p, tool: get(p.id)! })).filter((p) => p.tool);
  for (const [, id] of SEARCHES) get(id);
  const categories: CategoryView[] = CATEGORIES.map((c) => {
    some(c.top.map(([, id]) => id));
    const extra = some(c.extra ?? []);
    if (!c.href) {
      // Its own page: the picked tools first (or all of them when there are no sections), then each section.
      const used = new Set(extra.map((t) => t.id));
      const groups = [{ name: 'Most wanted', tools: extra }, ...(c.sections ?? []).map((s) => ({ name: secName.get(s) ?? s, tools: live.filter((t) => t.data.section === s && !used.has(t.id)) }))].filter((g) => g.tools.length);
      const tools = groups.flatMap((g) => g.tools);
      return { ...c, url: `/tools/${c.id}/`, own: true, tools, groups, count: tools.length };
    }
    const [, shelf, subject] = c.href.split('/'), section = c.href.split('#')[1];
    const base = section ? live.filter((t) => t.data.section === section)
      : subject ? bySubject(shelf, live).find((s) => s.id === subject)?.groups.flatMap((g) => g.tools) ?? []
        : live.filter((t) => t.data.shelf === shelf);
    if (!base.length && !process.env.FIBUB_ONLY) throw new Error(`Category "${c.id}" in src/data/popular.ts opens ${c.href}, which has no tools`);
    const tools = [...base, ...extra.filter((t) => !base.includes(t))];
    return { ...c, url: c.href, own: false, tools, groups: [], count: tools.length };
  });
  if (missing.size && !process.env.FIBUB_ONLY) throw new Error(`src/data/popular.ts names tools that are not live: ${[...missing].join(', ')}`);
  return { popular, categories, byId };
}
export const homeTools = () => (memo ??= load());

/** Tools to add at the end of a subject page: jobs people expect there that sit in other sections. */
export async function moreFor(url: string) {
  const c = (await homeTools()).categories.find((x) => x.url === url && x.extra?.length);
  if (!c) return null;
  const extra = new Set(c.extra);
  return { name: c.name, tools: c.tools.filter((t) => extra.has(t.id)) };
}
