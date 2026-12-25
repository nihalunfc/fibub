// #T35 Plate layout designer: plate geometry, the inner block left by sparing the edge wells, and how many wells a
// stated design needs and a format can place. Every target here is a closed form in the plate's rows and columns or
// in the design's own counts, never a printed decimal.
import { PLATES, order, layout, names, wellName } from '../../src/lib/sci/plate.ts';

export default async (check, h) => {
  const opts = (size, skipEdge, repsAcross) => ({ size, byColumn: false, repsAcross, skipEdge, skip: new Set() });

  // Sparing the edge wells must leave exactly (rows - 2) x (columns - 2), except where a plate has only two rows.
  const innerOk = [12, 24, 48, 96, 384, 1536].every((s) => {
    const [R, C] = PLATES[s];
    return order(opts(s, true, true)).length === (R - 2) * (C - 2);
  });
  check('plate: inner block is (rows-2)(cols-2) for 12 to 1536 wells', innerOk);
  check('plate: a 6-well plate has two rows, so no inner block and all 6 wells kept', order(opts(6, true, true)).length === 6 && PLATES[6][0] === 2);
  h.near('plate: 96-well inner block', order(opts(96, true, true)).length, 60, 0);
  h.near('plate: 24-well inner block', order(opts(24, true, true)).length, 8, 0);

  // The named design of the curcumin biofilm paper (3 agents x 3 named concentrations + a growth control, triplicate).
  const REPS = 3;
  const agents = 3, concs = 3;
  const named = [
    { kind: 'sample', names: names('Cur 0.125, Cur 0.25, Cur 1, Nys 0.125, Nys 0.25, Nys 1, Chl 0.125, Chl 0.25, Chl 1'), reps: REPS },
    { kind: 'control', names: ['Growth'], reps: REPS },
  ];
  check('plate: nine named conditions expand from the name list', named[0].names.length === agents * concs);
  h.near('plate: named design needs (agents x concentrations + 1) x reps wells', layout(named, opts(96, false, true)).needed, (agents * concs + 1) * REPS, 0);
  h.near('plate: all of it placed on a 96-well plate', layout(named, opts(96, false, true)).placed, (agents * concs + 1) * REPS, 0);
  h.near('plate: all of it still placed inside the 60 inner wells of a 96-well plate', layout(named, opts(96, true, true)).placed, (agents * concs + 1) * REPS, 0);
  // Blocks of three down a 4-row column fit one triplicate per column: cols x floor(rows/reps) x reps = 6 x 1 x 3.
  {
    const [R, C] = PLATES[24];
    h.near('plate: blocks of three on a 4 x 6 plate place cols x floor(rows/reps) x reps', layout(named, opts(24, false, true)).placed, C * Math.floor(R / REPS) * REPS, 0);
  }
  h.near('plate: packed one after another a 24-well plate fills every well and no more', layout(named, opts(24, false, false)).placed, 24, 0);

  // The full doubling series: 3 agents x 4 concentrations, a growth control and a medium blank, in triplicate.
  const series = [
    { kind: 'sample', names: names('Cur 0.125, Cur 0.25, Cur 0.5, Cur 1, Nys 0.125, Nys 0.25, Nys 0.5, Nys 1, Chl 0.125, Chl 0.25, Chl 0.5, Chl 1'), reps: REPS },
    { kind: 'control', names: ['Growth'], reps: REPS },
    { kind: 'blank', names: ['Medium'], reps: REPS },
  ];
  h.near('plate: full series needs (3 x 4 + 2) x 3 wells', layout(series, opts(96, false, true)).needed, (3 * 4 + 2) * REPS, 0);
  h.near('plate: the full series fits the inner wells of a 96-well plate', layout(series, opts(96, true, true)).placed, (3 * 4 + 2) * REPS, 0);
  // The inner block of a 24-well plate is 2 x 4, so a block of three replicates cannot stand in any column.
  check('plate: nothing can be placed in blocks of three in the 2 x 4 inner block of a 24-well plate', layout(series, opts(24, true, true)).placed === 0 && PLATES[24][0] - 2 === 2);
  check('plate: well names follow the SBS convention at both ends', wellName(0, 0) === 'A1' && wellName(PLATES[1536][0] - 1, PLATES[1536][1] - 1) === 'AF48');
};
