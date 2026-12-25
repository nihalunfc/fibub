// #T1356 Lab notebook: plain TypeScript, no DOM. Projects with dated entries, a SHA-256 hash chain over signed entries
// (so a later change shows), amendments, a backup file, Markdown files and a printable PDF.
// The chain makes changes VISIBLE; it does not make them impossible. The clock is this device's clock.
import { zipSync, strToU8 } from 'fflate';

export const GENESIS = '0'.repeat(64);
export type Img = { name: string; caption: string; data: string };   // data: a data: URL (resized in the page)
export type Entry = {
  id: string; projectId: string; no: number; title: string; aim: string; method: string; observations: string; tags: string[]; images: Img[];
  created: string; amends: string | null;
  signed: boolean; signer: string; signedAt: string; chain: number; prev: string; hash: string;
};
export type Project = { id: string; name: string; created: string; nextNo: number };
export type Notebook = { projects: Project[]; entries: Entry[] };

let ctr = 0;
export function newId(): string {
  const c = (globalThis as any).crypto;
  return c?.randomUUID ? c.randomUUID() : `n${Date.now().toString(36)}${(ctr++).toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
export async function sha256hex(s: string): Promise<string> {
  const buf = await (globalThis as any).crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function newProject(name: string, now = new Date()): Project { return { id: newId(), name: name.trim() || 'My project', created: now.toISOString(), nextNo: 1 }; }
export function newEntry(p: Project, now = new Date()): Entry {
  return { id: newId(), projectId: p.id, no: p.nextNo++, title: '', aim: '', method: '', observations: '', tags: [], images: [], created: now.toISOString(), amends: null, signed: false, signer: '', signedAt: '', chain: 0, prev: '', hash: '' };
}
/** A new draft that corrects or adds to a signed entry. The signed entry itself is never changed. */
export function newAmendment(p: Project, target: Entry, now = new Date()): Entry {
  const e = newEntry(p, now);
  e.amends = target.id; e.title = `Amendment to #${target.no}: ${target.title}`.slice(0, 200);
  e.observations = 'What is being corrected or added, and why:\n\n';
  return e;
}

/** The text that is hashed: every content field of the entry, the images by their own hash, the signer and time, and the previous hash. */
export async function entryDigest(e: Entry, prev: string): Promise<string> {
  const imgs = await Promise.all(e.images.map(async (i) => [i.name, i.caption, await sha256hex(i.data)]));
  const canon = JSON.stringify(['fibub-lab-notebook-1', e.projectId, e.id, e.no, e.chain, e.created, e.title, e.aim, e.method, e.observations, e.tags, imgs, e.signer, e.signedAt, e.amends, prev]);
  return sha256hex(canon);
}
export const chainOf = (entries: Entry[], projectId: string) => entries.filter((e) => e.projectId === projectId && e.signed).sort((a, b) => a.chain - b.chain);
/** Sign a draft: it joins the end of its project's chain and can no longer be edited. */
export async function signEntry(entries: Entry[], e: Entry, signer: string, now = new Date()): Promise<void> {
  if (e.signed) throw new Error('This entry is already signed.');
  const name = signer.trim();
  if (!name) throw new Error('Type your name first: it is written into the signed entry.');
  if (!e.title.trim()) throw new Error('Give the entry a title before signing.');
  const chain = chainOf(entries, e.projectId), last = chain[chain.length - 1];
  e.signer = name; e.signedAt = now.toISOString(); e.chain = (last?.chain ?? 0) + 1; e.prev = last?.hash ?? GENESIS;
  e.hash = await entryDigest(e, e.prev); e.signed = true;
}
export type Verdict = { id: string; ok: boolean; why: string };
/** Recompute every hash in a project's chain. A change to a signed entry, a missing entry or a re-ordering shows as a failure. */
export async function verifyChain(entries: Entry[], projectId: string): Promise<{ ok: boolean; results: Verdict[]; head: string }> {
  const chain = chainOf(entries, projectId), results: Verdict[] = [];
  let prev = GENESIS, ok = true, expect = 1;
  for (const e of chain) {
    let why = '';
    if (e.chain !== expect) why = `The chain number jumps from ${expect - 1} to ${e.chain}: an entry is missing or was moved.`;
    else if (e.prev !== prev) why = 'It does not follow the entry before it.';
    else if ((await entryDigest(e, e.prev)) !== e.hash) why = 'The content no longer matches its fingerprint: it was changed after signing.';
    results.push({ id: e.id, ok: !why, why });
    if (why) ok = false;
    prev = e.hash; expect = e.chain + 1;
  }
  return { ok, results, head: chain.length ? chain[chain.length - 1].hash : GENESIS };
}

