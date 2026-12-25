// Flooring: area from rectangles, waste, boxes, carpet by roll width, underlay and cost.
export type Part = { l: number; w: number };
export type Room = { name: string; parts: Part[] };
export const area = (r: Room) => r.parts.reduce((s, p) => s + (p.l > 0 && p.w > 0 ? p.l * p.w : 0), 0);
export const totalArea = (rs: Room[]) => rs.reduce((s, r) => s + area(r), 0);
export const WASTE: Record<string, number> = { laminate: 10, hardwood: 10, vinyl: 10, carpet: 5 };
export const boxesFor = (a: number, wastePct: number, cover: number) => (cover > 0 ? Math.ceil(+(a * (1 + wastePct / 100) / cover).toFixed(9)) : 0);
// Carpet: each rectangle is cut from a roll of the given width, running either way; pick the shorter run.
export function carpetRun(p: Part, roll: number) {
  const a = Math.ceil(+(p.w / roll).toFixed(9)) * p.l; // strips along the length
  const b = Math.ceil(+(p.l / roll).toFixed(9)) * p.w; // strips along the width
  return Math.min(a, b);
}
export const carpetLength = (rs: Room[], roll: number) => rs.reduce((s, r) => s + r.parts.reduce((t, p) => t + (p.l > 0 && p.w > 0 ? carpetRun(p, roll) : 0), 0), 0);
