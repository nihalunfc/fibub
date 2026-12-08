// Towing check from owner's-manual numbers: pure TypeScript, no DOM. All weights in one unit (lb or kg) chosen by the user.
export interface TowIn { towRating: number; gcwr: number; curb: number; payload: number; trailer: number; tonguePct: number; people: number; cargo: number }
const r1 = (v: number) => Math.round(v * 10) / 10;
export function tow(i: TowIn) {
  const tongue = i.trailer * i.tonguePct / 100;
  const load = i.people + i.cargo;
  const payloadUsed = load + tongue;
  const payloadLeft = i.payload - payloadUsed;
  const gcw = i.curb + load + i.trailer; // tongue weight is part of the trailer weight, so it is not added twice
  const gcwLeft = i.gcwr - gcw;
  const towLeft = i.towRating - i.trailer;
  const maxByTow = i.towRating;
  const maxByGcwr = i.gcwr - i.curb - load;
  const maxByPayload = i.tonguePct > 0 ? (i.payload - load) / (i.tonguePct / 100) : Infinity;
  const limits = [['tow rating', maxByTow], ['combined weight rating (GCWR)', maxByGcwr], ['payload (tongue weight)', maxByPayload]] as const;
  const lowest = limits.reduce((a, b) => (b[1] < a[1] ? b : a));
  const checks = [
    { name: 'Trailer weight against tow rating', ok: towLeft >= 0, left: r1(towLeft) },
    { name: 'Payload left after people, cargo and tongue weight', ok: payloadLeft >= 0, left: r1(payloadLeft) },
    { name: 'Combined weight against GCWR', ok: gcwLeft >= 0, left: r1(gcwLeft) },
  ];
  return { tongue: r1(tongue), payloadUsed: r1(payloadUsed), payloadLeft: r1(payloadLeft), gcw: r1(gcw), gcwLeft: r1(gcwLeft), towLeft: r1(towLeft), maxTrailer: Math.max(0, r1(lowest[1])), limiting: lowest[0], checks, withinAll: checks.every((c) => c.ok) };
}
