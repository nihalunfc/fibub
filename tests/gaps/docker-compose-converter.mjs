import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/docker-compose-converter.ts';
eq(L.tokenize(`a 'b c' "d \\"e\\"" f\\ g`), ['a', 'b c', 'd "e"', 'f g'], 'tokenize quotes');
const cmd = `docker run -d --name web \\
  -p 8080:80 -v data:/var/www -v ./site:/usr/share/nginx/html:ro \\
  -e MODE=prod -e "GREETING=hello world" --env-file .env \\
  --restart unless-stopped --network backend -w /app -u 1000:1000 nginx:1.27 nginx -g 'daemon off;'`;
const r = L.parseDockerRun(cmd);
const s = r.service;
eq(s.name, 'web', 'name'); eq(s.image, 'nginx:1.27', 'image'); eq(s.ports, ['8080:80'], 'ports');
eq(s.volumes, ['data:/var/www', './site:/usr/share/nginx/html:ro'], 'volumes');
eq(s.environment, ['MODE=prod', 'GREETING=hello world'], 'env'); eq(s.env_file, ['.env'], 'env file');
eq(s.restart, 'unless-stopped', 'restart'); eq(s.networks, ['backend'], 'network'); eq(s.working_dir, '/app', 'workdir'); eq(s.user, '1000:1000', 'user');
eq(s.command, ['nginx', '-g', 'daemon off;'], 'command'); ok(s.detach === true, '-d');
const y = L.toCompose([s]);
ok(y.startsWith('services:\n  web:\n    image: nginx:1.27\n    command: ["nginx", "-g", "daemon off;"]\n    ports:\n      - "8080:80"'), 'yaml head');
ok(y.includes('volumes:\n  data:\n') && y.includes('networks:\n  backend:\n    external: true'), 'top-level volumes and networks');
ok(y.includes('      - "GREETING=hello world"') && y.includes('restart: unless-stopped'), 'quoted env, restart');
const r2 = L.parseDockerRun('docker run -dit -p8080:80 --entrypoint=/bin/sh --rm redis');
eq(r2.service.ports, ['8080:80'], 'attached -p value'); ok(r2.service.stdin_open && r2.service.tty, '-dit'); eq(r2.service.entrypoint, '/bin/sh', '--entrypoint=');
eq(r2.service.name, 'redis', 'name from image'); ok(r2.warnings.some((w) => w.includes('--rm')), '--rm warning');
eq(L.parseDockerRun('ls -la').service, null, 'not docker run');
eq(L.parseDockerRun('docker run --network host ghcr.io/org/app:latest').service.network_mode, 'host', 'host network');
eq(L.parseDockerRun('docker run ghcr.io/org/app:latest').service.name, 'app', 'name from registry path');
eq(L.q('yes'), '"yes"', 'yaml reserved word quoted');
