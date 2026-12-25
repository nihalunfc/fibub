// Home screen widget pages (/widgets/<id>/): offline support, the "Add to home screen" button and the
// light/dark switch. Each widget has its own manifest, so the browser installs it as its own app icon.
// The view counter is the same as every other page (src/scripts/counts.ts): it sends only the address.
import './counts';

const html = document.documentElement;
const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
if (standalone) html.classList.add('is-app');
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}

type BIP = Event & { prompt(): Promise<void>; userChoice: Promise<unknown> };
let deferred: BIP | null = null;
const btn = document.querySelector<HTMLButtonElement>('.wp-install')!;
const ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const sync = () => { btn.hidden = standalone || !(deferred || ios); };
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as BIP; sync(); });
addEventListener('appinstalled', () => { deferred = null; btn.hidden = true; });
btn.addEventListener('click', async () => {
  if (deferred) { const d = deferred; deferred = null; await d.prompt(); await d.userChoice.catch(() => null); sync(); return; }
  const dlg = document.querySelector<HTMLDialogElement>('.wp-dlg')!;
  dlg.showModal();
});
document.querySelector('.wp-ok')?.addEventListener('click', () => document.querySelector<HTMLDialogElement>('.wp-dlg')!.close());
sync();

document.querySelector('.wp-theme')?.addEventListener('click', () => {
  const dark = html.getAttribute('data-theme') !== 'dark';
  if (dark) html.setAttribute('data-theme', 'dark'); else html.removeAttribute('data-theme');
  try { dark ? localStorage.setItem('fibub-theme', 'dark') : localStorage.removeItem('fibub-theme'); } catch { /* blocked */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#000000' : '#ffffff');
});
