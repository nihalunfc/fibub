// The "Check it yourself" panel on tool pages (components/PrivacyCheck.astro). It reads the
// browser's own list of every address this page has fetched (Resource Timing) and groups it, and it
// shows whether the device is online, so a visitor can turn off Wi-Fi and watch the tool keep
// working. It sends nothing and keeps nothing.

type Group = { label: string; n: number; other?: boolean };

function describe(url: URL): { key: string; label: string; other?: boolean } | null {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null; // files you open are read as blob:/data:, never fetched
  if (url.origin === location.origin) {
    if (url.pathname.startsWith('/api/')) return { key: 'api', label: `anonymous count notes to ${location.hostname} (they name only the page or tool, never what you chose or typed)` };
    return { key: 'self', label: `parts of fibub itself from ${location.hostname} (page code, pictures, word lists, data tables)` };
  }
  const h = url.hostname;
  if (h === 'cloudflareinsights.com' || h === 'static.cloudflareinsights.com') return { key: 'cfi', label: 'Cloudflare Web Analytics (an anonymous page count, no cookies)' };
  if (h === 'speed.cloudflare.com') return { key: 'speed', label: "Cloudflare's speed test server (test data only)" };
  if (h === 'localhost' || h === '127.0.0.1') return { key: 'local', label: 'an app on your own computer (such as Ollama), which never leaves your device' };
  return { key: 'x:' + h, label: h, other: true };
}

function setup(box: HTMLDetailsElement) {
  const list = box.querySelector<HTMLUListElement>('.proof-list')!;
  const net = box.querySelector<HTMLElement>('.proof-net')!;
  const state = box.querySelector<HTMLElement>('.proof-state')!;
  const offlineTool = box.dataset.works !== 'online';

  const render = () => {
    const groups = new Map<string, Group>();
    for (const e of performance.getEntriesByType('resource')) {
      let url: URL;
      try { url = new URL(e.name); } catch { continue; }
      const d = describe(url);
      if (!d) continue;
      const g = groups.get(d.key) ?? { label: d.label, n: 0, other: d.other };
      g.n++;
      groups.set(d.key, g);
    }
    const items: HTMLLIElement[] = [];
    for (const g of groups.values()) {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = g.n.toLocaleString('en');
      li.append(b, ' ', g.other ? `request${g.n === 1 ? '' : 's'} to ${g.label}` : g.label);
      if (g.other) li.className = 'other';
      items.push(li);
    }
    const none = document.createElement('li');
    none.innerHTML = '<b>0</b> requests carrying your files or what you type';
    items.push(none);
    list.replaceChildren(...items);
  };

  const showNet = () => {
    const on = navigator.onLine;
    net.classList.toggle('on', on);
    net.classList.toggle('off', !on);
    state.textContent = on
      ? (offlineTool ? 'You are online. Turn off Wi-Fi to try the test.' : 'You are online.')
      : (offlineTool ? 'You are offline. Try the tool now: it still works.' : 'You are offline. This tool needs the internet for its public data, so parts of it may stop.');
  };

  let observer: PerformanceObserver | undefined;
  box.addEventListener('toggle', () => {
    if (box.open) {
      render(); showNet();
      if (!observer && 'PerformanceObserver' in window) {
        observer = new PerformanceObserver(() => { if (box.open) render(); });
        try { observer.observe({ type: 'resource', buffered: false }); } catch { observer = undefined; }
      }
    }
  });
  addEventListener('online', showNet);
  addEventListener('offline', () => { showNet(); if (!box.open) box.open = true; });
}

// The browser keeps 250 entries by default; a long session with a big tool can pass that, so ask for more.
try { performance.setResourceTimingBufferSize?.(2000); } catch { /* older browsers */ }
document.querySelectorAll<HTMLDetailsElement>('details.proof').forEach(setup);
