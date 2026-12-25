// Pure logic for the curl converter: parse a pasted curl command and write fetch, requests and raw HTTP. Never sends anything.
export type Form = { name: string; value: string; file: boolean };
export type Req = { method: string; url: string; headers: [string, string][]; data: string | null; json: boolean; user: string | null; form: Form[]; errors: string[] };

export function tokenize(src: string): string[] {
  const s = src.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ');
  const out: string[] = [];
  let cur = '', has = false, i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "'") { const e = s.indexOf("'", i + 1); const end = e < 0 ? s.length : e; cur += s.slice(i + 1, end); has = true; i = end + 1; continue; }
    if (c === '"') {
      i++; has = true;
      while (i < s.length && s[i] !== '"') {
        if (s[i] === '\\' && i + 1 < s.length && '"\\$`'.includes(s[i + 1])) { cur += s[i + 1]; i += 2; }
        else if (s[i] === '\\' && s[i + 1] === '\n') i += 2;
        else cur += s[i++];
      }
      i++; continue;
    }
    if (c === '$' && s[i + 1] === "'") {
      i += 2; has = true;
      while (i < s.length && s[i] !== "'") {
        if (s[i] === '\\' && i + 1 < s.length) {
          const n = s[i + 1]; i += 2;
          if (n === 'n') cur += '\n'; else if (n === 't') cur += '\t'; else if (n === 'r') cur += '\r';
          else if (n === 'u') { const h = s.slice(i, i + 4); cur += String.fromCharCode(parseInt(h, 16)); i += 4; }
          else if (n === 'x') { const h = s.slice(i, i + 2); cur += String.fromCharCode(parseInt(h, 16)); i += 2; }
          else cur += n;
        } else cur += s[i++];
      }
      i++; continue;
    }
    if (c === '\\' && i + 1 < s.length) { cur += s[i + 1]; has = true; i += 2; continue; }
    if (/\s/.test(c)) { if (has) { out.push(cur); cur = ''; has = false; } i++; continue; }
    cur += c; has = true; i++;
  }
  if (has) out.push(cur);
  return out;
}

const WITH_VALUE = new Set(['-X', '--request', '-H', '--header', '-d', '--data', '--data-raw', '--data-binary', '--data-ascii', '--data-urlencode', '--json', '-u', '--user', '-F', '--form', '--url', '-A', '--user-agent', '-e', '--referer', '-b', '--cookie', '-o', '--output', '-m', '--max-time', '--connect-timeout', '-x', '--proxy', '--retry', '-w', '--write-out', '-T', '--upload-file', '--cacert', '--cert', '--key', '-E', '--oauth2-bearer']);

