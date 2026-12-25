// Unix file modes: 12 bits (setuid, setgid, sticky, then rwx for owner, group, other).
export const BITS = { r: 4, w: 2, x: 1 };
export function toOctal(m: number): string { return (m & 0o7777).toString(8).padStart(4, '0'); }
export function toSymbolic(m: number): string {
  const c = (shift: number, special: number, sch: string) => {
    const b = (m >> shift) & 7, sp = (m & special) !== 0;
    const x = b & 1 ? (sp ? sch : 'x') : sp ? sch.toUpperCase() : '-';
    return (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + x;
  };
  return c(6, 0o4000, 's') + c(3, 0o2000, 's') + c(0, 0o1000, 't');
}
export function parseOctal(s: string): number | null {
  const t = s.trim();
  if (!/^[0-7]{3,4}$/.test(t)) return null;
  return parseInt(t, 8);
}
export function parseSymbolic(s: string): number | null {
  const t = s.trim();
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(t)) return null;
  let m = 0;
  const grp = (i: number, shift: number, special: number) => {
    const r = t[i], w = t[i + 1], x = t[i + 2];
    m |= ((r === 'r' ? 4 : 0) | (w === 'w' ? 2 : 0) | ('xst'.includes(x) ? 1 : 0)) << shift;
    if ('sStT'.includes(x)) m |= special;
  };
  grp(0, 6, 0o4000); grp(3, 3, 0o2000); grp(6, 0, 0o1000);
  return m;
}
export function symbolicCmd(m: number): string {
  const part = (who: string, shift: number) => { const b = (m >> shift) & 7; return who + '=' + ((b & 4 ? 'r' : '') + (b & 2 ? 'w' : '') + (b & 1 ? 'x' : '')); };
  const sp = [(m & 0o4000 ? 'u+s' : ''), (m & 0o2000 ? 'g+s' : ''), (m & 0o1000 ? 'o+t' : '')].filter(Boolean);
  return [part('u', 6), part('g', 3), part('o', 0), ...sp].join(',');
}
const who = (b: number) => (b === 7 ? 'read, write and run it' : [b & 4 ? 'read' : '', b & 2 ? 'change' : '', b & 1 ? 'run' : ''].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1') || 'do nothing with it');
export function explain(m: number, dir: boolean): string[] {
  const thing = dir ? 'the folder (r = list names, w = add or remove files, x = enter it)' : 'the file';
  const out = [`Owner can ${who((m >> 6) & 7)}${dir ? ' in ' + thing : ''}.`, `Group members can ${who((m >> 3) & 7)}.`, `Everyone else can ${who(m & 7)}.`];
  if (m & 0o4000) out.push(dir ? 'Setuid on a folder does nothing on Linux.' : 'Setuid: the program runs with its owner\'s rights, whoever starts it.');
  if (m & 0o2000) out.push(dir ? 'Setgid: new files inside get the folder\'s group.' : 'Setgid: the program runs with its group\'s rights.');
  if (m & 0o1000) out.push(dir ? 'Sticky: only a file\'s owner (or root) can delete or rename files in this folder, as in /tmp.' : 'Sticky bit on a file is ignored by modern systems.');
  if ((m & 2) && !dir) out.push('Warning: anyone on the system can change this file.');
  else if (m & 2) out.push('Warning: anyone can add or delete files here' + (m & 0o1000 ? ', but the sticky bit protects other people\'s files.' : '.'));
  return out;
}
export const umaskFile = (u: number) => 0o666 & ~u & 0o777;
export const umaskDir = (u: number) => 0o777 & ~u & 0o777;
