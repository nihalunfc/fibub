// #T2251 Weather widget: a forecast for one place from Open-Meteo, with the exact grid point the
// numbers belong to, the model's grid size for each part of the forecast, and snow details.
// The only thing sent is the place's coordinates (rounded to 0.01°). Used by /everyday/weather-widget/
// and /widgets/weather/.
import { findPlaces, distBearing, compass, PLACES } from './places';
import { widgetStore } from './store';

// Forecast models, with the grid spacing of each part of the forecast. Source: Open-Meteo's model pages
// (open-meteo.com/en/docs and the GEM, GFS, UK Met Office, DWD and ECMWF API pages), checked 2026-12-20.
export type Model = { id: string; name: string; by: string; where: string; steps: { until: number; km: number; part: string }[] };
export const MODELS: Model[] = [
  { id: 'gem_seamless', name: 'Canada GEM', by: 'Environment and Climate Change Canada', where: 'Canada and the northern USA', steps: [
    { until: 48, km: 2.5, part: 'HRDPS, first 48 hours' }, { until: 84, km: 10, part: 'RDPS, to 3.5 days' }, { until: 240, km: 15, part: 'GDPS, to 10 days' }] },
  { id: 'gfs_seamless', name: 'USA GFS + HRRR', by: 'NOAA (US National Weather Service)', where: 'The USA (HRRR), the world (GFS)', steps: [
    { until: 18, km: 3, part: 'HRRR, first 18 hours (48 hours on some runs), USA only' }, { until: 384, km: 13, part: 'GFS, to 16 days' }] },
  { id: 'ukmo_seamless', name: 'UK Met Office', by: 'Met Office (UK)', where: 'The UK and Ireland (2 km), the world (10 km)', steps: [
    { until: 54, km: 2, part: 'UKV, about the first 2 days, UK and Ireland only' }, { until: 168, km: 10, part: 'Global, to 7 days' }] },
  { id: 'icon_seamless', name: 'Germany ICON', by: 'Deutscher Wetterdienst (DWD)', where: 'Central Europe (2 km), Europe (7 km), the world (13 km)', steps: [
    { until: 48, km: 2, part: 'ICON-D2, first 2 days, central Europe only' }, { until: 120, km: 7, part: 'ICON-EU, to 5 days, Europe only' }, { until: 180, km: 13, part: 'ICON global, to 7.5 days' }] },
  { id: 'ecmwf_ifs', name: 'ECMWF IFS', by: 'European Centre for Medium-Range Weather Forecasts', where: 'The whole world', steps: [
    { until: 240, km: 9, part: 'IFS HRES, to 10 days' }] },
];
export const modelById = (id: string) => MODELS.find((m) => m.id === id);
/** The model that suits a place best: the finest grid that covers it. */
export function autoModel(lat: number, lon: number): Model {
  const inBox = (la0: number, la1: number, lo0: number, lo1: number) => lat >= la0 && lat <= la1 && lon >= lo0 && lon <= lo1;
  if (inBox(49.5, 61, -11, 2.5)) return modelById('ukmo_seamless')!;
  if (inBox(43.5, 56, 2, 20)) return modelById('icon_seamless')!;
  if (inBox(41.7, 84, -141, -52) && !(lat < 49 && lon < -95 && lon > -123.3)) return modelById('gem_seamless')!; // Canada (and the Great Lakes border)
  if (inBox(24, 50, -125, -66)) return modelById('gfs_seamless')!;
  return modelById('ecmwf_ifs')!;
}
/** Grid spacing at a given forecast hour (hours after now). */
export const gridAt = (m: Model, h: number) => (m.steps.find((s) => h < s.until) ?? m.steps[m.steps.length - 1]);

export const WMO: Record<number, string> = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Light freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Light freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Light showers', 81: 'Showers', 82: 'Violent showers',
  85: 'Light snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
};
export const isSnowCode = (c: number) => [71, 73, 75, 77, 85, 86].includes(c);