export function parseCurl(src: string): Req | null {
  const t = tokenize(src.trim());
  if (!t.length) return null;
  const r: Req = { method: '', url: '', headers: [], data: null, json: false, user: null, form: [], errors: [] };
  let i = 0;
  if (t[0] === 'curl') i = 1;
  else if (!/^https?:\/\//i.test(t[0])) return null;
  let getFlag = false, head = false;
  const dataParts: string[] = [];
  const addH = (h: string) => { const k = h.indexOf(':'); if (k > 0) r.headers.push([h.slice(0, k).trim(), h.slice(k + 1).trim()]); };
  for (; i < t.length; i++) {
    let a = t[i], val: string | undefined;
    if (a.startsWith('--') && a.includes('=')) { val = a.slice(a.indexOf('=') + 1); a = a.slice(0, a.indexOf('=')); }
    else if (/^-[A-Za-z]./.test(a) && !a.startsWith('--') && WITH_VALUE.has(a.slice(0, 2))) { val = a.slice(2); a = a.slice(0, 2); }
    if (a.startsWith('-') && a.length > 1) {
      if (WITH_VALUE.has(a) && val === undefined) { val = t[++i]; if (val === undefined) { r.errors.push(`${a} needs a value`); break; } }
      switch (a) {
        case '-X': case '--request': r.method = val!.toUpperCase(); break;
        case '-H': case '--header': addH(val!); break;
        case '-d': case '--data': case '--data-raw': case '--data-binary': case '--data-ascii': dataParts.push(val!); break;
        case '--data-urlencode': dataParts.push(val!.includes('=') ? val!.slice(0, val!.indexOf('=') + 1) + encodeURIComponent(val!.slice(val!.indexOf('=') + 1)) : encodeURIComponent(val!)); break;
        case '--json': dataParts.push(val!); r.json = true; break;
        case '-u': case '--user': r.user = val!; break;
        case '-F': case '--form': { const k = val!.indexOf('='); const v = val!.slice(k + 1); r.form.push({ name: val!.slice(0, k), value: v.startsWith('@') ? v.slice(1) : v, file: v.startsWith('@') }); break; }
        case '--url': r.url = val!; break;
        case '-A': case '--user-agent': r.headers.push(['User-Agent', val!]); break;
        case '-e': case '--referer': r.headers.push(['Referer', val!]); break;
        case '-b': case '--cookie': r.headers.push(['Cookie', val!]); break;
        case '--oauth2-bearer': r.headers.push(['Authorization', 'Bearer ' + val!]); break;
        case '-G': case '--get': getFlag = true; break;
        case '-I': case '--head': head = true; break;
        default: break;
      }
    } else if (!r.url) r.url = a;
  }
  if (!r.url) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(r.url)) r.url = 'http://' + r.url;
  if (dataParts.length) r.data = dataParts.join('&');
  if (r.json) {
    if (!r.headers.some(([k]) => k.toLowerCase() === 'content-type')) r.headers.push(['Content-Type', 'application/json']);
    if (!r.headers.some(([k]) => k.toLowerCase() === 'accept')) r.headers.push(['Accept', 'application/json']);
  }
  if (getFlag && r.data !== null) { r.url += (r.url.includes('?') ? '&' : '?') + r.data; r.data = null; }
  if (!r.method) r.method = head ? 'HEAD' : r.data !== null || r.form.length ? 'POST' : 'GET';
  if (r.data !== null && !r.headers.some(([k]) => k.toLowerCase() === 'content-type') && !r.form.length) r.headers.push(['Content-Type', 'application/x-www-form-urlencoded']);
  return r;
}

const q = (s: string) => JSON.stringify(s);
const b64 = (s: string) => (typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s).toString('base64'));
const isJson = (s: string | null) => { if (s === null) return false; try { const v = JSON.parse(s); return typeof v === 'object' && v !== null; } catch { return false; } };

export function toFetch(r: Req): string {
  const hs = r.headers.filter(([k]) => !(r.form.length && k.toLowerCase() === 'content-type'));
  const lines: string[] = [];
  if (r.form.length) {
    lines.push('const form = new FormData();');
    for (const f of r.form) lines.push(f.file ? `form.append(${q(f.name)}, fileInput.files[0]); // curl read the file ${f.value}` : `form.append(${q(f.name)}, ${q(f.value)});`);
    lines.push('');
  }
  const opts: string[] = [];
  if (r.method !== 'GET') opts.push(`  method: ${q(r.method)},`);
  const all = hs.slice();
  if (r.user !== null) all.push(['Authorization', 'Basic ' + b64(r.user)]);
  if (all.length) opts.push('  headers: {\n' + all.map(([k, v]) => `    ${q(k)}: ${q(v)},`).join('\n') + '\n  },');
  if (r.form.length) opts.push('  body: form,');
  else if (r.data !== null) opts.push(isJson(r.data) ? `  body: JSON.stringify(${JSON.stringify(JSON.parse(r.data), null, 2).replace(/\n/g, '\n  ')}),` : `  body: ${q(r.data)},`);
  lines.push(opts.length ? `fetch(${q(r.url)}, {\n${opts.join('\n')}\n})` : `fetch(${q(r.url)})`);
  lines.push('  .then((res) => res.text())', '  .then(console.log);');
  return lines.join('\n');
}

