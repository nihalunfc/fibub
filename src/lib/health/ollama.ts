// Talk to MedGemma 2 (or any model) running in Ollama on the visitor's own computer. The browser calls only
// http://localhost:11434 (or 127.0.0.1), so the text never leaves the device. fibub runs no AI server.

export type Ask = { system: string; user: string } | { error: string };

export const DEFAULT_BASE = 'http://localhost:11434';

/** Only addresses on this computer are allowed, so nothing typed into a tool can be sent across the internet. */
export function safeBase(raw: string): string | null {
  try {
    const u = new URL(raw.trim() || DEFAULT_BASE);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)) return null;
    return u.origin;
  } catch { return null; }
}

export async function listModels(base: string, signal?: AbortSignal): Promise<string[]> {
  const r = await fetch(base + '/api/tags', { signal });
  if (!r.ok) throw new Error('Ollama answered ' + r.status);
  const j = await r.json();
  return ((j.models || []) as { name: string }[]).map((m) => m.name);
}

/** Best default: a MedGemma 2 build, then any MedGemma, then the first model. */
export function pickModel(names: string[]): string {
  const low = names.map((n) => n.toLowerCase());
  const i2 = low.findIndex((n) => n.includes('medgemma') && /(medgemma-?2|e4b|26b|a4b)/.test(n));
  if (i2 >= 0) return names[i2];
  const i1 = low.findIndex((n) => n.includes('medgemma'));
  return names[i1 >= 0 ? i1 : 0] ?? '';
}

/** Streams the reply, calling onText with the text so far. Returns the full reply. */
export async function chat(base: string, model: string, ask: { system: string; user: string }, onText: (t: string) => void, signal?: AbortSignal): Promise<string> {
  const r = await fetch(base + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, stream: true, options: { temperature: 0.2 }, messages: [{ role: 'system', content: ask.system }, { role: 'user', content: ask.user }] }),
    signal,
  });
  if (!r.ok || !r.body) throw new Error('Ollama answered ' + r.status);
  const reader = r.body.getReader(), dec = new TextDecoder();
  let buf = '', out = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
      if (!line) continue;
      try { const j = JSON.parse(line); if (j.message?.content) { out += j.message.content; onText(out); } if (j.error) throw new Error(j.error); } catch (e) { if (e instanceof Error && !(e instanceof SyntaxError)) throw e; }
    }
  }
  return out;
}

/** Wires a LocalModel.astro box to a prompt builder from the tool. */
export function wireLocalModel(box: HTMLElement, build: () => Ask) {
  const q = <T extends HTMLElement>(s: string) => box.querySelector(s) as T;
  const baseIn = q<HTMLInputElement>('.lm-base'), sel = q<HTMLSelectElement>('.lm-model'), status = q<HTMLElement>('.lm-status');
  const run = q<HTMLButtonElement>('.lm-run'), stop = q<HTMLButtonElement>('.lm-stop'), out = q<HTMLElement>('.lm-out'), conn = q<HTMLButtonElement>('.lm-connect');
  let ctl: AbortController | null = null;
  const say = (t: string, cls = '') => { status.textContent = t; status.className = 'lm-status ' + cls; };

  conn.addEventListener('click', async () => {
    const base = safeBase(baseIn.value);
    if (!base) return say('Use an address on this computer, such as http://localhost:11434.', 'bad');
    say('Looking for Ollama on this computer…');
    try {
      const names = await listModels(base, AbortSignal.timeout(5000));
      sel.innerHTML = '';
      for (const n of names) sel.add(new Option(n, n));
      if (!names.length) { run.disabled = true; return say('Ollama is running but has no models. Pull MedGemma first (see the steps above).', 'warn'); }
      sel.value = pickModel(names); sel.disabled = false; run.disabled = false;
      say(`Connected. ${names.length} model${names.length === 1 ? '' : 's'} found.`, 'good');
    } catch {
      run.disabled = true;
      say('Could not reach Ollama. Is it running, and was it started with OLLAMA_ORIGINS set to allow fibub.com? Your browser may also ask to allow access to your local network.', 'bad');
    }
  });

  run.addEventListener('click', async () => {
    const base = safeBase(baseIn.value); const ask = build();
    if (!base) return say('Use an address on this computer.', 'bad');
    if ('error' in ask) return say(ask.error, 'warn');
    ctl = new AbortController(); run.disabled = true; stop.hidden = false; out.hidden = false; out.textContent = '';
    say('Thinking on your computer… nothing is sent anywhere else.');
    try { await chat(base, sel.value, ask, (t) => (out.textContent = t), ctl.signal); say('Done. Check every line yourself: this is a draft from an AI model.', 'good'); }
    catch (e) { say(ctl.signal.aborted ? 'Stopped.' : 'The model stopped with an error: ' + (e as Error).message, ctl.signal.aborted ? '' : 'bad'); }
    finally { run.disabled = false; stop.hidden = true; ctl = null; }
  });
  stop.addEventListener('click', () => ctl?.abort());
}
