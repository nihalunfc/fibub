// Last step of the build: how many files this deploy has. Cloudflare's free plan takes at most 20,000.
import { readdirSync } from 'node:fs';
const LIMIT = 20_000;
const n = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length;
console.log(`file-count: ${n} files, ${(n / LIMIT * 100).toFixed(1)}% of Cloudflare's ${LIMIT}`);
if (n >= LIMIT * 0.9) console.warn(`file-count: WARNING, ${LIMIT - n} files left. Pack more small files (see CLAUDE.md, "File count").`);
