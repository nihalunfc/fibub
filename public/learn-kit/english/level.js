// Level check: 18 questions from sets/<data-set>.js, 6 for each step (item.step 1, 2, 3), then where to start.
// Nothing is stored. In a lesson: <figure class="fig" data-fig="level" data-set="level"><figcaption>...</figcaption></figure>
import { put } from '../kit.js';
import { startAt } from './level-core.js';
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export default async function (host, { data }) {
  const base = document.querySelector('[data-kit]')?.dataset.kit || '';
  const set = (await import(`${base}sets/${data.set}.js`)).default;
  const box = put(host, document.createElement('div')); box.className = 'en-drill';
  const start = () => {
    let k = 0; const right = { 1: 0, 2: 0, 3: 0 }, items = [1, 2, 3].flatMap((s) => shuffle(set.items.filter((i) => i.step === s)).slice(0, 6)), wrong = [];
    const show = () => {
      if (k >= items.length) return end();
      const it = items[k];
      box.innerHTML = `<p class="lk-p-head">Question ${k + 1} of ${items.length}</p><div class="en-bar"><span style="width:${(100 * k) / items.length}%"></span></div><p class="en-qtext">${it.q}</p><div class="en-opts"></div>`;
      const add = (label, i) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'en-pick', innerHTML: label }); b.addEventListener('click', () => { if (i === it.answer) right[it.step]++; else wrong.push(it); k++; show(); box.querySelector('button')?.focus({ preventScroll: true }); }); box.lastElementChild.append(b); };
      shuffle(it.options.map((o, i) => [o, i])).forEach(([o, i]) => add(o, i));
      add('I am not sure', -1);
    };
    const end = () => {
      const s = startAt(right), r = set.result[s];
      box.innerHTML = `<p class="lk-p-head">${r.title}</p><p>${r.text}</p><p>Step 1: <b>${right[1]} of 6</b>. Step 2: <b>${right[2]} of 6</b>. Step 3: <b>${right[3]} of 6</b>.</p>${wrong.length ? `<details class="en-transcript"><summary>See the answers you missed (${wrong.length})</summary>${wrong.map((it) => `<p>${it.q}<br><b>${it.options[it.answer]}</b>. ${it.sol}</p>`).join('')}</details>` : ''}<div class="lk-controls"><button type="button" class="lk-btn">↻ Try again</button></div>`;
      box.querySelector('.lk-btn').addEventListener('click', start);
    };
    show();
  };
  start();
}
