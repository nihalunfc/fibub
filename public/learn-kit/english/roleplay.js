// Role play: the device speaks the other person's lines and waits for yours. First with your line shown, then with only a
// hint. Scripts: public/learn-kit/<course>/talks/<name>.js, { title, me: 'B', lines: [{ who, name, text, cue? }] };
// a `cue` (what to say, in your own words) is needed on every line, so the parts can be swapped.
// In a lesson: <figure class="fig" data-fig="roleplay" data-talk="shop"><figcaption>...</figcaption></figure>
import { put, row, choice } from '../kit.js';
import { voiceBar, canSpeak, NO_VOICE } from './voice.js';
import { plain, marked } from './marks.js';

export default async function (host, { data }) {
  const base = document.querySelector('[data-kit]')?.dataset.kit || '';
  const T = (await import(`${base}talks/${data.talk}.js`)).default;
  const names = Object.fromEntries(T.lines.map((l) => [l.who, l.name]));
  let me = T.me, help = 'read', i = -1, run = 0;
  const box = put(host, document.createElement('div')); box.className = 'en-role';
  const head = document.createElement('p'); head.className = 'lk-p-head'; head.textContent = `Role play: ${T.title}`; box.append(head);
  const top = row(box);
  choice(top, 'You are', Object.entries(names), me, (v) => { me = v; reset(); });
  choice(top, 'Help', [['read', 'Show my line'], ['cue', 'Only a hint']], help, (v) => { help = v; reset(); });
  const log = document.createElement('div'); log.className = 'en-log'; log.setAttribute('aria-live', 'polite');
  const bar = document.createElement('div'); bar.className = 'lk-controls';
  const go = Object.assign(document.createElement('button'), { type: 'button', className: 'lk-btn lk-primary' });
  const show = Object.assign(document.createElement('button'), { type: 'button', className: 'lk-btn', textContent: 'Show and hear a good answer', hidden: true });
  bar.append(go, show); const voice = voiceBar(bar); box.append(log, bar);
  const bubble = (l, html, mine) => { const d = document.createElement('div'); d.className = 'en-bub' + (mine ? ' me' : ''); d.innerHTML = `<small>${mine ? 'You' : l.name}</small><span>${html}</span>`; log.append(d); log.scrollTop = log.scrollHeight; return d; };
  let mineEl = null;
  const next = async () => {
    const r = run; show.hidden = true;
    for (i++; i < T.lines.length; i++) {
      const l = T.lines[i];
      if (l.who === me) {
        mineEl = bubble(l, help === 'read' ? marked(l.text) : `<i>${l.cue}</i>`, true);
        go.disabled = false; go.textContent = 'I said it, go on'; show.hidden = help === 'read';
        return;
      }
      bubble(l, marked(l.text), false);
      go.disabled = true; go.textContent = 'Listen...';
      if (canSpeak()) await voice.say(plain(l.text));
      if (r !== run) return;
    }
    go.disabled = false; go.textContent = '↻ Start again'; i = -2;
    bubble({ name: 'fibub' }, help === 'read' ? 'Well done. Now choose "Only a hint" and do it without reading.' : 'Well done, you spoke without a script. Swap parts and try the other side.', false);
  };
  const reset = () => { run++; voice.stop(); i = -1; log.innerHTML = ''; go.disabled = false; go.textContent = '▶ Start talking'; show.hidden = true; if (!canSpeak()) bubble({ name: 'Note' }, NO_VOICE, false); };
  go.addEventListener('click', () => { if (i === -2) reset(); next(); });
  show.addEventListener('click', () => { const l = T.lines[i]; mineEl.querySelector('span').innerHTML = marked(l.text); voice.say(plain(l.text)); show.hidden = true; });
  reset();
}
