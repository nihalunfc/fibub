// Pick the accent of the device voice, and say one line with it. Used by the speaking figures.
import { play, ready, canSpeak, stopAll } from './speech.js';
export { canSpeak, stopAll };
export const NO_VOICE = 'This browser has no English voice, so it cannot read aloud. Read the lines aloud yourself, or open the page in Chrome, Edge or Safari.';
const ACCENTS = [['en-IN', 'Indian'], ['en-GB', 'British'], ['en-US', 'American']];

/** Accent (only those this device has) and speed menus. Returns { say(text) → Promise, stop() }. */
export function voiceBar(parent, { slow = true } = {}) {
  const acc = document.createElement('select'), sp = document.createElement('select');
  acc.className = sp.className = 'en-sel';
  acc.setAttribute('aria-label', 'Accent'); sp.setAttribute('aria-label', 'Speed');
  for (const [v, t] of [['0.7', 'Slow'], ['0.85', 'Clear'], ['1', 'Normal']]) sp.append(new Option(t, v));
  sp.value = slow ? '0.85' : '1';
  parent.append(acc, sp);
  acc.hidden = true;
  ready().then((vs) => {
    const have = ACCENTS.filter(([l]) => vs.some((v) => v.lang.replace('_', '-').toLowerCase() === l.toLowerCase()));
    for (const [v, t] of have) acc.append(new Option(`${t} voice`, v));
    acc.hidden = have.length < 2;
  });
  return {
    async say(text) { await ready(); return play([{ who: 'N', text }], { rate: +sp.value, accent: acc.value || 'en-IN' }).done; },
    stop: stopAll,
  };
}
