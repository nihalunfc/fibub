// A tiny opt-in store in this browser's IndexedDB: one JSON value per database. Used by the tools that ask
// "Keep my data in this browser" (the box starts unticked; nothing is written until it is ticked).
export function kv(dbName: string) {
  const open = () => new Promise<IDBDatabase>((res, rej) => {
    const r = indexedDB.open(dbName, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const done = (tx: IDBTransaction) => new Promise<void>((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
  return {
    supported: () => typeof indexedDB !== 'undefined',
    /** True when something was saved here before (checked without creating the database). */
    async exists(): Promise<boolean> {
      try { const l = await (indexedDB as any).databases?.(); return !!l && l.some((d: any) => d.name === dbName); } catch { return false; }
    },
    async get<T>(): Promise<T | undefined> { const db = await open(); const tx = db.transaction('kv', 'readonly'); const r = tx.objectStore('kv').get('v'); await done(tx); db.close(); return r.result as T | undefined; },
    async set(v: unknown): Promise<void> { const db = await open(); const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, 'v'); await done(tx); db.close(); },
    drop: () => new Promise<void>((res) => { const r = indexedDB.deleteDatabase(dbName); r.onsuccess = r.onerror = r.onblocked = () => res(); }),
  };
}
