// User-agent string reader written for fibub. Reads text only; nothing is sent anywhere.
export type UA = {
  browser: string; version: string; engine: string; engineVersion: string; os: string; osVersion: string;
  device: 'Desktop' | 'Phone' | 'Tablet' | 'TV' | 'Game console' | 'Bot or crawler' | 'Unknown';
  model: string; reduced: boolean; notes: string[]; empty: boolean;
};

const WIN: Record<string, string> = { '10.0': '10 or 11', '6.3': '8.1', '6.2': '8', '6.1': '7', '6.0': 'Vista', '5.2': 'XP 64-bit', '5.1': 'XP', '5.0': '2000' };

export function parseUA(raw: string): UA {
  const ua = raw.replace(/\s+/g, ' ').trim();
  const r: UA = { browser: 'Unknown', version: '', engine: 'Unknown', engineVersion: '', os: 'Unknown', osVersion: '', device: 'Unknown', model: '', reduced: false, notes: [], empty: !ua };
  if (!ua) return r;
  const m = (re: RegExp) => re.exec(ua);
  // ---- bots first
  const bot = m(/(Googlebot|bingbot|AdsBot-Google|Googlebot-Image|DuckDuckBot|Baiduspider|YandexBot|Slurp|facebookexternalhit|Twitterbot|LinkedInBot|Applebot|AhrefsBot|SemrushBot|GPTBot|ClaudeBot|ChatGPT-User|PerplexityBot|CCBot|Bytespider|MJ12bot|DotBot|PetalBot|UptimeRobot|Slackbot|WhatsApp|TelegramBot|Discordbot|HeadlessChrome|PhantomJS)\/?([\d.]*)/i);
  const tool = m(/^(curl|Wget|python-requests|Python-urllib|Go-http-client|okhttp|axios|node-fetch|PostmanRuntime|insomnia|libwww-perl|Java|Apache-HttpClient)\/?([\d.]*)/i);
  // ---- OS
  let mm: RegExpExecArray | null;
  if ((mm = m(/Windows Phone (?:OS )?([\d.]+)/))) { r.os = 'Windows Phone'; r.osVersion = mm[1]; r.device = 'Phone'; }
  else if ((mm = m(/Windows NT ([\d.]+)/))) { r.os = 'Windows'; r.osVersion = WIN[mm[1]] || mm[1]; r.device = 'Desktop'; if (mm[1] === '10.0') r.notes.push('Windows 10 and Windows 11 both say "Windows NT 10.0", so the string cannot tell them apart.'); }
  else if ((mm = m(/(iPhone|iPad|iPod).*? OS ([\d_]+)/)) ) { r.os = mm[1] === 'iPad' ? 'iPadOS' : 'iOS'; r.osVersion = mm[2].replace(/_/g, '.'); r.device = mm[1] === 'iPad' ? 'Tablet' : 'Phone'; r.model = mm[1]; }
  else if ((mm = m(/Android ?([\d.]*)/))) {
    r.os = 'Android'; r.osVersion = mm[1]; r.device = /Mobile/.test(ua) ? 'Phone' : 'Tablet';
    const md = /Android [\d.]*; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/.exec(ua); if (md) r.model = md[1].replace(/^[a-z]{2}-[A-Z]{2}; /, '').trim();
    if (/^(Mobile|Tablet|rv:)/.test(r.model)) r.model = ''; // Firefox for Android sends "Android 14; Mobile; rv:...": no model
    if (/Android 10; K\)/.test(ua)) { r.reduced = true; }
  }
  else if (/CrOS/.test(ua)) { r.os = 'ChromeOS'; r.device = 'Desktop'; mm = m(/CrOS \S+ ([\d.]+)/); if (mm) r.osVersion = mm[1]; }
  else if ((mm = m(/Mac OS X ([\d_.]+)/))) {
    r.os = 'macOS'; r.osVersion = mm[1].replace(/_/g, '.'); r.device = 'Desktop';
    if (r.osVersion === '10.15.7') r.notes.push('Safari, Chrome and Firefox all report macOS as 10.15.7 whatever the real version, so the real macOS version cannot be read from this string.');
  }
  else if (/PlayStation|Nintendo|Xbox/.test(ua)) { r.os = (/PlayStation/.exec(ua) || /Nintendo/.exec(ua) || /Xbox/.exec(ua))![0]; r.device = 'Game console'; }
  else if (/(SmartTV|Smart-TV|SMART-TV|Tizen|Web0S|WebOS|BRAVIA|HbbTV|AppleTV|CrKey|Roku)/i.test(ua)) { r.device = 'TV'; r.os = /Tizen/.test(ua) ? 'Tizen' : /Web0S|WebOS/i.test(ua) ? 'webOS' : /Roku/i.test(ua) ? 'Roku OS' : 'TV system'; }
  else if (/Linux|X11/.test(ua)) { r.os = /Ubuntu/.test(ua) ? 'Ubuntu Linux' : /Fedora/.test(ua) ? 'Fedora Linux' : /Debian/.test(ua) ? 'Debian Linux' : 'Linux'; r.device = 'Desktop'; }
  if (/Mobile/.test(ua) && r.device === 'Desktop' && !/Windows NT|Macintosh/.test(ua)) r.device = 'Phone';

  // ---- browser (order matters: most specific first)
  const tries: [RegExp, string][] = [
    [/EdgiOS\/([\d.]+)/, 'Edge'], [/EdgA\/([\d.]+)/, 'Edge'], [/Edg\/([\d.]+)/, 'Edge'], [/Edge\/([\d.]+)/, 'Edge (old)'],
    [/OPR\/([\d.]+)/, 'Opera'], [/OPiOS\/([\d.]+)/, 'Opera'], [/Opera Mini\/([\d.]+)/, 'Opera Mini'], [/Opera\/[\d.]+.*Version\/([\d.]+)/, 'Opera'],
    [/SamsungBrowser\/([\d.]+)/, 'Samsung Internet'], [/UCBrowser\/([\d.]+)/, 'UC Browser'], [/Vivaldi\/([\d.]+)/, 'Vivaldi'], [/YaBrowser\/([\d.]+)/, 'Yandex Browser'],
    [/DuckDuckGo\/([\d.]+)/, 'DuckDuckGo'], [/Silk\/([\d.]+)/, 'Silk'], [/MiuiBrowser\/([\d.]+)/, 'Mi Browser'], [/HuaweiBrowser\/([\d.]+)/, 'Huawei Browser'],
    [/FxiOS\/([\d.]+)/, 'Firefox'], [/Firefox\/([\d.]+)/, 'Firefox'], [/CriOS\/([\d.]+)/, 'Chrome'], [/HeadlessChrome\/([\d.]+)/, 'Headless Chrome'],
    [/Chromium\/([\d.]+)/, 'Chromium'], [/Chrome\/([\d.]+)/, 'Chrome'], [/MSIE ([\d.]+)/, 'Internet Explorer'], [/Trident\/.*rv:([\d.]+)/, 'Internet Explorer'],
    [/Version\/([\d.]+).*Safari\//, 'Safari'], [/Safari\/([\d.]+)/, 'Safari'],
  ];
  for (const [re, name] of tries) { const x = re.exec(ua); if (x) { r.browser = name; r.version = x[1]; break; } }
  if (r.browser === 'Safari' && !/Version\//.test(ua)) { const s = /Safari\/([\d.]+)/.exec(ua)!; r.version = s[1]; r.notes.push('This Safari string has no "Version/" part, so the number shown is the WebKit build, not the Safari release.'); }
  if (tool) { r.browser = tool[1]; r.version = tool[2]; r.device = 'Bot or crawler'; r.engine = 'None (a command-line or code client, not a browser)'; r.notes.push('Not a web browser: a program or script made this request.'); }
  if (bot && !tool) { r.browser = bot[1]; r.version = bot[2]; r.device = 'Bot or crawler'; r.notes.push('This looks like a crawler or link-preview robot. Names can be faked, so use a reverse DNS check for real verification.'); }
  if (/iPhone|iPad|iPod/.test(ua) && /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) r.notes.push('Every browser on iPhone and iPad uses Apple\'s WebKit engine, even if it is called Chrome or Firefox.');

  // ---- engine
  if (r.engine === 'Unknown') {
    if (/iPhone|iPad|iPod/.test(ua)) { r.engine = 'WebKit'; mm = m(/AppleWebKit\/([\d.]+)/); if (mm) r.engineVersion = mm[1]; }
    else if ((mm = m(/Trident\/([\d.]+)/))) { r.engine = 'Trident'; r.engineVersion = mm[1]; }
    else if (/Edge\/[\d.]+/.test(ua) && /Windows/.test(ua) && !/Edg\//.test(ua)) { r.engine = 'EdgeHTML'; r.engineVersion = (m(/Edge\/([\d.]+)/) || [])[1] || ''; }
    else if (/Presto\//.test(ua)) { r.engine = 'Presto'; r.engineVersion = (m(/Presto\/([\d.]+)/) || [])[1] || ''; }
    else if (/Gecko\/\d/.test(ua) && /Firefox\//.test(ua)) { r.engine = 'Gecko'; r.engineVersion = (m(/rv:([\d.]+)/) || [])[1] || ''; }
    else if (/Chrome\/|Chromium\/|OPR\/|Edg\//.test(ua)) { r.engine = 'Blink'; r.engineVersion = (m(/Chrome\/([\d.]+)/) || [])[1] || ''; }
    else if ((mm = m(/AppleWebKit\/([\d.]+)/))) { r.engine = 'WebKit'; r.engineVersion = mm[1]; }
    else if (/Gecko\/\d/.test(ua)) { r.engine = 'Gecko'; }
  }
  // ---- reduced strings
  if (/Chrome\/\d+\.0\.0\.0/.test(ua)) { r.reduced = true; }
  if (r.reduced) r.notes.push('This is a "reduced" user-agent string: Chrome-based browsers now freeze the minor version at .0.0.0 and (on Android) hide the model as "K". Exact details are available only through client hints (below).');
  if (/Android 10; K/.test(ua)) r.notes.push('"Android 10; K" is a placeholder, not a real phone. Chrome hides the Android version and model in the old header.');
  if (/Macintosh/.test(ua) && /Mobile\//.test(ua)) { r.os = 'iPadOS'; r.device = 'Tablet'; }
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium/.test(ua) && !/Mobile\//.test(ua)) r.notes.push('iPads can ask websites for the desktop version, in which case they send a "Macintosh" string like this one and look like a Mac.');
  if (r.device === 'Unknown' && r.browser !== 'Unknown') r.device = 'Desktop';
  if (r.browser === 'Unknown' && r.os === 'Unknown') r.notes.push('Nothing in this text matches a browser or system fibub knows. Check that you pasted the whole string (it usually starts with "Mozilla/5.0").');
  if (/^Mozilla\/5\.0/.test(ua)) r.notes.push('"Mozilla/5.0" at the start is a historical habit. Nearly every browser sends it, so it says nothing about the browser.');
  return r;
}

export const EXAMPLE_UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
export const SAMPLES: [string, string][] = [
  ['Chrome on Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'],
  ['Safari on iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'],
  ['Firefox on Linux', 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0'],
  ['Samsung phone', 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.6422.165 Mobile Safari/537.36'],
  ['Googlebot', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'],
  ['Reduced Chrome on Android', EXAMPLE_UA],
];
