// Turn a `docker run` command into a docker-compose.yml service. Text only: nothing is ever run.

export type Service = {
  name: string; image: string; container_name?: string; command?: string[]; entrypoint?: string;
  ports: string[]; volumes: string[]; environment: string[]; env_file: string[]; restart?: string;
  networks: string[]; network_mode?: string; working_dir?: string; user?: string; hostname?: string;
  stdin_open?: boolean; tty?: boolean; privileged?: boolean; cap_add: string[]; detach?: boolean;
};
export type Parsed = { service: Service | null; warnings: string[] };

export function emptyService(name = '', image = ''): Service {
  return { name, image, ports: [], volumes: [], environment: [], env_file: [], networks: [], cap_add: [] };
}

// Split a shell-style command into words: handles '...' and "..." quotes, backslashes and line continuations.
export function tokenize(text: string): string[] {
  const s = text.replace(/\\\r?\n/g, ' ').replace(/\r?\n/g, ' ');
  const out: string[] = [];
  let cur = '', has = false, q = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q === "'") { if (c === "'") q = ''; else cur += c; continue; }
    if (q === '"') {
      if (c === '"') q = '';
      else if (c === '\\' && i + 1 < s.length && /["\\$`]/.test(s[i + 1])) cur += s[++i];
      else cur += c;
      continue;
    }
    if (c === "'" || c === '"') { q = c; has = true; continue; }
    if (c === '\\' && i + 1 < s.length) { cur += s[++i]; has = true; continue; }
    if (/\s/.test(c)) { if (cur || has) out.push(cur); cur = ''; has = false; continue; }
    cur += c; has = true;
  }
  if (cur || has) out.push(cur);
  return out;
}

const WITH_VALUE: Record<string, string> = {
  '--name': 'name', '-p': 'port', '--publish': 'port', '-v': 'vol', '--volume': 'vol', '-e': 'env', '--env': 'env',
  '--env-file': 'envfile', '--restart': 'restart', '--network': 'net', '--net': 'net', '-w': 'workdir', '--workdir': 'workdir',
  '-u': 'user', '--user': 'user', '--entrypoint': 'entry', '-h': 'host', '--hostname': 'host', '--cap-add': 'cap',
};
const SHORT_FLAGS = new Set(['d', 'i', 't', 'P']);

export function parseDockerRun(text: string): Parsed {
  const warnings: string[] = [];
  let t = tokenize(text);
  while (t.length && /^(sudo|\$|>)$/.test(t[0])) t.shift();
  if (t[0] === 'docker') t.shift();
  if (t[0] === 'container') t.shift();
  if (t[0] !== 'run') return { service: null, warnings: t.length ? ['Start with "docker run".'] : [] };
  t.shift();
  const v = emptyService();
  let i = 0;
  const apply = (kind: string, val: string) => {
    if (kind === 'name') v.container_name = val;
    else if (kind === 'port') v.ports.push(val);
    else if (kind === 'vol') v.volumes.push(val);
    else if (kind === 'env') v.environment.push(val);
    else if (kind === 'envfile') v.env_file.push(val);
    else if (kind === 'restart') v.restart = val;
    else if (kind === 'net') { if (/^(host|none)$/.test(val)) v.network_mode = val; else if (val !== 'bridge') v.networks.push(val); }
    else if (kind === 'workdir') v.working_dir = val;
    else if (kind === 'user') v.user = val;
    else if (kind === 'entry') v.entrypoint = val;
    else if (kind === 'host') v.hostname = val;
    else if (kind === 'cap') v.cap_add.push(val);
  };
  while (i < t.length) {
    const a = t[i];
    if (a === '--') { i++; break; }
    if (!a.startsWith('-') || a === '-') break;
    i++;
    if (a.startsWith('--')) {
      const eqAt = a.indexOf('=');
      const flag = eqAt > 0 ? a.slice(0, eqAt) : a;
      if (WITH_VALUE[flag]) {
        let val = eqAt > 0 ? a.slice(eqAt + 1) : t[i++];
        if (val === undefined) { warnings.push(`${flag} needs a value.`); continue; }
        apply(WITH_VALUE[flag], val);
      } else if (flag === '--detach') v.detach = true;
      else if (flag === '--interactive') v.stdin_open = true;
      else if (flag === '--tty') v.tty = true;
      else if (flag === '--privileged') v.privileged = true;
      else if (flag === '--rm') warnings.push('--rm has no Compose setting: Compose keeps containers until "docker compose down". Skipped.');
      else warnings.push(`${flag} is not converted. Add it by hand if you need it.`);
      continue;
    }
    // short flags, possibly combined (-dit) or with an attached value (-p8080:80)
    for (let k = 1; k < a.length; k++) {
      const ch = a[k];
      if (SHORT_FLAGS.has(ch)) { if (ch === 'd') v.detach = true; else if (ch === 'i') v.stdin_open = true; else if (ch === 't') v.tty = true; continue; }
      const flag = '-' + ch;
      if (WITH_VALUE[flag]) {
        const rest = a.slice(k + 1).replace(/^=/, '');
        const val = rest || t[i++];
        if (val === undefined) warnings.push(`${flag} needs a value.`); else apply(WITH_VALUE[flag], val);
      } else warnings.push(`${flag} is not converted. Add it by hand if you need it.`);
      break;
    }
  }
  if (i >= t.length) return { service: null, warnings: [...warnings, 'No image name found after the options.'] };
  v.image = t[i++];
  if (i < t.length) v.command = t.slice(i);
  const base = v.image.split('@')[0].split(':')[0].split('/').pop() || 'app';
  v.name = (v.container_name || base).replace(/[^A-Za-z0-9_.-]/g, '-');
  return { service: v, warnings };
}

