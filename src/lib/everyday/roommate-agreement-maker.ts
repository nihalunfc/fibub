// Pure logic for the roommate agreement maker (#T2375). No DOM.
export type Mate = { name: string; room: string; rent: number; deposit: number };
export type Terms = { address: string; start: string; end: string; rent: number; dueDay: string; bills: string; guests: string; quiet: string; cleaning: string; food: string; smoking: string; pets: string; notice: string; extra: string };
export function agreement(mates: Mate[], t: Terms) {
  const ms = mates.filter((m) => m.name);
  if (ms.length < 2) return 'Add at least two housemates.';
  if (ms.some((m) => !(m.rent >= 0 && m.deposit >= 0)) || !(t.rent >= 0)) return 'Rent and deposits must be numbers, 0 or more.';
  const shares = ms.reduce((s, m) => s + m.rent, 0), diff = Math.round((shares - t.rent) * 100) / 100;
  const clauses: [string, string][] = ([
    ['Rent', `Each person pays their share by day ${t.dueDay} of the month.`],
    ['Bills', t.bills], ['Guests', t.guests], ['Quiet hours', t.quiet], ['Cleaning', t.cleaning], ['Food', t.food], ['Smoking', t.smoking], ['Pets', t.pets],
    ['Moving out', `Anyone leaving gives the others ${t.notice} of written notice, and pays their share until then or until a replacement everyone accepts moves in.`],
    ['Also agreed', t.extra],
  ] as [string, string][]).filter(([, v]) => v);
  return { mates: ms, shares, diff, deposits: ms.reduce((s, m) => s + m.deposit, 0), clauses };
}
