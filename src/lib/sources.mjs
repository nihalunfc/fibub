// Where a visit came from, as one word from a fixed list (nihal, 2026-12-19): the page reads the
// site name of the link that opened it (document.referrer, which browsers already cut to the site
// name for other sites) and sends only the word below, never the address. The counter adds it to
// that day's total for the whole site; it is not tied to the page, the visitor or the time of day.
// Shared by src/scripts/counts.ts (picks the word) and worker/index.ts (accepts only these words).

/** [word, site names that mean it]. A site name matches itself and anything ending in ".<name>". */
const RULES = [
  ['google', ['google.com', 'google.co.in', 'google.ca', 'google.co.uk', 'google.ae', 'google.com.sa', 'google.com.au', 'googlequicksearchbox']],
  ['bing', ['bing.com', 'msn.com']],
  ['duckduckgo', ['duckduckgo.com']],
  ['yahoo', ['yahoo.com', 'search.yahoo.com']],
  ['yandex', ['yandex.ru', 'yandex.com', 'ya.ru']],
  ['ecosia', ['ecosia.org']],
  ['brave', ['search.brave.com']],
  ['chatgpt', ['chatgpt.com', 'chat.openai.com', 'openai.com']],
  ['perplexity', ['perplexity.ai']],
  ['claude', ['claude.ai']],
  ['gemini', ['gemini.google.com', 'bard.google.com']],
  ['copilot', ['copilot.microsoft.com']],
  ['reddit', ['reddit.com']],
  ['facebook', ['facebook.com', 'fb.com', 'messenger.com', 'instagram.com', 'threads.net']],
  ['x', ['x.com', 't.co', 'twitter.com']],
  ['linkedin', ['linkedin.com', 'lnkd.in']],
  ['youtube', ['youtube.com', 'youtu.be']],
  ['discord', ['discord.com', 'discord.gg', 'discordapp.com']],
  ['whatsapp', ['whatsapp.com', 'wa.me']],
  ['github', ['github.com', 'github.io']],
  ['wikipedia', ['wikipedia.org']],
  ['portfolio', ['nihalsulaiman.com']],
];
/** Every word the counter accepts. "direct" = no referrer (typed, bookmark, app, or a browser that hides it);
 *  "fibub" = moving from one fibub page to another; "other" = any other site. */
export const SOURCES = [...RULES.map(([w]) => w), 'direct', 'fibub', 'other'];

const ends = (host, name) => host === name || host.endsWith('.' + name);

/** The word for a referrer address (may be empty), seen from a page on `ownHost`. */
export function sourceOf(referrer, ownHost) {
  if (!referrer) return 'direct';
  let host = '';
  try { host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, ''); } catch { return 'other'; }
  if (!host) return 'direct';
  const own = String(ownHost || '').toLowerCase().replace(/^www\./, '');
  if (own && ends(host, own)) return 'fibub';
  // Most specific first: gemini.google.com is Gemini, not Google search.
  for (const [w, names] of [...RULES].sort((a, b) => (a[0] === 'gemini' ? -1 : b[0] === 'gemini' ? 1 : 0))) {
    if (names.some((n) => ends(host, n))) return w;
  }
  // Any other Google country site (google.de, google.com.br, ...).
  if (/^(?:[a-z]+\.)*google\.(?:[a-z]{2,3})(?:\.[a-z]{2})?$/.test(host)) return 'google';
  return 'other';
}