const PLAIN = /^[A-Za-z_][A-Za-z0-9_.\/@:-]*[A-Za-z0-9_.\/@-]$|^[A-Za-z_]$/;
const RESERVED = /^(true|false|yes|no|on|off|null|y|n|~)$/i;
export const q = (s: string) => (PLAIN.test(s) && !RESERVED.test(s) ? s : JSON.stringify(s));

const isNamedVolume = (src: string) => !!src && !/^[./~]/.test(src) && !src.includes('/');

export function toCompose(services: Service[]): string {
  const list = services.filter((s) => s.image);
  if (!list.length) return '';
  const lines = ['services:'];
  const vols = new Set<string>(), nets = new Set<string>();
  const seq = (key: string, items: string[]) => { if (items.length) { lines.push(`    ${key}:`); items.forEach((x) => lines.push(`      - ${q(x)}`)); } };
  for (const s of list) {
    lines.push(`  ${q(s.name || 'app')}:`);
    lines.push(`    image: ${q(s.image)}`);
    if (s.container_name && s.container_name !== s.name) lines.push(`    container_name: ${q(s.container_name)}`);
    if (s.hostname) lines.push(`    hostname: ${q(s.hostname)}`);
    if (s.entrypoint) lines.push(`    entrypoint: ${q(s.entrypoint)}`);
    if (s.command && s.command.length) lines.push(`    command: ${s.command.length === 1 ? q(s.command[0]) : '[' + s.command.map((x) => JSON.stringify(x)).join(', ') + ']'}`);
    seq('ports', s.ports);
    seq('volumes', s.volumes);
    s.volumes.forEach((x) => { const src = x.split(':')[0]; if (isNamedVolume(src)) vols.add(src); });
    seq('environment', s.environment);
    seq('env_file', s.env_file);
    if (s.restart) lines.push(`    restart: ${q(s.restart)}`);
    if (s.network_mode) lines.push(`    network_mode: ${q(s.network_mode)}`);
    seq('networks', s.networks);
    s.networks.forEach((n) => nets.add(n));
    seq('cap_add', s.cap_add);
    if (s.working_dir) lines.push(`    working_dir: ${q(s.working_dir)}`);
    if (s.user) lines.push(`    user: ${q(s.user)}`);
    if (s.privileged) lines.push('    privileged: true');
    if (s.stdin_open) lines.push('    stdin_open: true');
    if (s.tty) lines.push('    tty: true');
  }
  if (vols.size) { lines.push('volumes:'); vols.forEach((x) => lines.push(`  ${q(x)}:`)); }
  if (nets.size) { lines.push('networks:'); nets.forEach((x) => { lines.push(`  ${q(x)}:`); lines.push('    external: true'); }); }
  return lines.join('\n') + '\n';
}

// Form helper: lines of text to a list (blank lines dropped).
export function splitLines(text: string): string[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}
