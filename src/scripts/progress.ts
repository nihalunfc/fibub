// /learn/progress/: save course progress (share, link, QR, code, file) and bring it back (scan, paste, link, file).
// Everything happens in this browser. The code format is src/lib/progress/code.ts; storage is src/lib/progress/store.ts.
import { countDone, decodeProgress, encodeProgress, findCodes, hasWork, linkFor, mergeProgress, newIn, splitProgress, textCode, PAGE, type Courses, type LessonIndex } from '../lib/progress/code';
import { askToPersist, countMarks, isApp, isKept, keepAll, makeFile, parseFile, readCourses, readExtras, restore, setAsked, todayStr, type Extras } from '../lib/progress/store';

const root = document.querySelector<HTMLElement>('[data-progress-page]')!;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
const on = (s: string, f: (e: Event) => void, ev = 'click') => $(s).addEventListener(ev, f);
const mk = (tag: string, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const plural = (n: number, one: string) => `${n.toLocaleString('en')} ${one}${n === 1 ? '' : 's'}`;
const niceDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const saveSay = (t: string) => { $('[data-save-say]').textContent = t; };
const bringSay = (t: string) => { $('[data-bring-say]').textContent = t; };

// Course and lesson names; loaded straight away so the page also works offline afterwards.
let names: LessonIndex | null = null;
const loadNames = async () => { names ??= await fetch(`${PAGE}lessons.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null); return names; };
const nameOf = (id: string) => (names && Object.hasOwn(names, id) ? names[id][0] : id);
const working = () => Object.fromEntries(Object.entries(readCourses()).filter(([, p]) => hasWork(p)));
const newest = (cs: Courses) => Object.values(cs).sort((a, b) => (b.last?.[2] ?? '').localeCompare(a.last?.[2] ?? ''));

// ---------- what is here now ----------
function courseList(ul: HTMLElement, cs: Courses) {
  ul.replaceChildren(...newest(cs).map((p) => {
    const li = mk('li'), a = mk('a', nameOf(p.course)) as HTMLAnchorElement, n = countDone(p);
    a.href = `/learn/courses/${p.course}/${p.last ? `${p.last[0]}/` : ''}`;
    li.append(a, `: ${plural(n, 'lesson')} done${p.last ? `, last open: ${p.last[1]}` : ''}`);
    return li;
  }));
}
async function paint() {
  const cs = working(), ids = Object.keys(cs), n = ids.reduce((s, id) => s + countDone(cs[id]), 0), extras = readExtras(), marks = countMarks(extras);
  const any = ids.length > 0 || marks > 0, kept = ids.every(isKept);
  $('[data-now]').textContent = ids.length ? `On this device now: ${plural(n, 'lesson')} done in ${plural(ids.length, 'course')}.${kept ? '' : ' Some of it lasts only until you close this tab.'}`
    : 'No course progress in this browser yet. Studied on another phone, computer or browser? Bring your progress back before you start.';
  $('[data-now-list]').hidden = !ids.length; courseList($('[data-now-list]'), cs);
  $('[data-now-keep]').hidden = !ids.length || kept;
  $('[data-save-none]').hidden = any; $('[data-save-ways]').hidden = !any;
  $('[data-file-note]').textContent = marks ? `The fullest backup: every course, plus the ${plural(marks, 'practice question')} you have tried, which do not fit in a code, link or QR code.` : 'The fullest backup: every course, plus any practice questions you try.';
  $('[data-qr-box]').hidden = true;
  if (ids.length && kept) {
    let safe = false; try { safe = !!(await navigator.storage?.persisted?.()); } catch { /* older browser */ }
    $('[data-now-safe]').textContent = safe ? 'Kept on this device, and the browser has agreed not to clear it on its own.'
      : `Kept on this device. The browser can still clear it if space runs low${ios ? ' or if you do not open fibub for a week' : ''}, so ${isApp() ? 'save a copy below now and then' : 'keep fibub as an app or save a copy below'}.`;
  } else $('[data-now-safe]').textContent = '';
}
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
$('[data-ios]').hidden = !ios;
on('[data-keep]', async () => {
  if (!keepAll()) { $('[data-now-safe]').textContent = 'This browser is blocking storage, so save a copy below instead.'; return; }
  await askToPersist(); void paint();
});

// ---------- save ----------
const code = () => encodeProgress(working(), todayStr());
const link = () => linkFor(code(), location.origin);
const TITLE = 'My fibub course progress';
async function copy(text: string, done: string) {
  const out = $<HTMLTextAreaElement>('[data-out]');
  try { await navigator.clipboard.writeText(text); out.hidden = true; saveSay(done); }
  catch { out.value = text; out.hidden = false; out.focus(); out.select(); saveSay('Your browser did not allow copying. Press and hold the text above to copy it.'); }
}
const progressFile = (type: string, ext: string) => new File([JSON.stringify(makeFile(todayStr()))], `fibub-progress-${todayStr()}.${ext}`, { type });
async function share(data: ShareData) {
  try { await navigator.share(data); saveSay('Shared. Open it on the other device to bring your progress back.'); }
  catch (e) { if ((e as Error).name !== 'AbortError') saveSay('Sharing did not work here. Copy the restore link or download the file instead.'); }
}
const hasCourses = () => Object.keys(working()).length > 0 || (saveSay('Only practice questions are saved here so far. Use the file for those.'), false);
// Phones share files only of a few kinds, so the shared file is plain text; "Load a file" reads both.
const canShareFile = () => { try { return !!navigator.canShare?.({ files: [new File(['{}'], 'a.txt', { type: 'text/plain' })] }); } catch { return false; } };
$('[data-share]').hidden = !navigator.share;
$('[data-share-file]').hidden = !canShareFile();
const LONG = 6000; // some chat apps cut very long links (over about 1,000 lessons), so those go as a file
on('[data-share]', () => {
  if (!hasCourses()) return;
  if (link().length > LONG && canShareFile()) { void share({ title: TITLE, files: [progressFile('text/plain', 'txt')] }); return; }
  void share({ title: TITLE, text: `${TITLE} (${niceDate(todayStr())}). Open this link to bring it back:`, url: link() });
});
on('[data-share-file]', () => void share({ title: TITLE, files: [progressFile('text/plain', 'txt')] }));
on('[data-copy-link]', () => { if (hasCourses()) void copy(link(), 'Restore link copied. Paste it somewhere safe, such as a message to yourself.'); });
on('[data-copy-code]', () => { if (hasCourses()) void copy(textCode(code()), 'Code copied. On the other device, open Learn, then "Bring your progress back", and paste it.'); });
on('[data-bookmark]', () => {
  if (!hasCourses()) return;
  // Pages cannot make bookmarks, so the link goes in the address bar for the learner to bookmark.
  history.replaceState(null, '', `${PAGE}#r=${code()}`);
  saveSay(isApp() ? 'The app has no bookmarks. Use Copy restore link instead.' : matchMedia('(pointer: coarse)').matches ? 'Your restore link is now this page\'s address. Bookmark it from the browser menu (☆ or Share, then Add Bookmark).' : 'Your restore link is now this page\'s address. Press Ctrl + D (Cmd + D on a Mac) to bookmark it.');
});
on('[data-download]', () => {
  const a = document.createElement('a'), f = progressFile('application/json', 'json');
  a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  saveSay('File downloaded. Load it on this page to bring your progress back.');
});
let qrs: string[] = [], at = 0;
async function showQr() {
  const { encode, toSvg } = await import('../lib/gaps/qr-encode');
  $<HTMLImageElement>('[data-qr-img]').src = `data:image/svg+xml,${encodeURIComponent(toSvg(encode(qrs[at], 'L'), 760))}`;
  $('[data-qr-n]').textContent = qrs.length > 1 ? `QR code ${at + 1} of ${qrs.length}. Scan each one; they can be in any order.` : 'Scan it with the other device\'s camera, or with "Scan with the camera" on this page there.';
  $('[data-qr-nav]').hidden = qrs.length < 2;
  $<HTMLButtonElement>('[data-qr-prev]').disabled = at === 0; $<HTMLButtonElement>('[data-qr-next]').disabled = at === qrs.length - 1;
  $('[data-qr-box]').hidden = false; $('[data-qr-box]').scrollIntoView({ block: 'nearest' });
}
on('[data-qr]', () => {
  if (!hasCourses()) return;
  const parts = splitProgress(working());
  qrs = parts.map((p, i) => linkFor(encodeProgress(p, todayStr(), i + 1, parts.length), location.origin)); at = 0;
  void showQr();
});
on('[data-qr-prev]', () => { at = Math.max(0, at - 1); void showQr(); });
on('[data-qr-next]', () => { at = Math.min(qrs.length - 1, at + 1); void showQr(); });

// ---------- bring back: every way ends in offer(), which shows what was found and asks before adding it ----------
type Found = { courses: Courses; extras: Extras | null; saved: string; more?: string };
const box = $('[data-found]');
function offer(f: Found) {
  const here = readCourses(), mine = readExtras();
  const cs = Object.fromEntries(Object.entries(f.courses).filter(([, p]) => hasWork(p)));
  const ids = Object.keys(cs), n = ids.reduce((s, id) => s + countDone(cs[id]), 0), marks = f.extras ? countMarks(f.extras) : 0, skills = Object.keys(f.extras?.skills ?? {}).length;
  const fresh = ids.reduce((s, id) => s + newIn(here[id], cs[id]), 0)
    + Object.entries(f.extras?.qbank ?? {}).reduce((s, [b, m]) => s + Object.keys(m).filter((k) => (mine.qbank[b]?.[k] ?? -1) < m[k]).length, 0)
    + Object.entries(f.extras?.skills ?? {}).filter(([k, t]) => t.some((v, i) => v && !mine.skills[k]?.[i])).length;
  box.replaceChildren(); box.hidden = false;
  const btns = mk('div', '', 'pg-btns'), ul = mk('ul');
  const button = (t: string, cls: string, f2: () => void) => { const b = mk('button', t, cls) as HTMLButtonElement; b.type = 'button'; b.addEventListener('click', f2); btns.append(b); };
  const close = () => { box.hidden = true; clearHash(); };
  courseList(ul, cs);
  if (!ids.length && !marks && !skills) { box.append(mk('h2', 'Nothing to bring back'), mk('p', 'That copy holds no finished lessons.')); button('Close', 'btn secondary', close); }
  else {
    const what = [ids.length ? `${plural(n, 'lesson')} done in ${plural(ids.length, 'course')}` : '', marks ? plural(marks, 'practice question') : '', skills ? `step ticks for ${plural(skills, 'home skills lesson')}` : ''].filter(Boolean).join(', ');
    box.append(mk('h2', fresh ? 'Progress found' : 'You already have all of this'), mk('p', `${what}${f.saved ? `, saved on ${niceDate(f.saved)}` : ''}.${f.more ?? ''}`), ul);
    if (fresh) {
      button('Bring it back and keep it on this device', 'btn', () => finish(true));
      button('Only until I close this tab', 'btn secondary', () => finish(false));
      button('Cancel', 'btn secondary', close);
    } else button('Close', 'btn secondary', close);
  }
  box.append(btns); box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center' });

  function finish(keep: boolean) {
    if (!restore(cs, f.extras, keep)) { box.append(mk('p', 'This browser is blocking storage, so progress cannot be kept here. Try a normal (not private) window.')); return; }
    if (keep) void askToPersist().then(paint);
    setAsked(); clearHash(); void paint();
    const now = readCourses(), first = newest(Object.fromEntries(ids.map((id) => [id, mergeProgress(now[id] ?? cs[id], cs[id])])))[0];
    const row = mk('div', '', 'pg-btns');
    box.replaceChildren(mk('h2', 'Your progress is back'), mk('p', `${keep ? 'It is kept on this device.' : 'It lasts until you close this tab.'}${!keep && skills ? ' Step ticks come back only when you keep it.' : ''}${f.more ?? ''}`), row);
    if (first) { const a = mk('a', `Continue: ${first.last ? first.last[1] : nameOf(first.course)}`, 'btn') as HTMLAnchorElement; a.href = `/learn/courses/${first.course}/${first.last ? `${first.last[0]}/` : ''}`; row.append(a); }
    if (!isApp()) { const a = mk('a', 'Keep fibub as an app', 'btn secondary') as HTMLAnchorElement; a.href = '/app/'; a.dataset.install = ''; row.append(a); }
    box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center' });
  }
}
const clearHash = () => { if (location.hash.startsWith('#r=')) history.replaceState(null, '', PAGE); };

let seen = new Map<number, Courses>(), setOf = '';
/** Read codes out of any text. Several QR codes of one set add up. Returns false if there is nothing usable. */
async function fromText(text: string): Promise<boolean> {
  const codes = findCodes(text);
  if (!codes.length) return false;
  if (!(await loadNames())) { bringSay('The course list could not be loaded. Connect to the internet and try again.'); return true; }
  for (const c of codes) {
    const d = decodeProgress(c, names!); if (!d) continue;
    const set = `${d.saved}/${d.parts}`; if (set !== setOf) { seen = new Map(); setOf = set; }
    seen.set(d.part, d.courses);
    const all: Courses = {};
    for (const cs of seen.values()) for (const [id, p] of Object.entries(cs)) all[id] = all[id] ? mergeProgress(all[id], p) : p;
    const left = d.parts - seen.size;
    bringSay('');
    offer({ courses: all, extras: null, saved: d.saved, more: (left > 0 ? ` This is ${seen.size} of ${d.parts} QR codes: scan the other ${left === 1 ? 'one' : left} too.` : '') + (d.skipped ? ` ${plural(d.skipped, 'lesson')} no longer on fibub left out.` : '') });
    return true;
  }
  bringSay('That code is cut short or has a mistake in it. Copy the whole code again, or make a new one.');
  return true;
}
on('[data-paste-go]', async () => {
  const text = $<HTMLTextAreaElement>('[data-paste]').value;
  if (!text.trim()) { bringSay('Paste your code or link in the box first.'); return; }
  const file = parseFile(text);
  if (file) { bringSay(''); await loadNames(); offer(file); return; }
  if (!(await fromText(text))) bringSay('No progress code found in that. It starts with "fibub:", or with a fibub.com link.');
});
on('[data-file]', async (e) => {
  const input = e.target as HTMLInputElement, f = input.files?.[0]; input.value = ''; if (!f) return;
  const text = f.size < 2e7 ? await f.text() : '', p = parseFile(text);
  if (p) { bringSay(''); await loadNames(); offer(p); } else if (!(await fromText(text))) bringSay('That file is not a fibub progress file.');
}, 'change');
async function fromLink() {
  if (!location.hash.startsWith('#r=')) return;
  if (!(await fromText(location.hash))) bringSay('That restore link is cut short. Copy the whole link again.');
  const say = $('[data-bring-say]'); if (say.textContent) say.scrollIntoView({ block: 'center' });
}

// Camera and screenshots: the browser's own QR reader when it has one, else jsQR (loaded only when needed).
const video = $<HTMLVideoElement>('[data-video]');
let stream: MediaStream | null = null, timer = 0, busy = false, detector: any;
async function readQr(src: HTMLVideoElement | ImageBitmap, w: number, h: number): Promise<string | null> {
  if (detector === undefined) try { const BD = (window as any).BarcodeDetector; detector = BD && (await BD.getSupportedFormats()).includes('qr_code') ? new BD({ formats: ['qr_code'] }) : null; } catch { detector = null; }
  if (detector) try { const r = await detector.detect(src); if (r[0]?.rawValue) return r[0].rawValue; } catch { /* fall through */ }
  const jsqr = (await import('jsqr')).default, cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true })!;
  for (const side of [1200, 700]) {
    const s = Math.min(1, side / Math.max(w, h)); cv.width = Math.round(w * s); cv.height = Math.round(h * s);
    x.drawImage(src, 0, 0, cv.width, cv.height);
    const r = jsqr(x.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); if (r?.data) return r.data;
  }
  return null;
}
function stop() {
  clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); stream = null; video.srcObject = null;
  video.hidden = true; $('[data-scan-stop]').hidden = true; $('[data-scan]').hidden = false;
}
on('[data-scan]', async () => {
  if (!navigator.mediaDevices?.getUserMedia) { bringSay('This browser cannot use the camera here. Use a screenshot, or your phone\'s camera app.'); return; }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }); }
  catch (e) { bringSay((e as Error).name === 'NotAllowedError' ? 'The camera was not allowed. Allow it in your browser settings, or scan with your phone\'s camera app.' : 'No camera could be started. Use a screenshot or paste the code instead.'); return; }
  video.srcObject = stream; video.hidden = false; $('[data-scan]').hidden = true; $('[data-scan-stop]').hidden = false;
  await video.play().catch(() => {}); bringSay('Point the camera at the QR code and hold still. Nothing is recorded.');
  timer = window.setInterval(async () => {
    if (busy || !video.videoWidth) return; busy = true;
    try {
      const t = await readQr(video, video.videoWidth, video.videoHeight);
      if (t && stream) { stop(); if (!(await fromText(t))) bringSay('That QR code is not fibub progress. On the other device, open this page and tap Show QR code.'); }
    } finally { busy = false; }
  }, 300);
});
on('[data-scan-stop]', () => { stop(); bringSay(''); });
addEventListener('pagehide', stop);
on('[data-scan-file]', async (e) => {
  const input = e.target as HTMLInputElement, f = input.files?.[0]; input.value = ''; if (!f) return;
  bringSay('Reading the picture...');
  try { const b = await createImageBitmap(f), t = await readQr(b, b.width, b.height); if (!t || !(await fromText(t))) bringSay(t ? 'That QR code is not fibub progress.' : 'No QR code found in that picture. Try a sharper one with the whole code in view.'); }
  catch { bringSay('That is not a picture this browser can open.'); }
}, 'change');

void paint();
void loadNames().then(() => { void paint(); void fromLink(); });
addEventListener('hashchange', () => void fromLink());
addEventListener('pageshow', (e) => { if (e.persisted) void paint(); });
