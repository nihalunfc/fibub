// #T2252 List widget: a to do list, a to buy list and any other list, ticked off on the phone's home
// screen. Everything stays in this browser (only after "Keep on this device"); nothing is sent anywhere.
import { widgetStore } from './store';

export type Item = { t: string; q?: string; done?: boolean };
export type List = { name: string; items: Item[] };
type Settings = { lists: List[]; cur: number };

/** "2 milk", "milk x2" or "3 kg rice" → quantity and text. Plain text stays as it is. */
export function parseItem(s: string): Item | null {
  const t = s.replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!t) return null;
  let m = /^(\d+(?:[.,]\d+)?(?:\s?(?:kg|g|l|ml|lb|lbs|oz|pack|packs|pcs|dozen|x))?)\s+(.+)$/i.exec(t);
  if (m) return { q: m[1].replace(/\s?x$/i, ''), t: m[2] };
  m = /^(.+?)\s+[x×](\d+)$/i.exec(t);
  if (m) return { q: m[2], t: m[1] };
  return { t };
}
/** Lists for shopping split a quantity off the front ("2 milk"); other lists keep the text as typed. */
export const isShop = (name: string) => /buy|shop|grocer|market/i.test(name);
export const listText = (l: List) => `${l.name}\n` + l.items.map((i) => `${i.done ? '[x]' : '[ ]'} ${i.q ? i.q + ' ' : ''}${i.t}`).join('\n');