/** The 25 points of the "snow around" grid: 5 by 5, `km` apart, row 0 is the north. */
export function aroundGrid(lat: number, lon: number, km = 10) {
  const dLat = km / 111.32, dLon = km / (111.32 * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
  const pts: { lat: number; lon: number; r: number; c: number }[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) pts.push({ lat: +(lat + (2 - r) * dLat).toFixed(3), lon: +(((lon + (c - 2) * dLon + 540) % 360) - 180).toFixed(3), r, c });
  return pts;
}

/** Spells of snowfall in an hourly series: start, end (exclusive), total and the heaviest hour. */
export function snowSpells(time: string[], snow: (number | null)[], from = 0, to = time.length) {
  const out: { a: number; b: number; total: number; peak: number; peakAt: number }[] = [];
  let cur: (typeof out)[number] | null = null;
  for (let i = from; i < to; i++) {
    const v = snow[i] ?? 0;
    if (v > 0) {
      if (!cur) cur = { a: i, b: i + 1, total: 0, peak: 0, peakAt: i };
      cur.b = i + 1; cur.total += v; if (v > cur.peak) { cur.peak = v; cur.peakAt = i; }
    } else if (cur) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  return out;
}

/** A length from the weather service in metres (it answers in feet when asked for imperial units). */
export const toM = (v: number | null | undefined, unit?: string) => (v == null ? null : /^f/i.test(unit ?? '') ? v * 0.3048 : v);

export const API = 'https://api.open-meteo.com/v1/forecast';
export function forecastUrl(lat: number, lon: number, model: string, units: 'metric' | 'imperial') {
  const u = new URL(API);
  const p = u.searchParams;
  p.set('latitude', lat.toFixed(2)); p.set('longitude', lon.toFixed(2)); p.set('models', model);
  p.set('current', 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,precipitation,snowfall,wind_speed_10m,wind_direction_10m,wind_gusts_10m');
  p.set('hourly', 'temperature_2m,precipitation_probability,precipitation,snowfall,snow_depth,freezing_level_height,weather_code');
  p.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,precipitation_probability_max');
  p.set('timezone', 'auto'); p.set('forecast_days', '7');
  if (units === 'imperial') { p.set('temperature_unit', 'fahrenheit'); p.set('wind_speed_unit', 'mph'); p.set('precipitation_unit', 'inch'); }
  return u.href;
}
export function aroundUrl(pts: { lat: number; lon: number }[], model: string, units: 'metric' | 'imperial') {
  const u = new URL(API);
  const p = u.searchParams;
  p.set('latitude', pts.map((x) => x.lat.toFixed(2)).join(',')); p.set('longitude', pts.map((x) => x.lon.toFixed(2)).join(','));
  p.set('models', model); p.set('hourly', 'snowfall,snow_depth'); p.set('timezone', 'auto'); p.set('forecast_days', '3');
  if (units === 'imperial') p.set('precipitation_unit', 'inch');
  return u.href;
}

type Place = { name: string; lat: number; lon: number };
type Settings = { place: Place | null; model: string; units: 'metric' | 'imperial'; grid: boolean; last?: { url: string; at: number; data: any } };

export function mountWeather(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(c: string) => root.querySelector(c) as T;
  const store = widgetStore<Settings>('weather', { place: null, model: 'auto', units: 'metric', grid: false });
  let st = store.load();
  const qs = new URLSearchParams(location.search);
  const qlat = parseFloat(qs.get('lat') || ''), qlon = parseFloat(qs.get('lon') || '');
  if (Number.isFinite(qlat) && Number.isFinite(qlon) && Math.abs(qlat) <= 90 && Math.abs(qlon) <= 180) st.place = { name: qs.get('name')?.slice(0, 60) || `${qlat.toFixed(2)}, ${qlon.toFixed(2)}`, lat: qlat, lon: qlon };
  if (qs.get('model') && (qs.get('model') === 'auto' || modelById(qs.get('model')!))) st.model = qs.get('model')!;
  const msg = $('.wx-msg');
  const imp = () => st.units === 'imperial';
  const tU = () => (imp() ? '°F' : '°C'), wU = () => (imp() ? 'mph' : 'km/h'), pU = () => (imp() ? 'in' : 'mm');
  const snowU = () => (imp() ? 'in' : 'cm');
  const depth = (m: number | null | undefined) => (m == null ? '–' : imp() ? `${(m * 39.37).toFixed(1)} in` : `${(m * 100).toFixed(m < 0.1 ? 1 : 0)} cm`);
  const sn = (v: number) => (v === 0 ? '0' : v < 0.1 ? '<0.1' : v.toFixed(1)) + ' ' + snowU();
  const model = () => (st.model === 'auto' && st.place ? autoModel(st.place.lat, st.place.lon) : modelById(st.model) ?? MODELS[4]);
  const save = () => { store.save(st); keepSay(); };
  function keepSay() {
    const k = store.kept();
    $('.wx-keep-say').textContent = k
      ? 'Kept in this browser with the last forecast, so the home screen icon opens with your place, even offline. Never sent anywhere.'
      : 'Not kept yet: your place lasts until you close this tab. Keep it so the widget opens with it every time. It stays in this browser.';
    $('.wx-keep').hidden = k; $('.wx-forget').hidden = !k;
  }

  // Model list
  const sel = $<HTMLSelectElement>('.wx-model');
  sel.add(new Option('Best for this place (automatic)', 'auto'));
  MODELS.forEach((m) => sel.add(new Option(`${m.name} (${m.steps.map((s) => s.km + ' km').join(', ')})`, m.id)));
  sel.value = st.model; $<HTMLSelectElement>('.wx-units').value = st.units;
  const modelSay = () => { const m = model(); $('.wx-model-say').textContent = `${st.model === 'auto' ? 'Using ' : ''}${m.name}, run by ${m.by}. Covers: ${m.where}.`; };

  const dl = (el: HTMLElement, rows: [string, string][]) => { el.innerHTML = ''; rows.forEach(([k, v]) => el.append(Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v }))); };
  const hourLabel = (iso: string) => { const h = +iso.slice(11, 13); return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`; };
  const dayLabel = (iso: string) => new Date(iso.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
  const whenLabel = (iso: string, nowIso: string) => (iso.slice(0, 10) === nowIso.slice(0, 10) ? 'Today' : dayLabel(iso)) + ' ' + hourLabel(iso);

  function render(d: any, at: number) {
    const m = model(), p = st.place!;
    $('.wx-place').textContent = p.name;
    const c = d.current ?? {};
    $('.wx-temp').textContent = c.temperature_2m != null ? `${Math.round(c.temperature_2m)}${tU()}` : '–';
    $('.wx-cond').textContent = WMO[c.weather_code] ?? '';
    $('.wx-feel').textContent = [c.apparent_temperature != null && `Feels like ${Math.round(c.apparent_temperature)}${tU()}`, c.wind_speed_10m != null && `Wind ${Math.round(c.wind_speed_10m)} ${wU()} from the ${compass(c.wind_direction_10m ?? 0)}${c.wind_gusts_10m ? `, gusts ${Math.round(c.wind_gusts_10m)}` : ''}`, c.relative_humidity_2m != null && `Humidity ${c.relative_humidity_2m}%`].filter(Boolean).join(' · ');
    const mins = Math.round((Date.now() - at) / 60000);
    $('.wx-age').textContent = `Forecast fetched ${mins < 1 ? 'just now' : mins < 120 ? mins + ' min ago' : Math.round(mins / 60) + ' hours ago'} · ${m.name} · times are local to ${p.name} (${d.timezone_abbreviation || d.timezone || ''})`;

    // Snow
    const H = d.hourly ?? {}, T: string[] = H.time ?? [];
    const nowIso: string = c.time ?? T[0] ?? '';
    let i0 = T.findIndex((t) => t >= nowIso.slice(0, 13)); if (i0 < 0) i0 = 0;
    const snow: (number | null)[] = H.snowfall ?? [];
    const sum = (a: number, b: number) => snow.slice(a, b).reduce<number>((s, v) => s + (v ?? 0), 0);
    const next24 = sum(i0 + 1, i0 + 25), next48 = sum(i0 + 1, i0 + 49), week = (d.daily?.snowfall_sum ?? []).reduce((s: number, v: number | null) => s + (v ?? 0), 0);
    const U = d.hourly_units ?? {};
    const dep = toM(H.snow_depth?.[i0], U.snow_depth), fl = toM(H.freezing_level_height?.[i0], U.freezing_level_height);
    const snowingNow = isSnowCode(c.weather_code) || (c.snowfall ?? 0) > 0;
    $('.wx-snowsay').innerHTML = '';
    $('.wx-snowsay').append(snowingNow ? `Snowing now (${WMO[c.weather_code] ?? 'snow'}${c.snowfall ? `, ${sn(c.snowfall)} in the last hour` : ''}). ` : 'Not snowing now. ',
      next24 > 0 ? `${sn(next24)} of new snow expected in the next 24 hours.` : next48 > 0 ? `No snow in the next 24 hours; ${sn(next48)} in the 24 hours after.` : week > 0 ? `No snow in the next 2 days; ${sn(week)} in the 7-day forecast.` : 'No snow in the 7-day forecast.');
    const fmtFl = (v: number | null | undefined) => (v == null ? '–' : imp() ? `${Math.round(v * 3.281).toLocaleString('en')} ft` : `${Math.round(v).toLocaleString('en')} m`);
    dl($('.wx-snow .wx-facts'), [
      ['Snow on the ground now', dep == null ? 'not given by this model' : depth(dep)],
      ['New snow, next 24 h', sn(next24)], ['New snow, next 48 h', sn(next48)], ['New snow, 7 days', sn(week)],
      ['Freezing level now', fmtFl(fl) + (fl != null ? ' above sea level' : '')],
      ['Ground height of the grid square', d.elevation != null ? (imp() ? `${Math.round(d.elevation * 3.281)} ft` : `${Math.round(d.elevation)} m`) : '–'],
    ]);
    // Hourly snowfall bars for the next 48 hours
    const bars = $('.wx-bars'); bars.innerHTML = '';
    const seg = snow.slice(i0 + 1, i0 + 49).map((v) => v ?? 0), top = Math.max(...seg, imp() ? 0.04 : 0.1);
    seg.forEach((v, k) => { const b = document.createElement('i'); b.style.height = `${(v / top) * 100}%`; if (T[i0 + 1 + k]?.slice(11, 13) === '00') b.className = 'wx-day'; b.title = `${whenLabel(T[i0 + 1 + k], nowIso)}: ${sn(v)}`; bars.append(b); });
    bars.setAttribute('title', `New snow each hour for the next 48 hours (tallest bar ${sn(top)})`);
    let ax = bars.nextElementSibling as HTMLElement | null;
    if (!ax?.classList.contains('wx-barax')) { ax = document.createElement('div'); ax.className = 'wx-barax'; bars.after(ax); }
    ax.innerHTML = ''; [i0 + 1, i0 + 25, i0 + 48].forEach((i) => T[i] && ax!.append(Object.assign(document.createElement('span'), { textContent: whenLabel(T[i], nowIso) })));
    const spells = snowSpells(T, snow, i0 + 1, Math.min(T.length, i0 + 1 + 7 * 24)).slice(0, 6), ul = $('.wx-spells'); ul.innerHTML = '';
    spells.forEach((s) => {
      const g = gridAt(m, s.a - i0);
      // The hourly value at time t is the snow that fell in the hour before t.
      const startIso = T[s.a - 1] ?? T[s.a];
      ul.append(Object.assign(document.createElement('li'), { textContent: `${whenLabel(startIso, nowIso)} to ${whenLabel(T[s.b - 1], nowIso)}: ${sn(s.total)}, heaviest ${sn(s.peak)} an hour around ${hourLabel(T[s.peakAt])} (${g.km} km grid)` }));
    });
    // 7 days
    const D = d.daily ?? {}, wk = $('.wx-week'); wk.innerHTML = '';
    (D.time ?? []).forEach((t: string, k: number) => {
      const row = document.createElement('div');
      const s = D.snowfall_sum?.[k] ?? 0, pr = D.precipitation_sum?.[k] ?? 0, pp = D.precipitation_probability_max?.[k];
      row.append(Object.assign(document.createElement('span'), { textContent: k === 0 ? 'Today' : dayLabel(t) }),
        Object.assign(document.createElement('span'), { textContent: `${WMO[D.weather_code?.[k]] ?? ''}${s > 0 ? ` · snow ${sn(s)}` : pr > 0 ? ` · ${pr.toFixed(1)} ${pU()}` : ''}${pp != null ? ` · ${pp}%` : ''}` }),
        Object.assign(document.createElement('b'), { textContent: `${Math.round(D.temperature_2m_max?.[k])}° / ${Math.round(D.temperature_2m_min?.[k])}°` }));
      wk.append(row);
    });
    // Exactly where
    const db = distBearing(p.lat, p.lon, d.latitude, d.longitude);
    dl($('.wx-pt'), [
      ['Your place', `${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}`],
      ['Sent to the weather service', `${p.lat.toFixed(2)}, ${p.lon.toFixed(2)}`],
      ['Centre of the forecast grid square', `${d.latitude?.toFixed(4)}, ${d.longitude?.toFixed(4)}`],
      ['Distance from your place', `${db.km < 1 ? Math.round(db.km * 1000) + ' m' : db.km.toFixed(1) + ' km'} ${db.km > 0.05 ? compass(db.deg) : ''}`.trim()],
      ['Height used', d.elevation != null ? `${Math.round(d.elevation)} m above sea level (temperatures are adjusted to it)` : '–'],
      ['Model', `${m.name}, ${m.by}`],
    ]);
    const tb = document.createElement('table');
    tb.innerHTML = '<thead><tr><th>Forecast hours</th><th>Grid square</th><th>Model part</th></tr></thead>';
    const body = document.createElement('tbody');
    let from = 0;
    m.steps.forEach((s) => {
      const tr = document.createElement('tr');
      const area = s.km * s.km;
      [`${from} to ${Math.min(s.until, 168)} h`, `${s.km} km × ${s.km} km (${area < 10 ? area.toFixed(2) : Math.round(area)} km²)`, s.part].forEach((x) => tr.append(Object.assign(document.createElement('td'), { textContent: x })));
      if (from < 168) body.append(tr);
      from = s.until;
    });
    tb.append(body); const gz = $('.wx-gridsz'); gz.innerHTML = ''; gz.append(tb);
  }

  async function fetchJson(url: string) {
    const r = await fetch(url, { referrerPolicy: 'no-referrer', credentials: 'omit' });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.error) throw new Error(j?.reason || `The weather service answered ${r.status}.`);
    return j;
  }
  let busy = false;
  async function load(force = false) {
    if (!st.place) { $('.wx-place').textContent = 'Choose a place'; msg.textContent = 'Choose a place to see its forecast.'; $('.wx-edit').hidden = false; return; }
    modelSay();
    const url = forecastUrl(st.place.lat, st.place.lon, model().id, st.units);
    if (st.last && st.last.url === url) render(st.last.data, st.last.at);
    if (!force && st.last?.url === url && Date.now() - st.last.at < 20 * 60000) return;
    if (busy) return; busy = true;
    msg.textContent = 'Getting the forecast…';
    try {
      const d = await fetchJson(url);
      st.last = { url, at: Date.now(), data: d }; save();
      msg.textContent = ''; render(d, st.last.at);
      if (st.grid) around();
    } catch (e) {
      msg.textContent = (navigator.onLine === false ? 'You are offline. ' : 'Could not get the forecast. ') + (st.last?.url === url ? 'Showing the last one you fetched.' : (e as Error).message);
    } finally { busy = false; }
  }
  async function around() {
    if (!st.place) return;
    const wrap = $('.wx-gridwrap'); const m = model();
    const pts = aroundGrid(st.place.lat, st.place.lon, 10);
    wrap.textContent = 'Getting 25 forecasts…';
    try {
      const arr = await fetchJson(aroundUrl(pts, m.id, st.units));
      const list = Array.isArray(arr) ? arr : [arr];
      const g = document.createElement('div'); g.className = 'wx-grid';
      const vals = list.map((x: any) => {
        const T: string[] = x.hourly?.time ?? [], now = st.last?.data?.current?.time ?? new Date().toISOString();
        let i0 = T.findIndex((t) => t >= String(now).slice(0, 13)); if (i0 < 0) i0 = 0;
        const s = (x.hourly?.snowfall ?? []).slice(i0 + 1, i0 + 25).reduce((a: number, v: number | null) => a + (v ?? 0), 0);
        return { s, dep: toM(x.hourly?.snow_depth?.[i0], x.hourly_units?.snow_depth), lat: x.latitude, lon: x.longitude };
      });
      const top = Math.max(...vals.map((v) => v.s), 0.0001);
      vals.forEach((v, k) => {
        const c = document.createElement('div');
        const a = v.s > 0 ? 0.12 + 0.6 * (v.s / top) : 0;
        c.className = [k === 12 ? 'me' : '', a > 0.45 ? 'dark' : ''].join(' ').trim();
        c.style.background = a ? `color-mix(in srgb, var(--accent) ${Math.round(a * 100)}%, transparent)` : '';
        const dir = k === 12 ? 'Your place' : `${(Math.hypot(pts[k].r - 2, pts[k].c - 2) * 10).toFixed(0)} km ${compass((Math.atan2(pts[k].c - 2, 2 - pts[k].r) * 180) / Math.PI + 360)}`;
        c.title = `${dir}: grid point ${v.lat?.toFixed(3)}, ${v.lon?.toFixed(3)}. New snow next 24 h ${sn(v.s)}; on the ground now ${depth(v.dep)}.`;
        c.textContent = `${v.s === 0 ? '0' : v.s < 0.1 ? '<0.1' : v.s.toFixed(1)}`;
        if (v.dep != null) c.append(document.createElement('br'), Object.assign(document.createElement('small'), { textContent: depth(v.dep).replace(' ', '') }));
        g.append(c);
      });
      wrap.innerHTML = '';
      const note = Object.assign(document.createElement('p'), { className: 'wx-gridnote', textContent: `Big number: new snow in the next 24 h (${snowU()}). Small: snow on the ground now. Darker means more new snow. Tap or hover a square for its exact grid point. Grid: ${m.steps[0].km} km model squares, points 10 km apart.` });
      const n = Object.assign(document.createElement('div'), { className: 'wx-gridnote', textContent: 'N ↑' });
      const hide = Object.assign(document.createElement('button'), { type: 'button', className: 'wg-btn', textContent: 'Hide' });
      hide.addEventListener('click', () => { st.grid = false; save(); wrap.innerHTML = ''; wrap.append(showBtn()); });
      wrap.append(n, g, note, hide);
    } catch (e) {
      wrap.textContent = 'Could not get the forecasts around this place. ' + (e as Error).message;
      wrap.append(' ', showBtn());
    }
  }
  const showBtn = () => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'wg-btn wx-grid-btn', textContent: 'Show snow around this place' }); b.addEventListener('click', () => { st.grid = true; save(); around(); }); return b; };
  $('.wx-grid-btn').replaceWith(showBtn());

  const setPlace = (p: Place) => { st.place = p; st.last = undefined; save(); msg.textContent = ''; $('.wx-sug').innerHTML = ''; $<HTMLInputElement>('.wx-q').value = ''; if (!st.grid) { $('.wx-gridwrap').innerHTML = ''; $('.wx-gridwrap').append(showBtn()); } load(true); };
  const q = $<HTMLInputElement>('.wx-q');
  q.addEventListener('input', () => {
    const sug = $('.wx-sug'); sug.innerHTML = '';
    const s = q.value.trim(); if (!s) return;
    const hits = findPlaces(s, 8);
    if (!hits.length) { sug.textContent = 'Not in the list. Type the coordinates below instead (find them on any map app by long-pressing the spot).'; return; }
    hits.forEach((p) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'option');
      b.append(p.name + ' ', Object.assign(document.createElement('small'), { textContent: p.region }));
      b.addEventListener('click', () => setPlace({ name: p.name, lat: p.lat, lon: p.lon }));
      sug.append(b);
    });
  });
  $('.wx-ll-go').addEventListener('click', () => {
    const m = /(-?\d+(?:\.\d+)?)[\s,;]+(-?\d+(?:\.\d+)?)/.exec($<HTMLInputElement>('.wx-ll').value);
    const la = m ? +m[1] : NaN, lo = m ? +m[2] : NaN;
    if (!(Math.abs(la) <= 90 && Math.abs(lo) <= 180)) { msg.textContent = 'Type latitude then longitude, like 43.4643, -80.5204 (south and west are negative).'; return; }
    const near = PLACES.map((p) => ({ p, km: distBearing(la, lo, p.lat, p.lon).km })).sort((a, b) => a.km - b.km)[0];
    setPlace({ name: near && near.km < 15 ? `Near ${near.p.name}` : `${la.toFixed(3)}, ${lo.toFixed(3)}`, lat: la, lon: lo });
  });
  $('.wx-geo').addEventListener('click', () => {
    if (!navigator.geolocation) { msg.textContent = 'This browser cannot share your location. Type coordinates instead.'; return; }
    msg.textContent = 'Asking your phone for your location…';
    navigator.geolocation.getCurrentPosition((pos) => {
      const la = +pos.coords.latitude.toFixed(4), lo = +pos.coords.longitude.toFixed(4);
      const near = PLACES.map((p) => ({ p, km: distBearing(la, lo, p.lat, p.lon).km })).sort((a, b) => a.km - b.km)[0];
      setPlace({ name: near && near.km < 15 ? `Near ${near.p.name}` : 'My location', lat: la, lon: lo });
    }, () => { msg.textContent = 'Location was not shared. Type a place or coordinates instead.'; }, { maximumAge: 600000, timeout: 15000 });
  });
  sel.addEventListener('change', () => { st.model = sel.value; save(); load(true); if (st.grid) around(); });
  $<HTMLSelectElement>('.wx-units').addEventListener('change', (e) => { st.units = (e.target as HTMLSelectElement).value as Settings['units']; save(); load(true); });
  $('.wx-refresh').addEventListener('click', () => { load(true); if (st.grid) around(); });
  $('.wx-keep').addEventListener('click', () => { store.keep(st); keepSay(); msg.textContent = 'Kept. The widget will open with this place.'; });
  $('.wx-forget').addEventListener('click', () => { store.forget(); keepSay(); msg.textContent = 'Forgotten. Nothing about this widget is stored now.'; });
  const eb = $('.wx-edit-btn'), ed = $('.wx-edit');
  eb.addEventListener('click', () => { ed.hidden = !ed.hidden; eb.setAttribute('aria-expanded', String(!ed.hidden)); });

  keepSay(); modelSay(); load();
  if (st.grid && st.place) around();
  addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  addEventListener('online', () => load());
}