// ---------- backup ----------
export const toBackup = (nb: Notebook) => JSON.stringify({ fibub: 'lab-notebook', version: 1, saved: new Date().toISOString(), projects: nb.projects, entries: nb.entries });
/** Read a backup file. Returns only well-formed projects and entries; nothing is executed or trusted beyond its fields. */
export function fromBackup(text: string): Notebook {
  let j: any;
  try { j = JSON.parse(text); } catch { throw new Error('This is not a lab notebook backup (it could not be read as JSON).'); }
  if (!j || j.fibub !== 'lab-notebook' || !Array.isArray(j.projects) || !Array.isArray(j.entries)) throw new Error('This file is not a fibub lab notebook backup.');
  const s = (x: unknown) => (typeof x === 'string' ? x : '');
  const projects: Project[] = j.projects.filter((p: any) => p && s(p.id)).map((p: any) => ({ id: s(p.id), name: s(p.name) || 'Project', created: s(p.created), nextNo: Math.max(1, Number(p.nextNo) || 1) }));
  const ids = new Set(projects.map((p) => p.id));
  const entries: Entry[] = j.entries.filter((e: any) => e && s(e.id) && ids.has(s(e.projectId))).map((e: any) => ({
    id: s(e.id), projectId: s(e.projectId), no: Number(e.no) || 0, title: s(e.title), aim: s(e.aim), method: s(e.method), observations: s(e.observations),
    tags: Array.isArray(e.tags) ? e.tags.map(s).filter(Boolean) : [], images: Array.isArray(e.images) ? e.images.filter((i: any) => i && /^data:image\/(png|jpeg|webp|gif);base64,/.test(s(i.data))).map((i: any) => ({ name: s(i.name), caption: s(i.caption), data: s(i.data) })) : [],
    created: s(e.created), amends: e.amends ? s(e.amends) : null, signed: !!e.signed, signer: s(e.signer), signedAt: s(e.signedAt), chain: Number(e.chain) || 0, prev: s(e.prev), hash: s(e.hash),
  }));
  return { projects, entries };
}
/** Add a backup into the notebook: projects and entries that are already there are left as they are. */
export function mergeBackup(into: Notebook, from: Notebook): { projects: number; entries: number } {
  let np = 0, ne = 0;
  for (const p of from.projects) if (!into.projects.some((x) => x.id === p.id)) { into.projects.push(p); np++; }
  for (const e of from.entries) if (!into.entries.some((x) => x.id === e.id)) { into.entries.push(e); ne++; }
  return { projects: np, entries: ne };
}

// ---------- search ----------
export function searchEntries(entries: Entry[], q: string): Entry[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return entries;
  return entries.filter((e) => {
    const h = [e.title, e.aim, e.method, e.observations, e.tags.join(' '), e.signer, e.created.slice(0, 10), e.images.map((i) => i.caption).join(' ')].join('\n').toLowerCase();
    return words.every((w) => (w.startsWith('tag:') ? e.tags.some((t) => t.toLowerCase().includes(w.slice(4))) : h.includes(w)));
  });
}

// ---------- files ----------
const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'entry';
const ext = (d: string) => (/^data:image\/png/.test(d) ? 'png' : /^data:image\/webp/.test(d) ? 'webp' : /^data:image\/gif/.test(d) ? 'gif' : 'jpg');
export function dataUrlBytes(d: string): Uint8Array {
  const b = atob(d.slice(d.indexOf(',') + 1)), out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}
