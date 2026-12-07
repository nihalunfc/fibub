// Pure-logic checks for the competitor-gap tools (#T1400 on). Each tests/gaps/<id>.mjs imports its src/lib/gaps/<id>.ts
// and checks worked examples with the helpers in tests/gaps/_h.mjs. Run: node tests/gaps.mjs [id ...] (Node 22+).
import { readdirSync } from 'node:fs';
import { state } from './gaps/_h.mjs';
const only = process.argv.slice(2);
const files = readdirSync(new URL('./gaps/', import.meta.url)).filter((f) => f.endsWith('.mjs') && !f.startsWith('_') && (!only.length || only.includes(f.slice(0, -4)))).sort();
for (const f of files) { const before = state.bad; await import(`./gaps/${f}`); if (state.bad > before) console.log(`  in ${f}`); }
console.log(`gaps: ${files.length} tools, ${state.n} checks, ${state.bad} failed`);
if (state.bad) process.exit(1);
