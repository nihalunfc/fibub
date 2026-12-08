// Stud wall counts: studs, plates, headers and cripples for one straight wall run. Pure maths, no DOM.
// All lengths are in millimetres; the page converts feet/inches or metres. Common framing practice, not a building code:
// check your local code and the plans (nothing here is engineered).
export const IN = 25.4;

export interface Opening { kind: 'door' | 'window'; widthMm: number; }
export interface StudInput {
  lengthMm: number;      // wall length (outside to outside of the run)
  heightMm: number;      // floor to underside of the ceiling joists / top plate
  spacingMm: number;     // centre to centre of studs
  corners: number;       // corners or T-junctions where the wall meets another (each adds 2 extra studs)
  openings: Opening[];
  thicknessMm: number;   // plate thickness (38 mm / 1.5 in)
  doubleTop: boolean;    // two top plates
  wastePct: number;      // extra for bad boards and mistakes
  plateStockMm: number;  // length of boards you buy for plates and headers
}
export interface StudResult {
  error: string;
  baseStuds: number; removed: number; cornerStuds: number; kingStuds: number; jackStuds: number;
  fullStuds: number; fullStudsBuy: number;
  cripples: number; cripplesBuy: number;
  studLengthMm: number;
  plateRunMm: number; plateRunBuyMm: number; plateBoards: number;
  headers: { kind: string; lengthMm: number; sillMm: number }[];
  headerPieces: number; sillPieces: number;
  openingsWidthMm: number;
}
const bad = (error: string): StudResult => ({ error, baseStuds: 0, removed: 0, cornerStuds: 0, kingStuds: 0, jackStuds: 0, fullStuds: 0, fullStudsBuy: 0, cripples: 0, cripplesBuy: 0, studLengthMm: 0, plateRunMm: 0, plateRunBuyMm: 0, plateBoards: 0, headers: [], headerPieces: 0, sillPieces: 0, openingsWidthMm: 0 });

export function studs(i: StudInput): StudResult {
  const ok = (v: number) => Number.isFinite(v) && v > 0;
  if (!ok(i.lengthMm)) return bad('Type a wall length more than 0.');
  if (!ok(i.heightMm)) return bad('Type a wall height more than 0.');
  if (!ok(i.spacingMm)) return bad('Choose a stud spacing more than 0.');
  if (!ok(i.thicknessMm)) return bad('Plate thickness must be more than 0.');
  if (!ok(i.plateStockMm)) return bad('Type the length of the boards you buy.');
  if (!(i.wastePct >= 0 && i.wastePct <= 100)) return bad('Waste should be between 0 and 100%.');
  if (!(i.corners >= 0 && Number.isInteger(i.corners))) return bad('Corners must be a whole number, 0 or more.');
  const plates = i.doubleTop ? 3 : 2;
  const studLengthMm = i.heightMm - plates * i.thicknessMm;
  if (studLengthMm <= 0) return bad('The wall is too low for its plates. Check the height.');
  const widthSum = i.openings.reduce((a, o) => a + o.widthMm, 0);
  if (i.openings.some((o) => !ok(o.widthMm))) return bad('Each opening needs a width more than 0.');
  if (widthSum + 4 * i.thicknessMm * i.openings.length > i.lengthMm) return bad('The openings are wider than the wall.');
  const baseStuds = Math.ceil(i.lengthMm / i.spacingMm - 1e-9) + 1;
  let removed = 0, kings = 0, jacks = 0, cripples = 0, headerPieces = 0, sillPieces = 0;
  const headers = i.openings.map((o) => {
    const under = Math.floor(o.widthMm / i.spacingMm + 1e-9); // layout studs that would land inside the opening
    removed += under; kings += 2; jacks += 2;
    cripples += under; // short studs above the header
    headerPieces += 2;
    if (o.kind === 'window') { cripples += under; sillPieces += 1; }
    return { kind: o.kind, lengthMm: o.widthMm + 2 * i.thicknessMm, sillMm: o.kind === 'window' ? o.widthMm : 0 };
  });
  const cornerStuds = 2 * i.corners;
  const fullStuds = Math.max(0, baseStuds - removed) + cornerStuds + kings;
  const jackStuds = jacks;
  const up = (n: number) => Math.ceil(n * (1 + i.wastePct / 100) - 1e-9);
  const doorWidth = i.openings.filter((o) => o.kind === 'door').reduce((a, o) => a + o.widthMm, 0);
  const plateRunMm = i.lengthMm * plates - doorWidth; // the bottom plate is cut through at doors
  const plateRunBuyMm = plateRunMm * (1 + i.wastePct / 100);
  const headerRun = headers.reduce((a, h) => a + h.lengthMm * 2 + h.sillMm, 0);
  const plateBoards = Math.ceil((plateRunBuyMm) / i.plateStockMm - 1e-9);
  return { error: '', baseStuds, removed, cornerStuds, kingStuds: kings, jackStuds, fullStuds: fullStuds + jackStuds, fullStudsBuy: up(fullStuds + jackStuds), cripples, cripplesBuy: up(cripples), studLengthMm, plateRunMm, plateRunBuyMm, plateBoards, headers, headerPieces, sillPieces, openingsWidthMm: widthSum + 0 * headerRun };
}
