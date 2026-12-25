// Talk ladder: say the same talk three times, each time in less time (the "4/3/2" fluency exercise, made shorter for
// school students). You already know what to say, so your mouth learns to say it faster.
// In a lesson: <figure class="fig" data-fig="ladder" data-secs="60,45,30" data-topics="My school|My best friend"><figcaption>...</figcaption></figure>
import { put } from '../kit.js';
import { record, canRecord, REFUSED } from './mic.js';
import { list } from './marks.js';

export default function (host, { data }) {
  const secs = (data.secs || '60,45,30').split(',').map(Number), topics = list(data.topics);
  const box = put(host, document.createElement('div')); box.className = 'en-speak';
  let t = 0, round = 0, timer = 0, r = null, urls = [], starting = false;
  box.innerHTML = `<div class="en-task"><p><b>Your topic</b></p><p data-topic></p></div>
    <div class="en-phase" aria-live="polite"></div><div class="en-bar"><span></span></div>
    <div class="lk-controls"><button type="button" class="lk-btn lk-primary" data-go></button><button type="button" class="lk-btn" data-new>Another topic</button>
    <label class="en-check"><input type="checkbox" data-rec> Record me (stays on this device)</label></div><div class="en-rec"></div>`;
  const $ = (s) => box.querySelector(s), phase = $('.en-phase'), fill = $('.en-bar span'), go = $('[data-go]'), nw = $('[data-new]'), rec = $('[data-rec]'), out = $('.en-rec');
  rec.disabled = !canRecord(); nw.hidden = topics.length < 2;
  const idle = () => {
    fill.style.width = '0'; box.dataset.phase = '';
    if (round < secs.length) { phase.textContent = `Round ${round + 1} of ${secs.length}: ${secs[round]} seconds.${round ? ' Same talk, a little faster.' : ''}`; go.textContent = `▶ Start round ${round + 1}`; }
    else { phase.textContent = `All ${secs.length} rounds done. Which one felt easiest?`; go.textContent = '↻ Start again'; }
  };
  const clear = () => { urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; out.innerHTML = ''; round = 0; idle(); };
  const stop = async () => {
    clearInterval(timer); timer = 0; const n = round + 1; round++; nw.disabled = false; idle();
    if (r) { const u = await r.stop(); r = null; urls.push(u); out.insertAdjacentHTML('beforeend', `<p>Round ${n}: <audio controls src="${u}"></audio></p>`); }
  };
  const pickTopic = () => { $('[data-topic]').textContent = topics[t]; clear(); };
  nw.addEventListener('click', () => { t = (t + 1) % topics.length; pickTopic(); });
  go.addEventListener('click', async () => {
    if (starting) return;
    if (timer) return stop();
    if (round >= secs.length) return clear();
    if (rec.checked) { starting = true; try { r = await record(); } catch { r = null; rec.checked = false; out.textContent = REFUSED; } starting = false; }
    const s = secs[round], t0 = performance.now(); go.textContent = '■ Stop'; nw.disabled = true; box.dataset.phase = 'speak';
    const tick = () => { const left = Math.max(0, s - (performance.now() - t0) / 1000); phase.textContent = `Speak: ${Math.ceil(left)} s left`; fill.style.width = `${100 * (1 - left / s)}%`; if (left <= 0) stop(); };
    timer = setInterval(tick, 100); tick();
  });
  pickTopic();
}