const pad = (n: number) => String(n).padStart(3, '0');
export function entryMarkdown(e: Entry, p: Project, all: Entry[]): { name: string; md: string; images: { path: string; data: string }[] } {
  const base = `${pad(e.no)}-${slug(e.title)}`, imgs = e.images.map((i, k) => ({ path: `images/${pad(e.no)}-${k + 1}.${ext(i.data)}`, data: i.data }));
  const amended = e.amends ? all.find((x) => x.id === e.amends) : null;
  const fm = [`---`, `project: ${JSON.stringify(p.name)}`, `entry: ${e.no}`, `title: ${JSON.stringify(e.title)}`, `created: ${e.created}`, e.tags.length ? `tags: ${JSON.stringify(e.tags)}` : '', amended ? `amends_entry: ${amended.no}` : '',
    e.signed ? `signed_by: ${JSON.stringify(e.signer)}\nsigned_at: ${e.signedAt}\nchain_number: ${e.chain}\nprevious_hash: ${e.prev}\nhash: ${e.hash}` : 'status: draft (not signed)', `---`].filter(Boolean).join('\n');
  const sec = (h: string, t: string) => (t.trim() ? `\n## ${h}\n\n${t.trim()}\n` : '');
  const figs = imgs.length ? `\n## Figures\n\n${imgs.map((im, k) => `![${(e.images[k].caption || e.images[k].name).replace(/[\[\]]/g, '')}](${im.path})\n\n*Figure ${k + 1}. ${e.images[k].caption || e.images[k].name}*`).join('\n\n')}\n` : '';
  return { name: `${base}.md`, md: `${fm}\n\n# ${e.title || '(untitled)'}\n${sec('Aim', e.aim)}${sec('Method', e.method)}${sec('Observations', e.observations)}${figs}`, images: imgs };
}
/** A ZIP of the project: one Markdown file per entry (oldest first), its images, and a README with the chain. */
export function projectZip(p: Project, entries: Entry[]): Uint8Array {
  const list = entries.filter((e) => e.projectId === p.id).sort((a, b) => a.no - b.no), files: Record<string, Uint8Array> = {};
  const rows: string[] = [];
  for (const e of list) {
    const m = entryMarkdown(e, p, entries);
    files[`entries/${m.name}`] = strToU8(m.md);
    for (const im of m.images) files[`entries/${im.path}`] = dataUrlBytes(im.data);
    rows.push(`| ${e.no} | ${e.created.slice(0, 10)} | ${e.title.replace(/\|/g, '/')} | ${e.signed ? `signed by ${e.signer.replace(/\|/g, '/')}` : 'draft'} | ${e.signed ? e.hash.slice(0, 16) + '…' : ''} |`);
  }
  const chain = chainOf(entries, p.id), head = chain.length ? chain[chain.length - 1].hash : GENESIS;
  files['README.md'] = strToU8(`# ${p.name}\n\nLab notebook export from fibub.com. Entries are in \`entries/\`, oldest first.\n\n| No | Date | Title | Status | Hash |\n|---|---|---|---|---|\n${rows.join('\n')}\n\nChain head (the last hash): \`${head}\`\n\nThe hash of each signed entry covers its text, images, signer, time and the hash before it, so a signed entry that is changed no longer matches its fingerprint, and re-signing it would not match the entries after it. The times come from the device the entry was written on.\n`);
  return zipSync(files, { level: 6 });
}

