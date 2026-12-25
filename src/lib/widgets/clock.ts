// #T2250 Clock widget: live clocks for a few cities and the hours when everyone is awake.
// Time zones come from the browser's own time zone data, so daylight saving is handled.
// Used by the tool page (/everyday/clock-widget/) and the installable page (/widgets/clock/).
import { PLACES, placeById, findPlaces, allZones, validZone } from './places';
import { widgetStore } from './store';

export type City = { name: string; region: string; tz: string };
export type ClockSettings = { cities: City[]; wake: string; sleep: string; h24: boolean | null; sec: boolean };

// ---- Time zone maths (no DOM; checked in tests/tools/clock-widget.mjs) ----
const fmts = new Map<string, Intl.DateTimeFormat>();
export function parts(d: Date, tz: string) {
  let f = fmts.get(tz);
  if (!f) { f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }); fmts.set(tz, f); }
  const o: Record<string, number> = {};
  for (const x of f.formatToParts(d)) if (x.type !== 'literal') o[x.type] = +x.value;
  if (o.hour === 24) o.hour = 0;
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}
/** Minutes the zone is ahead of UTC at that moment (Palakkad +330, Waterloo -300 in winter). */
export function offsetMin(d: Date, tz: string) {
  const p = parts(d, tz);
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(d.getTime() / 1000) * 1000) / 60000);
}
/** Minutes since local midnight. */
export const localMin = (d: Date, tz: string) => { const p = parts(d, tz); return p.hour * 60 + p.minute; };
/** The moment local midnight began, on the local date of `d`. */
export function midnight(d: Date, tz: string) {
  const p = parts(d, tz);
  const wall = Date.UTC(p.year, p.month - 1, p.day);
  let t = wall - offsetMin(d, tz) * 60000;
  t = wall - offsetMin(new Date(t), tz) * 60000;
  return new Date(t);
}
const hm = (s: string) => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? (+m[1] % 24) * 60 + +m[2] : NaN; };
/** Is someone awake at this local minute, with these wake and bed times? A bed time after midnight works too (09:00 to 01:00). */
export function isAwake(min: number, wake: number, sleep: number) {
  if (wake === sleep) return true;
  return wake < sleep ? min >= wake && min < sleep : min >= wake || min < sleep;
}
/** Stretches of time from `start` for `hours` hours when every zone is awake, to the minute. */
export function awakeWindows(zones: string[], wake: string, sleep: string, start: Date, hours = 24): { from: Date; to: Date }[] {
  const w = hm(wake), s = hm(sleep);
  if (!zones.length || !Number.isFinite(w) || !Number.isFinite(s)) return [];
  const out: { from: Date; to: Date }[] = [];
  const t0 = start.getTime(), end = t0 + hours * 3600e3;
  let open: number | null = null;
  // Every zone changes its local minute on a whole UTC minute (all offsets are whole minutes), so a minute step is exact.
  for (let t = t0; t < end; t += 60000) {
    const d = new Date(t);
    const all = zones.every((z) => isAwake(localMin(d, z), w, s));
    if (all && open === null) open = t;
    if (!all && open !== null) { out.push({ from: new Date(open), to: new Date(t) }); open = null; }
  }
  if (open !== null) out.push({ from: new Date(open), to: new Date(end) });
  return out;
}
export function fmtTime(d: Date, tz: string, h24: boolean, sec = false) {
  const p = parts(d, tz);
  const mm = String(p.minute).padStart(2, '0'), ss = sec ? ':' + String(p.second).padStart(2, '0') : '';
  if (h24) return `${String(p.hour).padStart(2, '0')}:${mm}${ss}`;
  return `${p.hour % 12 || 12}:${mm}${ss} ${p.hour < 12 ? 'AM' : 'PM'}`;
}
export const fmtDur = (ms: number) => { const m = Math.round(ms / 60000), h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`; };
export const fmtOff = (min: number) => `${min < 0 ? '−' : '+'}${Math.floor(Math.abs(min) / 60)}${Math.abs(min) % 60 ? ':' + String(Math.abs(min) % 60).padStart(2, '0') : ''} h`;
const partOfDay = (min: number) => (min < 300 ? 'Night' : min < 720 ? 'Morning' : min < 1020 ? 'Afternoon' : min < 1260 ? 'Evening' : 'Night');

// ---- Cities ----
const zoneName = (tz: string) => tz.split('/').pop()!.replace(/_/g, ' ');
const myZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
function homeCity(): City {
  const tz = myZone();
  const p = PLACES.find((x) => x.tz === tz);
  return p ? { name: p.name, region: p.region, tz } : { name: zoneName(tz), region: tz, tz };
}
export function defaultCities(): City[] {
  const me = homeCity();
  const other = me.tz === 'Europe/London' ? placeById('new-york')! : placeById('london')!;
  return [me, { name: other.name, region: other.region, tz: other.tz }];
}
/** Cities from a link: ?c=waterloo,palakkad (place ids) or time zones such as Asia/Tokyo. */
export function citiesFromParam(s: string | null): City[] {
  if (!s) return [];
  return s.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 12).flatMap((x) => {
    const p = placeById(x.toLowerCase());
    if (p) return [{ name: p.name, region: p.region, tz: p.tz }];
    if (x.includes('/') && validZone(x)) return [{ name: zoneName(x), region: x, tz: x }];
    return [];
  });
}
const cityParam = (cs: City[]) => cs.map((c) => PLACES.find((p) => p.name === c.name && p.tz === c.tz)?.id ?? c.tz).join(',');

// ---- The widget ----
export function mountClock(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(c: string) => root.querySelector(c) as T;
  const store = widgetStore<ClockSettings>('clock', { cities: [], wake: '07:00', sleep: '23:00', h24: null, sec: false });
  let st = store.load();
  const fromLink = citiesFromParam(new URLSearchParams(location.search).get('c'));
  if (fromLink.length) st.cities = fromLink;
  if (!st.cities?.length) st.cities = defaultCities();
  // 24-hour clock unless the person's own language writes times as 1 PM.
  if (typeof st.h24 !== 'boolean') st.h24 = /13/.test(new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).format(new Date(2020, 0, 1, 13)));
  const cards = $('.ck-cards'), list = $('.ck-list'), sug = $('.ck-sug'), q = $<HTMLInputElement>('.ck-q'), msg = $('.ck-msg');
  const wake = $<HTMLInputElement>('.ck-wake'), sleep = $<HTMLInputElement>('.ck-sleep'), h24 = $<HTMLInputElement>('.ck-24'), sec = $<HTMLInputElement>('.ck-sec');
  wake.value = st.wake; sleep.value = st.sleep; h24.checked = !!st.h24; sec.checked = st.sec;

  const save = () => { store.save(st); keepSay(); };
  function keepSay() {
    const k = store.kept();
    $('.ck-keep-say').textContent = k
      ? 'Kept in this browser, so the home screen icon opens with these cities. Never sent anywhere.'
      : 'Not kept yet: these cities last until you close this tab. Keep them so the widget opens with them every time. They stay in this browser and are never sent anywhere.';
    $('.ck-keep').hidden = k; $('.ck-forget').hidden = !k;
  }

  function build() {
    cards.innerHTML = ''; list.innerHTML = '';
    st.cities.forEach((c, i) => {
      const el = document.createElement('div');
      el.className = 'wg-card ck-card'; el.dataset.i = String(i);
      const h = document.createElement('h3'); h.textContent = c.name;
      el.append(h, Object.assign(document.createElement('div'), { className: 'wg-big ck-t' }), Object.assign(document.createElement('div'), { className: 'wg-muted ck-d' }), Object.assign(document.createElement('div'), { className: 'wg-muted ck-dn' }));
      cards.append(el);
      const li = document.createElement('li');
      li.append(Object.assign(document.createElement('span'), { textContent: `${c.name}, ${c.region}` }));
      if (i > 0) li.append(Object.assign(document.createElement('button'), { type: 'button', className: 'wg-x', textContent: '↑', title: 'Move up', ariaLabel: `Move ${c.name} up` }));
      li.lastElementChild?.addEventListener('click', () => { if (i > 0) { [st.cities[i - 1], st.cities[i]] = [st.cities[i], st.cities[i - 1]]; save(); build(); } });
      const x = Object.assign(document.createElement('button'), { type: 'button', className: 'wg-x', textContent: '×', ariaLabel: `Remove ${c.name}` });
      x.dataset.rm = String(i);
      x.addEventListener('click', () => {
        if (st.cities.length === 1) { msg.textContent = 'Keep at least one city.'; return; }
        st.cities.splice(i, 1); save(); build();
      });
      li.append(x); list.append(li);
    });
    tick(); both();
  }

  function tick() {
    const now = new Date();
    const base = st.cities[0] ? offsetMin(now, st.cities[0].tz) : 0;
    cards.querySelectorAll<HTMLElement>('.ck-card').forEach((el) => {
      const c = st.cities[+el.dataset.i!]; if (!c) return;
      el.querySelector('.ck-t')!.textContent = fmtTime(now, c.tz, !!st.h24, st.sec);
      el.querySelector('.ck-d')!.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, weekday: 'short', day: 'numeric', month: 'short' }).format(now);
      const off = offsetMin(now, c.tz) - base;
      el.querySelector('.ck-dn')!.textContent = partOfDay(localMin(now, c.tz)) + (+el.dataset.i! > 0 ? ` · ${off ? fmtOff(off) + ' from ' + st.cities[0].name : 'same time as ' + st.cities[0].name}` : '');
    });
  }

  function both() {
    const now = new Date();
    const zones = st.cities.map((c) => c.tz);
    const w = hm(st.wake), s = hm(st.sleep);
    const say = $('.ck-now'), wins = $('.ck-wins'), strips = $('.ck-strips');
    wins.innerHTML = ''; strips.innerHTML = '';
    if (!Number.isFinite(w) || !Number.isFinite(s)) { say.textContent = 'Set a wake-up time and a bed time.'; return; }
    const span = (a: Date, b: Date) => st.cities.map((c) => `${fmtTime(a, c.tz, !!st.h24)}–${fmtTime(b, c.tz, !!st.h24)} ${c.name}`).join(' · ');
    // Right now
    const asleep = st.cities.filter((c) => !isAwake(localMin(now, c.tz), w, s));
    const ahead = awakeWindows(zones, st.wake, st.sleep, new Date(Math.floor(now.getTime() / 60000) * 60000), 48);
    if (st.cities.length === 1) say.textContent = asleep.length ? `It is sleeping time in ${st.cities[0].name}.` : `${st.cities[0].name} is awake.`;
    else if (!asleep.length) {
      const until = ahead[0]?.to;
      say.innerHTML = `<span class="wg-good">Everyone is awake now</span>${until ? `, for ${fmtDur(until.getTime() - now.getTime())} more.` : '.'}`;
    } else {
      const next = ahead.find((x) => x.from > now);
      say.textContent = `${asleep.map((c) => c.name).join(' and ')} ${asleep.length > 1 ? 'are' : 'is'} asleep now. ` + (next ? `Next time everyone is awake: in ${fmtDur(next.from.getTime() - now.getTime())}.` : 'Everyone is never awake at the same time with these hours.');
    }
    // Today in the first city: one bar per city, grey where that city sleeps, green where everyone is awake.
    const c0 = st.cities[0], t0 = midnight(now, c0.tz), t1 = midnight(new Date(t0.getTime() + 30 * 3600e3), c0.tz);
    const len = t1.getTime() - t0.getTime(), pct = (t: number) => ((t - t0.getTime()) / len) * 100;
    const today = awakeWindows(zones, st.wake, st.sleep, t0, len / 3600e3);
    const row = (label: string, fill: (bar: HTMLElement) => void) => {
      const r = document.createElement('div'); r.className = 'ck-strip';
      const bar = document.createElement('div'); bar.className = 'ck-bar';
      fill(bar);
      const u = document.createElement('u'); u.style.left = pct(now.getTime()) + '%'; bar.append(u);
      r.append(Object.assign(document.createElement('span'), { textContent: label }), bar); strips.append(r);
    };
    st.cities.forEach((c) => row(c.name, (bar) => {
      let open: number | null = null;
      for (let t = t0.getTime(); t <= t1.getTime(); t += 300000) {
        const sl = t < t1.getTime() && !isAwake(localMin(new Date(t), c.tz), w, s);
        if (sl && open === null) open = t;
        if (!sl && open !== null) { const i = document.createElement('i'); i.style.left = pct(open) + '%'; i.style.width = pct(t) - pct(open) + '%'; bar.append(i); open = null; }
      }
    }));
    if (st.cities.length > 1) row('Everyone', (bar) => today.forEach((x) => { const b = document.createElement('b'); b.style.left = pct(x.from.getTime()) + '%'; b.style.width = pct(x.to.getTime()) - pct(x.from.getTime()) + '%'; bar.append(b); }));
    const axis = document.createElement('div'); axis.className = 'ck-axis';
    ['0', '6', '12', '18', '24'].forEach((h) => axis.append(Object.assign(document.createElement('span'), { textContent: st.h24 ? h.padStart(2, '0') + ':00' : ({ '0': '12 AM', '6': '6 AM', '12': '12 PM', '18': '6 PM', '24': '12 AM' } as Record<string, string>)[h] })));
    strips.append(axis);
    strips.setAttribute('title', `Today in ${c0.name}, midnight to midnight. Grey: asleep. Green: everyone awake.`);
    if (st.cities.length > 1) {
      if (!today.length) wins.append(Object.assign(document.createElement('li'), { textContent: `No hours today (${c0.name}'s day) when everyone is awake. Try a later bed time or an earlier wake-up.` }));
      today.forEach((x) => wins.append(Object.assign(document.createElement('li'), { textContent: `${span(x.from, x.to)} (${fmtDur(x.to.getTime() - x.from.getTime())})` })));
    }
  }

  // Search: built-in places first, then any time zone the browser knows.
  const zones = allZones();
  q.addEventListener('input', () => {
    sug.innerHTML = '';
    const s = q.value.trim(); if (!s) return;
    const hits: City[] = findPlaces(s, 6).map((p) => ({ name: p.name, region: p.region, tz: p.tz }));
    const low = s.toLowerCase().replace(/\s+/g, '_');
    zones.filter((z) => z.toLowerCase().includes(low)).slice(0, 8 - hits.length).forEach((z) => hits.push({ name: zoneName(z), region: z, tz: z }));
    if (!hits.length) { sug.textContent = 'No city or time zone by that name. Try the nearest big city.'; return; }
    hits.forEach((c) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'option');
      b.append(c.name + ' ', Object.assign(document.createElement('small'), { textContent: c.region }));
      b.addEventListener('click', () => {
        if (st.cities.length >= 12) { msg.textContent = 'Twelve cities at most.'; return; }
        st.cities.push(c); q.value = ''; sug.innerHTML = ''; msg.textContent = ''; save(); build();
      });
      sug.append(b);
    });
  });
  const opts = () => { st.wake = wake.value; st.sleep = sleep.value; st.h24 = h24.checked; st.sec = sec.checked; save(); tick(); both(); };
  [wake, sleep, h24, sec].forEach((el) => el.addEventListener('change', opts));
  $('.ck-keep').addEventListener('click', () => { store.keep(st); keepSay(); msg.textContent = 'Kept. The widget will open with these cities.'; });
  $('.ck-forget').addEventListener('click', () => { store.forget(); keepSay(); msg.textContent = 'Forgotten. Nothing about this widget is stored now.'; });
  $('.ck-link').addEventListener('click', async () => {
    const u = new URL(location.href); u.search = '?c=' + cityParam(st.cities); u.hash = '';
    try { await navigator.clipboard.writeText(u.href); msg.textContent = 'Link copied: ' + u.href; } catch { msg.textContent = u.href; }
  });
  const editBtn = $('.ck-edit-btn'), edit = $('.ck-edit');
  editBtn.addEventListener('click', () => { edit.hidden = !edit.hidden; editBtn.setAttribute('aria-expanded', String(!edit.hidden)); if (!edit.hidden) q.focus(); });

  keepSay(); build();
  let last = -1;
  setInterval(() => { tick(); const m = Math.floor(Date.now() / 60000); if (m !== last) { last = m; both(); } }, 1000);
  addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); both(); } });
}