const py = (s: string) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r') + "'";
const pyVal = (v: unknown, ind = 0): string => {
  const pad = ' '.repeat(ind + 4), end = ' '.repeat(ind);
  if (v === null) return 'None'; if (v === true) return 'True'; if (v === false) return 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return py(v);
  if (Array.isArray(v)) return v.length ? '[\n' + v.map((x) => pad + pyVal(x, ind + 4)).join(',\n') + ',\n' + end + ']' : '[]';
  const e = Object.entries(v as object);
  return e.length ? '{\n' + e.map(([k, x]) => `${pad}${py(k)}: ${pyVal(x, ind + 4)}`).join(',\n') + ',\n' + end + '}' : '{}';
};

export function toPython(r: Req): string {
  const L: string[] = ['import requests', ''];
  const hs = r.headers.filter(([k]) => !(r.form.length && k.toLowerCase() === 'content-type'));
  const args: string[] = [py(r.url)];
  if (hs.length) { L.push('headers = {\n' + hs.map(([k, v]) => `    ${py(k)}: ${py(v)},`).join('\n') + '\n}', ''); args.push('headers=headers'); }
  if (r.form.length) {
    const fl = r.form.filter((f) => f.file), tx = r.form.filter((f) => !f.file);
    if (tx.length) { L.push('data = {\n' + tx.map((f) => `    ${py(f.name)}: ${py(f.value)},`).join('\n') + '\n}', ''); args.push('data=data'); }
    if (fl.length) { L.push('files = {\n' + fl.map((f) => `    ${py(f.name)}: open(${py(f.value)}, 'rb'),`).join('\n') + '\n}', ''); args.push('files=files'); }
  } else if (r.data !== null) {
    if (isJson(r.data)) { L.push('payload = ' + pyVal(JSON.parse(r.data)), ''); args.push('json=payload'); }
    else { L.push('data = ' + py(r.data), ''); args.push('data=data'); }
  }
  if (r.user !== null) { const k = r.user.indexOf(':'); args.push(k < 0 ? `auth=(${py(r.user)}, '')` : `auth=(${py(r.user.slice(0, k))}, ${py(r.user.slice(k + 1))})`); }
  const m = r.method.toLowerCase();
  const std = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(m);
  const call = std ? `requests.${m}(${args.join(', ')})` : `requests.request(${[py(r.method), ...args].join(', ')})`;
  L.push('response = ' + call, 'print(response.status_code)', 'print(response.text)');
  return L.join('\n');
}

export function toHttp(r: Req): string {
  let u: URL;
  try { u = new URL(r.url); } catch { return ''; }
  const hs = r.headers.filter(([k]) => k.toLowerCase() !== 'host' && !(r.form.length && k.toLowerCase() === 'content-type'));
  const lines = [`${r.method} ${u.pathname}${u.search} HTTP/1.1`, `Host: ${u.host}`, ...hs.map(([k, v]) => `${k}: ${v}`)];
  if (r.user !== null) lines.push('Authorization: Basic ' + b64(r.user));
  let body = '';
  if (r.form.length) {
    const bd = '----fibubBoundary';
    lines.push(`Content-Type: multipart/form-data; boundary=${bd}`);
    body = r.form.map((f) => f.file ? `--${bd}\r\nContent-Disposition: form-data; name="${f.name}"; filename="${f.value}"\r\n\r\n(contents of ${f.value})` : `--${bd}\r\nContent-Disposition: form-data; name="${f.name}"\r\n\r\n${f.value}`).join('\r\n') + `\r\n--${bd}--`;
  } else if (r.data !== null) body = r.data;
  if (body) lines.push(`Content-Length: ${new TextEncoder().encode(body).length}`);
  return lines.join('\n') + '\n' + (body ? '\n' + body : '');
}