// ---------- PDF ----------
type Blk = { k: 'h' | 'p' | 'li' | 'code' | 'table'; t?: string; n?: string; rows?: string[][] };
const plainInline = (s: string) => s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '[$1]').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)').replace(/(\*\*|__|~~)/g, '').replace(/(^|[^\w*])[*_]([^*_\n]+)[*_]/g, '$1$2').replace(/`([^`]*)`/g, '$1').replace(/\\([\\`*_{}\[\]()#+\-.!|~<>])/g, '$1');
/** A light reading of Markdown for the PDF: headings, paragraphs, lists, tables and code. Bold and italics are dropped in print. */
export function mdBlocks(md: string): Blk[] {
  const L = md.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n'), out: Blk[] = [];
  const cells = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => plainInline(c.trim()));
  const sep = (l: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l) && l.includes('-');
  for (let i = 0; i < L.length; i++) {
    const l = L[i];
    if (!l.trim()) continue;
    const f = /^\s*(```|~~~)/.exec(l);
    if (f) { const body: string[] = []; i++; while (i < L.length && !L[i].trim().startsWith(f[1])) body.push(L[i++]); out.push({ k: 'code', t: body.join('\n') }); continue; }
    const h = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(l);
    if (h) { out.push({ k: 'h', t: plainInline(h[2]) }); continue; }
    if (l.includes('|') && i + 1 < L.length && sep(L[i + 1])) { const rows = [cells(l)]; i += 2; while (i < L.length && L[i].trim() && L[i].includes('|')) rows.push(cells(L[i++])); i--; out.push({ k: 'table', rows }); continue; }
    const li = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/.exec(l);
    if (li) { out.push({ k: 'li', n: /\d/.test(li[2][0]) ? li[2] : '•', t: plainInline(li[3]) }); continue; }
    const para = [l.trim()];
    while (i + 1 < L.length && L[i + 1].trim() && !/^ {0,3}(#{1,6}\s|```|~~~)/.test(L[i + 1]) && !/^(\s*)([-*+]|\d{1,9}[.)])\s+/.test(L[i + 1]) && !(L[i + 1].includes('|') && i + 2 < L.length && sep(L[i + 2]))) para.push(L[++i].trim());
    out.push({ k: 'p', t: plainInline(para.join(' ')) });
  }
  return out;
}

