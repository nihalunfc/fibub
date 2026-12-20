// Where a widget keeps its settings (cities, place, list). fibub's rule: nothing is kept between
// visits until the person says so. Until they press "Keep on this device", settings live in this tab
// only (sessionStorage). After that they live in this browser (localStorage) so the home screen icon
// opens with them, and "Forget" wipes them. Nothing is ever sent anywhere.
const ss = () => { try { return sessionStorage; } catch { return null; } };
const ls = () => { try { return localStorage; } catch { return null; } };

export function widgetStore<T>(key: string, fallback: T) {
  const k = `fibub-widget-${key}-v1`;
  const kept = () => !!ls()?.getItem(k);
  return {
    kept,
    load(): T {
      for (const s of [ss(), ls()]) {
        try { const v = s?.getItem(k); if (v) return { ...fallback as any, ...JSON.parse(v) }; } catch { /* bad JSON */ }
      }
      return structuredClone(fallback);
    },
    save(v: T) {
      const j = JSON.stringify(v);
      try { ss()?.setItem(k, j); } catch { /* blocked */ }
      if (kept()) try { ls()?.setItem(k, j); } catch { /* full or blocked */ }
    },
    keep(v: T) { try { ls()?.setItem(k, JSON.stringify(v)); } catch { /* blocked */ } },
    forget() { try { ls()?.removeItem(k); ss()?.removeItem(k); } catch { /* blocked */ } },
  };
}
