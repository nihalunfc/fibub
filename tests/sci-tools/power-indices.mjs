// #752 Power indices: the 1958 EEC Council game (a standard textbook case), symmetric games with known
// answers, and the tool's made-up example. Cross-checked against brute-force Python (all orderings for
// Shapley-Shubik, all coalitions for Banzhaf, Deegan-Packel, Holler and Johnston) on 301 random games up to
// 12 players (all matched to 1e-12), and against an exact big-integer Python DP on a 50-player game.
import * as P from '../../src/lib/sci/powerindex.ts';

export default async (check, h) => {
  const close = (a, b, t = 1e-12) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < t);
  // [12; 4, 4, 4, 2, 2, 1]: Luxembourg (weight 1) is a dummy.
  const eu = P.power({ quota: 12, weights: [4, 4, 4, 2, 2, 1] });
  check('power: EEC 1958 Shapley-Shubik 7/30, 7/30, 7/30, 3/20, 3/20, 0', close(eu.shapley, [7 / 30, 7 / 30, 7 / 30, 3 / 20, 3 / 20, 0]));
  check('power: EEC 1958 Banzhaf swings 10,10,10,6,6,0', eu.swings.join() === '10,10,10,6,6,0' && close(eu.banzhaf, [5 / 21, 5 / 21, 5 / 21, 1 / 7, 1 / 7, 0]) && close(eu.banzhafAbs, [0.3125, 0.3125, 0.3125, 0.1875, 0.1875, 0]));
  check('power: EEC pivots out of 720 orderings', eu.pivots.join() === '168,168,168,108,108,0' && eu.orderings === '720' && eu.winning === 14 && eu.dummy[5] && !eu.veto.some(Boolean));
  // Brute force (Python) for the same game: 4 minimal winning coalitions.
  const m = P.mwcIndices({ quota: 12, weights: [4, 4, 4, 2, 2, 1] });
  check('power: EEC minimal winning coalitions', m.mwc === 4 && close(m.deeganPackel, [5 / 24, 5 / 24, 5 / 24, 3 / 16, 3 / 16, 0]) && close(m.holler, [0.2, 0.2, 0.2, 0.2, 0.2, 0]) && close(m.johnston, [0.25, 0.25, 0.25, 0.125, 0.125, 0]) && m.vulnerable === 12);
  // 50 equal players, simple majority: everyone 1/50; swings C(49, 25).
  const e = P.power({ quota: 26, weights: Array(50).fill(1) });
  check('power: 50 equal players', Math.abs(e.shapley[0] - 0.02) < 1e-12 && e.swings[0] === 63205303218876 && Math.abs(e.banzhafAbs[0] - 0.11227517265921705) < 1e-15);
  // 50 unequal players, matched against Python exact rational DP.
  const w = Array.from({ length: 50 }, (_, i) => ((i * 37) % 97) + 1), T = w.reduce((a, b) => a + b);
  const g = P.power({ quota: Math.floor(T / 2) + 1, weights: w });
  check('power: 50-player game matches exact Python', g.swings[0] === 1130400519256 && g.swings[49] === 77630259826046 && Math.abs(g.shapley[1] - 0.015629149729646352) < 1e-15 && Math.abs(g.shapley.reduce((a, b) => a + b) - 1) < 1e-12);
  check('power: veto player', P.power({ quota: 6, weights: [4, 2, 1] }).veto.join() === 'true,true,false');
  check('power: decimals scaled', close(P.power({ quota: 1.2, weights: [0.4, 0.4, 0.4, 0.2, 0.2, 0.1] }).shapley, eu.shapley));
  check('power: quota above total refused', (() => { try { P.power({ quota: 20, weights: [4, 4] }); return false; } catch (x) { return /more than all the weights/.test(x.message); } })());
  const pp = P.parsePlayers('Harbour 34\nValley 27\nRidge 18\nCoast 12\nForest 6\nLake 3');
  check('power: parse players', pp.names.join() === 'Harbour,Valley,Ridge,Coast,Forest,Lake' && pp.weights.join() === '34,27,18,12,6,3' && P.parsePlayers('3, 2, 1').names.join() === 'P1,P2,P3');

  // --- New with the article on the worked example of Games 13(1): 6 (doi 10.3390/g13010006):
  // the game [5; 3, 1, 1, 1, 3] with the three weight-1 players as one bloc. Every value below is a
  // closed form, so the checks document the combinatorics instead of recording an output.
  {
    const G = { quota: 5, weights: [3, 1, 1, 1, 3] };
    const g = P.power(G), mw = P.mwcIndices(G);
    check('power: [5;3,1,1,1,3] swings 8,4,4,4,8 with 16 winning and 7 minimal coalitions',
      g.swings.join() === '8,4,4,4,8' && g.winning === 16 && mw.mwc === 7 && mw.vulnerable === 12);
    check('power: [5;3,1,1,1,3] absolute Banzhaf 1/2 and 1/4, normalised 2/7 and 1/7',
      close(g.banzhafAbs, [1 / 2, 1 / 4, 1 / 4, 1 / 4, 1 / 2]) && close(g.banzhaf, [2 / 7, 1 / 7, 1 / 7, 1 / 7, 2 / 7]));
    check('power: [5;3,1,1,1,3] Shapley-Shubik 3/10 and 2/15', close(g.shapley, [3 / 10, 2 / 15, 2 / 15, 2 / 15, 3 / 10]));
    check('power: [5;3,1,1,1,3] Johnston 1/3 and 1/9, Deegan-Packel 3/14 and 4/21, Holler 1/5 throughout',
      close(mw.johnston, [1 / 3, 1 / 9, 1 / 9, 1 / 9, 1 / 3]) && close(mw.deeganPackel, [3 / 14, 4 / 21, 4 / 21, 4 / 21, 3 / 14])
      && close(mw.holler, [1 / 5, 1 / 5, 1 / 5, 1 / 5, 1 / 5]));
    check('power: [5;3,1,1,1,3] is proper with no veto player and no dummy',
      g.proper && g.veto.every((v) => v === false) && g.dummy.every((d) => d === false));
    // The exact ordering counts have to add to 5! = 120.
    check('power: pivot counts are 36 and 16 and add to 5!',
      g.pivots.join() === '36,16,16,16,36' && g.orderings === '120' && 2 * 36 + 3 * 16 === 120);

    // The quotient game the bloc creates: the three single votes add to 3, so [5; 3, 3, 3], "any two of three".
    const q = P.power({ quota: 5, weights: [3, 3, 3] });
    check('power: quotient game [5;3,3,3] gives 1/3 and 1/2 to every bloc with 4 winning coalitions',
      close(q.shapley, [1 / 3, 1 / 3, 1 / 3]) && close(q.banzhafAbs, [1 / 2, 1 / 2, 1 / 2]) && q.winning === 4);
    // The paper's Owen values summed per bloc must be the quotient game's Shapley values, and its symmetric
    // coalitional Banzhaf values summed per bloc its absolute Banzhaf values.
    const owen = [1 / 3, 1 / 9, 1 / 9, 1 / 9, 1 / 3], scb = [1 / 2, 1 / 6, 1 / 6, 1 / 6, 1 / 2];
    const perBloc = (v) => [v[0], v[1] + v[2] + v[3], v[4]];
    check('power: Owen per bloc equals the quotient game Shapley value', close(perBloc(owen), q.shapley));
    check('power: symmetric coalitional Banzhaf per bloc equals the quotient absolute Banzhaf', close(perBloc(scb), q.banzhafAbs));
    h.near('power: Owen is efficient, so the five values add to 1', owen.reduce((a, b) => a + b, 0), 1, 1e-12);

    // Scaling every weight and the quota by a whole number must change nothing.
    const scaled = P.power({ quota: 10, weights: [6, 2, 2, 2, 6] });
    check('power: [10;6,2,2,2,6] gives the same indices as [5;3,1,1,1,3]',
      close(scaled.shapley, g.shapley) && close(scaled.banzhafAbs, g.banzhafAbs) && scaled.swings.join() === g.swings.join());
  }
};
