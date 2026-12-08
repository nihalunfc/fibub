// #T1590 Sankey diagram. Reference: d3-sankey 0.12 (nodeWidth 15, nodePadding 10, extent 600 x 400, justify alignment) on the
// 15-row example: columns, node values, node heights (value x the common scale ky = 0.2695...) and node x positions equal
// d3's; the vertical order after relaxation is checked by invariants (no overlap, inside the frame, links fit their nodes).
import { parseRows, findCycle, cycleMessage, layoutSankey, blend, EXAMPLE } from '../../src/lib/sci/sankey-diagram.ts';
import { parseTable } from '../../src/lib/sci/num.ts';

const D3 = {"layers":{"Government":0,"Biology":1,"Physics":1,"Charity":0,"Medicine":1,"Industry":0,"Papers":2,"Patents":2,"Training":2},"values":{"Government":730,"Biology":600,"Physics":460,"Charity":440,"Medicine":350,"Industry":240,"Papers":850,"Patents":310,"Training":250},"heights":{"Government":196.737589,"Biology":161.702128,"Physics":123.971631,"Charity":118.58156,"Medicine":94.326241,"Industry":64.680851,"Papers":229.078014,"Patents":83.546099,"Training":67.375887},"x0":{"Government":0,"Biology":292.5,"Physics":292.5,"Charity":0,"Medicine":292.5,"Industry":0,"Papers":585,"Patents":585,"Training":585}};
export default async (check) => {
  const near = (a, b, t = 1e-5) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const { rows } = parseRows(parseTable(EXAMPLE));
  check('sankey: header skipped, 15 rows read', rows.length === 15 && rows[0].source === 'Government' && rows[0].value === 420);
  const L = layoutSankey(rows, { width: 600, height: 400, nodeWidth: 15, padding: 10 });
  const by = Object.fromEntries(L.nodes.map((n) => [n.name, n]));
  check('sankey: columns equal d3-sankey (justify)', Object.entries(D3.layers).every(([k, v]) => by[k].layer === v) && L.layers === 3);
  check('sankey: node values equal d3-sankey (max of in and out)', Object.entries(D3.values).every(([k, v]) => near(by[k].value, v, 1e-12)));
  check('sankey: common scale ky = 380 / 1410 and node heights equal d3-sankey', near(L.ky, 380 / 1410, 1e-12) && Object.entries(D3.heights).every(([k, v]) => near(by[k].y1 - by[k].y0, v, 1e-6)));
  check('sankey: node x positions equal d3-sankey', Object.entries(D3.x0).every(([k, v]) => near(by[k].x0, v, 1e-6)));
  const cols = [0, 1, 2].map((l) => L.nodes.filter((n) => n.layer === l).sort((a, b) => a.y0 - b.y0));
  check('sankey: nodes inside the frame and at least the padding apart', cols.every((c) => c[0].y0 >= -1e-9 && c[c.length - 1].y1 <= 400 + 1e-9 && c.every((n, i) => i === 0 || n.y0 - c[i - 1].y1 >= 10 - 1e-9)));
  check('sankey: link widths = value x ky; links at a node fill it exactly', L.links.every((l) => near(l.width, l.value * L.ky, 1e-12)) && L.nodes.every((n) => near(n.out.reduce((s, k) => s + L.links[k].width, 0), n.valueOut * L.ky, 1e-9)));
  check('sankey: every link end lies within its node', L.links.every((l) => { const a = L.nodes[l.source], b = L.nodes[l.target]; return l.y0 - l.width / 2 >= a.y0 - 1e-9 && l.y0 + l.width / 2 <= a.y1 + 1e-9 && l.y1 - l.width / 2 >= b.y0 - 1e-9 && l.y1 + l.width / 2 <= b.y1 + 1e-9; }));
  // Cycles
  const cyc = findCycle([{ source: 'A', target: 'B', value: 1 }, { source: 'B', target: 'C', value: 1 }, { source: 'C', target: 'A', value: 1 }]);
  check('sankey: loop A to B to C to A is found, with a friendly message', cyc.join(',') === 'A,B,C,A' && /A → B → C → A/.test(cycleMessage(cyc)) && /Remove or reverse/.test(cycleMessage(cyc)));
  let msg = ''; try { layoutSankey([{ source: 'X', target: 'X', value: 2 }], { width: 100, height: 100 }); } catch (e) { msg = e.message; }
  check('sankey: a row that flows into itself is a loop', /flows into itself/.test(msg));
  check('sankey: a diamond (A to B, A to C, B to D, C to D) is not a loop', findCycle([['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']].map(([source, target]) => ({ source, target, value: 1 }))) === null);
  // Alignment: a sink one step from the start goes to the last column with justify, stays in column 1 with left
  const r2 = [['S', 'M', 5], ['M', 'T', 5], ['S', 'Dead', 2]].map(([source, target, value]) => ({ source, target, value }));
  const j = layoutSankey(r2, { width: 300, height: 200 }), l = layoutSankey(r2, { width: 300, height: 200, align: 'left' });
  check('sankey: justify puts a node with no outflow in the last column; left keeps it next to its source', j.nodes.find((n) => n.name === 'Dead').layer === 2 && l.nodes.find((n) => n.name === 'Dead').layer === 1);
  // Bad rows
  const p = parseRows(parseTable('a,b,3\nb,c,0\nc,,4\nd,e,x\nf,g,-1\nh,i,2.5'));
  check('sankey: zero, negative, blank or text rows are skipped and counted; 2.5 kept', p.rows.length === 2 && p.skipped === 4 && p.rows[1].value === 2.5);
  let m2 = ''; try { parseRows(parseTable('a,b,0')); } catch (e) { m2 = e.message; }
  check('sankey: no usable rows gives a message', /No usable rows/.test(m2));
  check('sankey: blend mixes a colour with the background', blend('#000000', '#ffffff', 0.5) === '#808080' && blend('#ff0000', '#ffffff', 1) === '#ff0000');
};
