// Progress for the long text courses (src/courses/). Kept only in the learner's browser:
// sessionStorage (this tab) by default, localStorage when they tick "Remember my progress on this device".
// Moving it between devices (code, QR code, link, share, file) is on /learn/progress/. Nothing is sent anywhere.
// `last` is the lesson open most recently ([slug, label, date]), for "Continue where you left off" on the Learn pages.
import { encodeProgress, hasWork, linkFor, type Progress } from '../lib/progress/code';
import { askToPersist, hasAnyProgress, isApp, readCourses, setAsked, wasAsked } from '../lib/progress/store';

// The bar's nudge to install (nihal, 2026-12-24): only after the learner has chosen to keep progress, never a pop-up.
const appLine = () => (isApp() ? '' : ' For the easiest way back, <a href="/app/" data-install>keep fibub as an app</a>.');

// The lesson list is open beside the text on computers and folded at the top on phones.
const side = document.querySelector<HTMLDetailsElement>('.cs-side');
if (side && matchMedia('(min-width: 960px)').matches) side.open = true;

const root = document.querySelector<HTMLElement>('[data-course]');
if (root) {
  const id = root.dataset.course!;
  const KEY = `fibub-course-${id}-v1`;
  const empty = (): Progress => ({ v: 1, course: id, done: {}, quiz: {} });
  const get = (s: Storage) => { try { return s.getItem(KEY); } catch { return null; } };
  const valid = (p: unknown): p is Progress => !!p && typeof p === 'object' && (p as Progress).v === 1 && (p as Progress).course === id
    && typeof (p as Progress).done === 'object' && typeof (p as Progress).quiz === 'object';
  const parse = (s: string | null) => { try { const p = s && JSON.parse(s); return valid(p) ? p : null; } catch { return null; } };

  let remember = !!get(localStorage);
  let prog: Progress = parse(get(localStorage)) ?? parse(get(sessionStorage)) ?? empty();
  const today = () => new Date().toISOString().slice(0, 10);

  function save() {
    try {
      const s = JSON.stringify(prog);
      if (remember) { localStorage.setItem(KEY, s); sessionStorage.removeItem(KEY); }
      else { sessionStorage.setItem(KEY, s); localStorage.removeItem(KEY); }
    } catch { /* storage blocked: progress lasts for this page only */ }
    paint();
    dispatchEvent(new Event('fibub-course-saved'));
  }

  const msg = (t: string) => { const m = root.querySelector('[data-prog-msg]'); if (m) m.textContent = t; };
  const lessonSlug = root.dataset.lesson;

  function paint() {
    root!.querySelectorAll<HTMLAnchorElement>('a[data-lesson]').forEach((a) => a.classList.toggle('done', !!prog.done[a.dataset.lesson!]));
    const total = Number(root!.dataset.total || 0), n = Object.keys(prog.done).length;
    root!.querySelectorAll('[data-prog-count]').forEach((e) => (e.textContent = String(n)));
    root!.querySelectorAll<HTMLElement>('[data-prog-bar]').forEach((e) => (e.style.width = `${total ? Math.min(100, (100 * n) / total) : 0}%`));
    root!.querySelectorAll<HTMLInputElement>('[data-prog-remember]').forEach((r) => (r.checked = remember));
    const btn = root!.querySelector<HTMLButtonElement>('[data-mark-done]');
    if (btn && lessonSlug) { const d = !!prog.done[lessonSlug]; btn.textContent = d ? '✓ Done (tap to undo)' : 'Mark this lesson as done'; btn.classList.toggle('is-done', d); }
  }

  root.querySelector('[data-mark-done]')?.addEventListener('click', () => {
    if (!lessonSlug) return;
    if (prog.done[lessonSlug]) delete prog.done[lessonSlug]; else prog.done[lessonSlug] = today();
    save();
  });
  root.querySelectorAll<HTMLInputElement>('[data-prog-remember]').forEach((r) => r.addEventListener('change', (e) => { remember = (e.target as HTMLInputElement).checked; save(); if (remember) void askToPersist(); }));
  root.querySelector('[data-prog-clear]')?.addEventListener('click', () => {
    prog = empty(); try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* */ }
    remember = false; paint(); msg('Progress cleared from this browser.');
  });
  // One tap: send a restore link (every course in this browser) with the phone's share sheet. The other ways to
  // save and bring back progress are on /learn/progress/ (src/scripts/progress.ts).
  root.querySelector('[data-prog-share]')?.addEventListener('click', async () => {
    const all = Object.fromEntries(Object.entries(readCourses()).filter(([, p]) => hasWork(p)));
    if (!Object.keys(all).length) { msg('Nothing to share yet: finish a lesson first.'); return; }
    const url = linkFor(encodeProgress(all, today()), location.origin), title = 'My fibub course progress';
    if (url.length > 6000) { location.href = '/learn/progress/#save'; return; } // too long for some chat apps
    try {
      if (navigator.share) await navigator.share({ title, text: `${title} (${today()}). Open this link to bring it back:`, url });
      else { await navigator.clipboard.writeText(url); msg('Restore link copied. Open it on another device to bring your progress back.'); }
    } catch (e) { if ((e as Error).name !== 'AbortError') location.href = '/learn/progress/#save'; }
  });

  // Quiz: pick one answer per question; the reason shows either way. The score is kept with the progress.
  const quiz = root.querySelector<HTMLElement>('[data-quiz]');
  if (quiz && lessonSlug) {
    const qs = [...quiz.querySelectorAll<HTMLFieldSetElement>('.cs-q')];
    let right = 0, answered = 0;
    qs.forEach((fs) => fs.addEventListener('click', (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button[data-choice]');
      if (!b || fs.dataset.done) return;
      fs.dataset.done = '1'; answered++;
      const ok = Number(b.dataset.choice) === Number(fs.dataset.ans); if (ok) right++;
      b.classList.add(ok ? 'right' : 'wrong');
      fs.querySelector<HTMLButtonElement>(`button[data-choice="${fs.dataset.ans}"]`)?.classList.add('right');
      fs.querySelectorAll('button').forEach((x) => x.setAttribute('aria-disabled', 'true'));
      const why = fs.querySelector<HTMLElement>('.cs-why')!; why.hidden = false; why.prepend(ok ? 'Right. ' : 'Not quite. ');
      if (answered === qs.length) {
        quiz.querySelector('[data-quiz-score]')!.textContent = `You got ${right} of ${qs.length}.${right === qs.length ? ' Well done.' : ' Read the reasons above, then try the lesson again later.'}`;
        prog.quiz[lessonSlug] = [right, qs.length];
        // Finishing the quiz ticks the lesson off, so the course home moves on to the next one.
        if (!prog.done[lessonSlug]) { prog.done[lessonSlug] = today(); msg('Quiz finished: lesson marked as done.'); }
        save();
      }
    }));
  }
  // Finish in order (nihal, 2026-11-22): the course home gets one button to the first lesson not yet done,
  // in syllabus order (the module list is already in that order).
  const home = root.querySelector<HTMLElement>('.cs-main .cs-meta');
  if (home && !lessonSlug) {
    const go = document.createElement('a'); go.className = 'btn cs-go'; home.after(go);
    const paintGo = () => {
      const links = [...root.querySelectorAll<HTMLAnchorElement>('.cs-modcard a[data-lesson]')];
      const next = links.find((a) => !prog.done[a.dataset.lesson!]);
      const n = Object.keys(prog.done).length;
      go.hidden = !links.length;
      if (!next) { go.href = '#progress'; go.textContent = 'All written lessons done. Well done!'; return; }
      go.href = next.href; go.textContent = `${n ? 'Continue' : 'Start'}: ${next.textContent!.trim().replace(/\s+/g, ' ')} →`;
    };
    paintGo(); addEventListener('fibub-course-saved', paintGo);
  }

  // Keep your progress (nihal, 2026-11-22). Progress lasts for this tab until the learner chooses to keep it
  // on this device, so once they have some, a small bar offers that, and closing the tab asks first.
  const has = () => Object.keys(prog.done).length + Object.keys(prog.quiz).length > 0;
  const DISMISS = 'fibub-course-keep-dismissed';
  const bar = document.createElement('div');
  bar.className = 'cs-keep'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Keep your progress'); bar.hidden = true;
  bar.innerHTML = '<p><strong>Keep your progress?</strong> Right now it lasts only until you close this tab.</p><div><button type="button" class="btn" data-keep>Keep it on this device</button><button type="button" class="cs-keep-x" aria-label="Not now" data-keep-x>Not now</button></div>';
  document.body.append(bar);
  const dismissed = () => { try { return sessionStorage.getItem(DISMISS) === '1'; } catch { return false; } };
  const paintKeep = () => { bar.hidden = remember || !has() || dismissed(); };
  bar.querySelector('[data-keep]')!.addEventListener('click', () => {
    remember = true; save(); void askToPersist();
    bar.innerHTML = `<p>Saved on this device. Only this browser can see it.${appLine()} <a href="/learn/progress/#save">Move it to another device</a>.</p>`;
    bar.hidden = false; setTimeout(() => (bar.hidden = true), 12000);
  });
  bar.querySelector('[data-keep-x]')!.addEventListener('click', () => { try { sessionStorage.setItem(DISMISS, '1'); } catch { /* */ } bar.hidden = true; });
  addEventListener('fibub-course-saved', paintKeep); paintKeep();
  // Moving between fibub pages keeps this tab's progress, so only leaving the site or closing the tab asks.
  let internal = false;
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest?.('a');
    if (a && a.origin === location.origin) internal = true;
  }, true);
  addEventListener('beforeunload', (e) => {
    if (internal || remember || !has()) { internal = false; return; }
    e.preventDefault(); e.returnValue = '';
  });

  // Bring progress back before starting (nihal, 2026-12-24): with no progress in this browser, the first Start (or
  // lesson link) on a course home asks once per tab. A lesson opened straight from a search only gets a small bar,
  // so nothing covers the page.
  const askFirst = () => !wasAsked() && !hasAnyProgress();
  const BRING = '/learn/progress/#bring';
  if (!lessonSlug) root.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a.cs-go, a[data-lesson]');
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !askFirst()) return;
    e.preventDefault();
    const dlg = document.createElement('dialog'); dlg.className = 'inst-dlg cs-ask'; dlg.setAttribute('aria-labelledby', 'cs-ask-h');
    dlg.innerHTML = `<h2 id="cs-ask-h">Studied on fibub before?</h2><p>There is no progress in this browser yet. If you started on another device or browser${isApp() ? ' (or before you installed the app)' : ''}, bring your progress back first, then carry on where you stopped.</p><div class="cs-ask-b"><a class="btn" href="${BRING}">Bring my progress back</a><button type="button" class="btn secondary">I'm new, start</button></div>`;
    document.body.append(dlg);
    dlg.querySelector('button')!.addEventListener('click', () => { setAsked(); internal = true; location.href = a.href; });
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); });
    dlg.showModal();
  });
  else if (askFirst()) {
    const ask = document.createElement('div');
    ask.className = 'cs-keep cs-bring'; ask.setAttribute('role', 'region'); ask.setAttribute('aria-label', 'Bring your progress back');
    ask.innerHTML = `<p><strong>Studied here before?</strong> Bring your progress back before you start.</p><div><a class="btn" href="${BRING}">Bring it back</a><button type="button" class="cs-keep-x">I'm new</button></div>`;
    document.body.append(ask);
    ask.querySelector('button')!.addEventListener('click', () => { setAsked(); ask.remove(); });
    addEventListener('fibub-course-saved', () => { if (has()) ask.remove(); });
  }

  // Progress brought back or changed elsewhere (another tab, or a page kept by the Back button) must not be
  // overwritten by the copy this page has in memory.
  addEventListener('pageshow', (e) => { if (e.persisted) { internal = true; location.reload(); } });
  addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    remember = !!get(localStorage); prog = parse(get(localStorage)) ?? prog;
    paint();
  });
  if (remember && isApp()) void askToPersist(); // installed apps are granted this without a question

  // Remember this lesson as the place to pick up from (kept with the progress, in the same storage).
  if (lessonSlug) {
    const label = (root.querySelector('.cs-kicker')?.textContent?.match(/Lesson ([\d.]+)/)?.[1] ?? '') + ' ' + (root.querySelector('h1')?.textContent ?? '');
    prog.last = [lessonSlug, label.trim(), today()]; save();
  }
  paint();
}