export async function notebookPdf(p: Project, all: Entry[], verdicts: Map<string, Verdict>, headHash: string): Promise<{ bytes: Uint8Array; lost: string[] }> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const { pdfSafe } = await import('../resume/pdf.ts');
  const doc = await PDFDocument.create();
  doc.setTitle(`${p.name}: lab notebook`); doc.setCreator('fibub.com');
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold), mono = await doc.embedFont(StandardFonts.Courier);
  const W = 595.28, H = 841.89, M = 48, IW = W - 2 * M;
  const ink = rgb(0.05, 0.05, 0.08), muted = rgb(0.38, 0.4, 0.45), line = rgb(0.8, 0.82, 0.86), bad = rgb(0.7, 0.1, 0.1);
  const lost = new Set<string>();
  const safe = (s: string) => { const r = pdfSafe(s); r.lost.forEach((c) => lost.add(c)); return r.text; };
  let page = doc.addPage([W, H]), y = H - M, pageNo = 1;
  const foot = () => page.drawText(safe(`${p.name}  -  page ${pageNo}  -  fibub.com`), { x: M, y: 24, size: 7.5, font: reg, color: muted });
  const need = (h: number) => { if (y - h < M + 10) { foot(); page = doc.addPage([W, H]); pageNo++; y = H - M; } };
  const wrapT = (t: string, f: typeof reg, size: number, w: number): string[] => {
    const out: string[] = [];
    for (const para of safe(t).split('\n')) {
      let cur = '';
      for (const word of para.split(' ')) {
        const tt = cur ? `${cur} ${word}` : word;
        if (f.widthOfTextAtSize(tt, size) <= w || !cur) cur = tt; else { out.push(cur); cur = word; }
        while (f.widthOfTextAtSize(cur, size) > w && cur.length > 1) { let k = cur.length - 1; while (k > 1 && f.widthOfTextAtSize(cur.slice(0, k), size) > w) k--; out.push(cur.slice(0, k)); cur = cur.slice(k); }
      }
      out.push(cur);
    }
    return out;
  };
  const text = (t: string, size = 10, f = reg, color = ink, x = M, w = IW, lh = 1.38) => { for (const l of wrapT(t, f, size, w)) { need(size * lh); page.drawText(l, { x, y: y - size, size, font: f, color }); y -= size * lh; } };
  text(p.name, 20, bold); text('Lab notebook', 11, reg, muted); y -= 4;
  const entries = all.filter((e) => e.projectId === p.id).sort((a, b) => a.no - b.no);
  text(`${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}, ${entries.filter((e) => e.signed).length} signed. Chain head (last hash): ${headHash}`, 8.5, reg, muted);
  text('Each signed entry has a SHA-256 fingerprint of its text, images, signer, time and the entry before it. Times come from the writer\'s device clock.', 8.5, reg, muted);
  for (const e of entries) {
    y -= 12; need(70);
    page.drawLine({ start: { x: M, y: y + 4 }, end: { x: W - M, y: y + 4 }, thickness: 0.7, color: line }); y -= 4;
    text(`#${e.no}  ${e.title || '(untitled)'}`, 14, bold);
    const am = e.amends ? entries.find((x) => x.id === e.amends) : null;
    text(`${e.created.slice(0, 16).replace('T', ' ')} UTC${am ? `  -  amends #${am.no}` : ''}${e.tags.length ? `  -  tags: ${e.tags.join(', ')}` : ''}`, 8.5, reg, muted);
    if (e.signed) {
      const v = verdicts.get(e.id);
      text(`Signed by ${e.signer} at ${e.signedAt.slice(0, 16).replace('T', ' ')} UTC  -  chain no. ${e.chain}`, 8.5, reg, muted);
      text(`Hash ${e.hash}`, 7, mono, muted); text(`Previous ${e.prev}`, 7, mono, muted);
      if (v && !v.ok) text(`CHECK FAILED: ${v.why}`, 9, bold, bad);
    } else text('Draft: not signed', 8.5, bold, muted);
    y -= 3;
    const section = (h: string, md: string) => {
      if (!md.trim()) return;
      y -= 3; text(h, 10.5, bold);
      for (const b of mdBlocks(md)) {
        if (b.k === 'h') { y -= 2; text(b.t!, 10, bold); }
        else if (b.k === 'p') { text(b.t!, 9.5); y -= 2; }
        else if (b.k === 'li') { const first = wrapT(b.t!, reg, 9.5, IW - 16); first.forEach((l, i) => { need(13); if (i === 0) page.drawText(safe(b.n!), { x: M + 2, y: y - 9.5, size: 9.5, font: reg, color: ink }); page.drawText(l, { x: M + 16, y: y - 9.5, size: 9.5, font: reg, color: ink }); y -= 13; }); }
        else if (b.k === 'code') { for (const l of wrapT(b.t!, mono, 8.5, IW - 8)) { need(11); page.drawText(l, { x: M + 4, y: y - 8.5, size: 8.5, font: mono, color: ink }); y -= 11; } y -= 2; }
        else if (b.k === 'table') {
          const rows = b.rows!, n = Math.max(...rows.map((r) => r.length)), cw = IW / n;
          rows.forEach((r, ri) => {
            const f = ri === 0 ? bold : reg, ls = Array.from({ length: n }, (_, j) => wrapT(r[j] ?? '', f, 8.5, cw - 8));
            const h = Math.max(...ls.map((x) => x.length)) * 11 + 6; need(h);
            ls.forEach((cl, j) => cl.forEach((l, k) => page.drawText(l, { x: M + j * cw + 3, y: y - 11 - k * 11 + 2, size: 8.5, font: f, color: ink })));
            y -= h; page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.4, color: line });
          });
          y -= 4;
        }
      }
    };
    section('Aim', e.aim); section('Method', e.method); section('Observations', e.observations);
    for (const [k, im] of e.images.entries()) {
      try {
        const bytes = dataUrlBytes(im.data), img = ext(im.data) === 'png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        const w = Math.min(IW * 0.8, img.width), h = (w * img.height) / img.width, hh = Math.min(h, 360), ww = (hh * img.width) / img.height;
        need(hh + 22); page.drawImage(img, { x: M, y: y - hh, width: ww, height: hh }); y -= hh + 4;
        text(`Figure ${k + 1}. ${im.caption || im.name}`, 8.5, reg, muted);
      } catch { text(`[Figure ${k + 1}: ${im.caption || im.name} could not be placed in the PDF]`, 8.5, reg, muted); }
    }
  }
  foot();
  return { bytes: await doc.save(), lost: [...lost] };
}
