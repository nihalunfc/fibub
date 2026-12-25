// Ear training: the voice says one of two words that sound close; tap the one you heard.
// In a lesson: <figure class="fig" data-fig="ears" data-pairs="zoo:Sue|zip:sip"><figcaption>...</figcaption></figure>
import { put } from '../kit.js';
import { voiceBar, canSpeak, NO_VOICE } from './voice.js';
import { pairs } from './marks.js';

export default function (host, { data }) {
  const P = pairs(data.pairs), N = Math.min(+(data.n || 8), P.length * 2);
  const box = put(host, document.createElement('div')); box.className = 'en-ears';
  const bar = document.createElement('div'); bar.className = 'lk-controls';
  const again = Object.assign(document.createElement('button'), { type: 'button', className: 'lk-btn lk-primary', textContent: '▶ Start' });
  bar.append(again);
  const voice = voiceBar(bar);
  const opts = document.createElement('div'); opts.className = 'en-two';
  const out = document.createElement('p'); out.className = 'en-note'; out.setAttribute('role', 'status');
  out.textContent = 'Press Start, listen, and tap the word you heard.';
  box.append(bar, opts, out);
  if (!canSpeak()) { again.disabled = true; out.textContent = NO_VOICE; return; }
  let deck = [], k = 0, right = 0, target = '';
  const say = () => voice.say(target);
  const ask = () => {
    const pair = deck[k]; target = pair[Math.random() < 0.5 ? 0 : 1];
    opts.innerHTML = ''; again.textContent = '▶ Hear again';
    pair.forEach((w) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'en-word', textContent: w });
      b.addEventListener('click', () => {
        if (b.dataset.done) return voice.say(w);
        const ok = w === target; if (ok) right++;
        [...opts.querySelectorAll('.en-word')].forEach((x) => { x.dataset.done = '1'; x.classList.add(x.textContent === target ? 'ok' : 'no'); });
        k++;
        out.textContent = `${ok ? 'Yes' : 'Not this time'}: it was "${target}". ${right} right out of ${k}. Tap either word to hear it.`;
        const nx = Object.assign(document.createElement('button'), { type: 'button', className: 'lk-btn lk-primary', textContent: k < deck.length ? 'Next →' : 'Finish' });
        nx.addEventListener('click', () => { if (k < deck.length) { ask(); say(); } else end(); });
        opts.append(nx); nx.focus({ preventScroll: true });
      });
      opts.append(b);
    });
    out.textContent = `Word ${k + 1} of ${deck.length}: which one did you hear?`;
  };
  const end = () => { opts.innerHTML = ''; target = ''; again.textContent = '↻ Play again'; out.textContent = `You heard ${right} of ${deck.length} correctly. ${right >= deck.length - 1 ? 'Sharp ears! Now say the pairs aloud yourself.' : 'Hearing the difference comes first, then saying it. Try again at the Slow speed.'}`; };
  again.addEventListener('click', () => {
    if (target) return say();
    const mix = () => [...P].sort(() => Math.random() - 0.5);
    deck = [...mix(), ...mix()].slice(0, N); k = right = 0; ask(); say();
  });
}
