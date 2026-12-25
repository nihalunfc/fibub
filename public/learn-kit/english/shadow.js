// Listen and repeat ("shadowing"): hear a line, say it with the voice, record yourself, then hear both one after the other.
// In a lesson: <figure class="fig" data-fig="shadow" data-lines="Good *morning*, sir.|May I come *in*?"><figcaption>...</figcaption></figure>
// Stars mark the strong words. The recording stays in this tab (see mic.js).
import { put } from '../kit.js';
import { voiceBar, canSpeak, NO_VOICE } from './voice.js';
import { record, canRecord, REFUSED } from './mic.js';
import { plain, marked, list } from './marks.js';

export default function (host, { data }) {
  const box = put(host, document.createElement('div'));
  box.className = 'en-shadow';
  const bar = document.createElement('div'); bar.className = 'lk-controls'; box.append(bar);
  const voice = voiceBar(bar);
  const note = document.createElement('p'); note.className = 'en-note'; note.setAttribute('role', 'status');
  let active = null; // the line being recorded
  const audio = new Audio();
  const playBack = (url) => new Promise((res) => { audio.src = url; audio.onended = audio.onerror = () => res(); audio.play().catch(() => res()); });
  const quiet = () => { voice.stop(); audio.pause(); };
  if (!canSpeak()) note.textContent = NO_VOICE;
  const lines = list(data.lines);
  lines.forEach((l, i) => {
    const row = document.createElement('div'); row.className = 'en-line';
    const p = document.createElement('p'); p.innerHTML = marked(l);
    const btns = document.createElement('div'); btns.className = 'en-line-b';
    const mk = (t, label) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'lk-btn en-small', textContent: t }); b.setAttribute('aria-label', `${label}: line ${i + 1}`); btns.append(b); return b; };
    const hear = mk('▶ Hear', 'Hear'), rec = mk('● Record', 'Record yourself'), both = mk('⇄ Compare', 'Compare the voice with yours');
    hear.disabled = !canSpeak(); rec.disabled = !canRecord(); both.disabled = true;
    let url = null;
    hear.addEventListener('click', () => { quiet(); voice.say(plain(l)); });
    rec.addEventListener('click', async () => {
      if (active) { const a = active; if (a.row !== row) return void (note.textContent = 'Stop the other recording first.');
        active = null; rec.textContent = '● Again'; row.classList.remove('en-rec-on');
        if (url) URL.revokeObjectURL(url);
        url = await a.r.stop(); both.disabled = false; note.textContent = 'Recorded. Press Compare to hear the voice, then yourself.'; return; }
      quiet();
      active = { row }; rec.disabled = true;
      try { active.r = await record(); rec.textContent = '■ Stop'; row.classList.add('en-rec-on'); note.textContent = 'Recording. Say the line, then press Stop.'; }
      catch { active = null; note.textContent = REFUSED; }
      rec.disabled = false;
    });
    both.addEventListener('click', async () => { quiet(); if (canSpeak()) await voice.say(plain(l)); await playBack(url); });
    row.append(p, btns); box.append(row);
  });
  box.append(note);
}