export function mountList(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(c: string) => root.querySelector(c) as T;
  const store = widgetStore<Settings>('list', { lists: [{ name: 'To do', items: [] }, { name: 'To buy', items: [] }], cur: 0 });
  const st = store.load();
  if (!Array.isArray(st.lists) || !st.lists.length) st.lists = [{ name: 'To do', items: [] }, { name: 'To buy', items: [] }];
  const want = new URLSearchParams(location.search).get('list');
  if (want) { const i = st.lists.findIndex((l) => l.name.toLowerCase() === want.toLowerCase()); if (i >= 0) st.cur = i; }
  if (!(st.cur >= 0 && st.cur < st.lists.length)) st.cur = 0;
  const msg = $('.ls-msg'), input = $<HTMLInputElement>('.ls-in');
  const cur = () => st.lists[st.cur];
  const save = () => { store.save(st); keepSay(); };
  function keepSay() {
    const k = store.kept(), any = st.lists.some((l) => l.items.length);
    $('.ls-keep-say').textContent = k
      ? 'Kept in this browser, so your lists are there when you open the widget. Never sent anywhere.'
      : any ? 'Not kept yet: these lists will be gone when you close this tab. Press Keep to have them every time you open the widget. They stay in this browser only.'
        : 'Nothing is kept until you press Keep. Your lists then stay in this browser only and are never sent anywhere.';
    $('.ls-keep').hidden = k; $('.ls-forget').hidden = !k;
  }
  function tabs() {
    const box = $('.ls-tabs'); box.innerHTML = '';
    st.lists.forEach((l, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === st.cur));
      const left = l.items.filter((x) => !x.done).length;
      b.append(l.name, Object.assign(document.createElement('small'), { textContent: String(left) }));
      b.addEventListener('click', () => { st.cur = i; save(); draw(); });
      box.append(b);
    });
  }
  function draw() {
    tabs();
    const ul = $('.ls-items'); ul.innerHTML = '';
    const l = cur();
    input.placeholder = isShop(l.name) ? 'Add something to buy, like 2 milk' : `Add to ${l.name}`;
    $('.ls-tip').textContent = isShop(l.name) ? 'Tip: type "2 milk" or "1 kg rice" to add a quantity. Paste several lines to add them all.' : 'Tip: paste several lines to add them all.';
    const order = l.items.map((it, i) => ({ it, i })).sort((a, b) => Number(!!a.it.done) - Number(!!b.it.done));
    order.forEach(({ it, i }) => {
      const li = document.createElement('li'); if (it.done) li.className = 'done';
      const lab = document.createElement('label');
      const cb = Object.assign(document.createElement('input'), { type: 'checkbox', checked: !!it.done });
      cb.addEventListener('change', () => { it.done = cb.checked; save(); draw(); });
      const sp = document.createElement('span');
      if (it.q) sp.append(Object.assign(document.createElement('b'), { textContent: it.q }), ' ');
      sp.append(it.t);
      lab.append(cb, sp);
      const x = Object.assign(document.createElement('button'), { type: 'button', className: 'wg-x', textContent: '×', ariaLabel: `Delete ${it.t}` });
      x.addEventListener('click', () => { l.items.splice(i, 1); save(); draw(); });
      li.append(lab, x); ul.append(li);
    });
    $('.ls-empty').hidden = l.items.length > 0;
    const lists = $('.ls-lists'); lists.innerHTML = '';
    st.lists.forEach((li, i) => {
      const row = document.createElement('li');
      row.append(Object.assign(document.createElement('span'), { textContent: `${li.name} (${li.items.length})` }));
      const rm = Object.assign(document.createElement('button'), { type: 'button', className: 'wg-btn', textContent: 'Delete list' });
      rm.addEventListener('click', () => {
        if (st.lists.length === 1) { msg.textContent = 'Keep at least one list.'; return; }
        if (li.items.length && !rm.dataset.sure) { rm.dataset.sure = '1'; rm.textContent = `Delete ${li.items.length} items?`; return; }
        st.lists.splice(i, 1); st.cur = Math.min(st.cur, st.lists.length - 1); save(); draw();
      });
      row.append(rm); lists.append(row);
    });
  }
  const add = (text: string) => {
    const l = cur(), shop = isShop(l.name);
    const lines = text.split(/\r?\n/).map((x) => { const it = parseItem(x); return it && !shop ? { t: [it.q, it.t].filter(Boolean).join(' ') } : it; }).filter(Boolean) as Item[];
    if (!lines.length) return 0;
    if (l.items.length + lines.length > 500) { msg.textContent = '500 items per list at most.'; return 0; }
    l.items.push(...lines); save(); draw(); return lines.length;
  };
  $('.ls-add').addEventListener('submit', (e) => { e.preventDefault(); if (add(input.value)) { input.value = ''; msg.textContent = ''; } input.focus(); });
  input.addEventListener('paste', (e) => {
    const t = e.clipboardData?.getData('text') ?? '';
    if (t.includes('\n')) { e.preventDefault(); const n = add(t); msg.textContent = `Added ${n} items.`; }
  });
  $('.ls-clear').addEventListener('click', () => { const l = cur(), n = l.items.filter((i) => i.done).length; l.items = l.items.filter((i) => !i.done); save(); draw(); msg.textContent = n ? `Removed ${n} ticked ${n === 1 ? 'item' : 'items'}.` : 'Nothing is ticked.'; });
  $('.ls-copy').addEventListener('click', async () => { const t = listText(cur()); try { await navigator.clipboard.writeText(t); msg.textContent = 'Copied. Paste it into a message to share the list.'; } catch { msg.textContent = t; } });
  $('.ls-new').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $<HTMLInputElement>('.ls-new-in'), name = inp.value.trim().slice(0, 30);
    if (!name) return;
    if (st.lists.length >= 12) { msg.textContent = 'Twelve lists at most.'; return; }
    st.lists.push({ name, items: [] }); st.cur = st.lists.length - 1; inp.value = ''; save(); draw();
  });
  const eb = $('.ls-edit-btn'), ed = $('.ls-edit');
  eb.addEventListener('click', () => { ed.hidden = !ed.hidden; eb.setAttribute('aria-expanded', String(!ed.hidden)); });
  $('.ls-keep').addEventListener('click', () => { store.keep(st); keepSay(); msg.textContent = 'Kept on this device.'; });
  $('.ls-forget').addEventListener('click', () => {
    const b = $('.ls-forget');
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to wipe all lists'; return; }
    delete b.dataset.sure; b.textContent = 'Forget everything';
    store.forget(); st.lists = [{ name: 'To do', items: [] }, { name: 'To buy', items: [] }]; st.cur = 0; draw(); keepSay(); msg.textContent = 'Wiped. Nothing is stored now.';
  });
  // Another tab or the installed widget changed the lists: show the change.
  addEventListener('storage', (e) => { if (e.key === 'fibub-widget-list-v1' && e.newValue) { try { Object.assign(st, JSON.parse(e.newValue)); draw(); } catch { /* ignore */ } } });
  keepSay(); draw();
}
