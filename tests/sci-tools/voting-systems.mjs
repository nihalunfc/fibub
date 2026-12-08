// #751 Voting systems: textbook examples plus the tool's made-up example, cross-checked with an independent
// Python implementation (exact fractions for STV) on 400 random elections.
import * as V from '../../src/lib/sci/voting.ts';

export default async (check, h) => {
  // Tennessee capital (a standard teaching example): plurality Memphis, IRV Knoxville, Condorcet and Borda Nashville.
  const T = V.parseBallots('42: Memphis > Nashville > Chattanooga > Knoxville\n26: Nashville > Chattanooga > Knoxville > Memphis\n15: Chattanooga > Knoxville > Nashville > Memphis\n17: Knoxville > Chattanooga > Nashville > Memphis');
  check('voting: plurality Memphis', V.plurality(T).winner === 'Memphis' && V.plurality(T).votes.Memphis === 42);
  const ir = V.irv(T);
  check('voting: IRV Knoxville in 3 rounds', ir.winner === 'Knoxville' && ir.rounds.length === 3 && ir.rounds[0].out === 'Chattanooga' && ir.rounds[1].out === 'Nashville' && ir.rounds[2].votes.Knoxville === 58);
  const bo = V.borda(T);
  check('voting: Borda Nashville 194', bo.winner === 'Nashville' && bo.points.Nashville === 194 && bo.points.Memphis === 126 && bo.points.Chattanooga === 173 && bo.points.Knoxville === 107);
  check('voting: Condorcet Nashville', V.condorcet(T).condorcetWinner === 'Nashville' && V.condorcet(T).d[1][0] === 58);
  const tr = V.twoRound(T);
  check('voting: two-round Memphis v Nashville', tr.rounds[1].votes.Nashville === 58 && tr.winner === 'Nashville');

  // Schulze's own 45-voter example: strongest paths make E the winner.
  const S = V.parseBallots('candidates: A,B,C,D,E\n5: A>C>B>E>D\n5: A>D>E>C>B\n8: B>E>D>A>C\n3: C>A>B>E>D\n7: C>A>E>B>D\n2: C>B>A>D>E\n7: D>C>E>B>A\n8: E>B>A>D>C');
  const sc = V.condorcet(S);
  check('voting: Schulze example winner E, no Condorcet winner', sc.condorcetWinner === null && sc.schulzeWinners.join() === 'E' && sc.d[0][1] === 20 && sc.p[0][1] === 28 && sc.p[4][3] === 31 && sc.p[4][0] === 25 && sc.schulzeOrder.join('') === 'EACBD');

  // Party lists: 8 seats, A 100 000, B 80 000, C 30 000, D 20 000.
  const P = V.parseParties('A 100000\nB 80000\nC 30000\nD 20000');
  const s = (m, th = 0) => Object.values(V.listSeats(P, 8, m, th).seats).join(',');
  check("voting: D'Hondt 4,3,1,0", s('dhondt') === '4,3,1,0');
  check('voting: Sainte-Laguë 3,3,1,1', s('sainte-lague') === '3,3,1,1');
  check('voting: Hare 3,3,1,1 and Droop 4,3,1,0', s('hare') === '3,3,1,1' && s('droop') === '4,3,1,0' && V.listSeats(P, 8, 'droop').quota === 25556);
  check('voting: 10 % threshold drops D', s('sainte-lague', 10) === '4,3,1,0' && V.listSeats(P, 8, 'sainte-lague', 10).eligible.length === 3);
  check('voting: Gallagher index', Math.abs(V.gallagher(P, { A: 4, B: 3, C: 1, D: 0 }) - 7.932) < 0.001);

  // The made-up example on the page: every method can pick someone different.
  const E = V.parseBallots('candidates: Ash, Birch, Cedar, Dune, Elm\n31: Ash > Dune > Elm\n24: Birch > Cedar > Elm\n17: Cedar | Birch > Elm > Dune\n12: Elm > Cedar > Birch\n9: Dune > Elm > Cedar\n7: Elm > Dune > Ash');
  check('voting: example parse', E.total === 100 && E.candidates.join() === 'Ash,Birch,Cedar,Dune,Elm' && E.ballots[2].approve === 1);
  check('voting: example winners', V.plurality(E).winner === 'Ash' && V.twoRound(E).winner === 'Birch' && V.irv(E).winner === 'Birch' && V.borda(E).winner === 'Elm' && V.condorcet(E).condorcetWinner === 'Elm' && V.approval(E, 2).winner === 'Cedar');
  const st = V.stv(E, 2);
  check('voting: example STV (quota 34, Birch and Elm)', st.quota === 34 && st.elected.join() === 'Birch,Elm' && st.stages.length === 4 && Math.abs(st.stages[3].votes.Elm - 35) < 1e-9 && st.stages[3].votes.Birch === 34);
  // Weighted inclusive Gregory by hand: Birch has 41, surplus 7, value 7/41 for all 41 ballots; 24 go to Elm (via Cedar), 17 to Elm.
  check('voting: transfer value 7/41', Math.abs(st.stages[3].transferValue - 7 / 41) < 1e-12);

  // Independent Python implementation (scratch voting_ref.py, exact fractions): 400 random elections with
  // 3 to 7 candidates, truncated ballots and approval marks matched on every method (ties skipped). Spot case:
  const R = V.parseBallots('candidates: A,B,C,D\n30: A>B\n25: B>C>D\n20: C>A\n15: D>C\n10: B');
  const rs = V.stv(R, 2);
  check('voting: STV spot case from the Python check', rs.quota === 34 && rs.elected.join() === 'B,C' && rs.stages.length === 3);


  // --- New with the article on a seven-post assembly bureau (Games 12(4): 92, doi 10.3390/g12040092).
  // A 128-seat house split 65 / 36 / 27, sharing out seven posts: every method in the tool agrees.
  const X = [{ name: 'A', votes: 65 }, { name: 'B', votes: 36 }, { name: 'C', votes: 27 }];
  const METHODS = ['dhondt', 'sainte-lague', 'modified-sainte-lague', 'hare', 'droop'];
  const vec = (parties, k, m) => parties.map((p) => V.listSeats(parties, k, m).seats[p.name]).join('/');
  check('voting: 65/36/27 over 7 posts is 4/2/1 under all five methods', METHODS.every((m) => vec(X, 7, m) === '4/2/1'));
  // Over three posts the methods part company: the divisor rules round the largest group up.
  check('voting: 65/36/27 over 3 posts is 2/1/0 by D’Hondt, modified Sainte-Lague and Droop',
    vec(X, 3, 'dhondt') === '2/1/0' && vec(X, 3, 'modified-sainte-lague') === '2/1/0' && vec(X, 3, 'droop') === '2/1/0');
  check('voting: 65/36/27 over 3 posts is 1/1/1 by Sainte-Lague and the Hare quota',
    vec(X, 3, 'sainte-lague') === '1/1/1' && vec(X, 3, 'hare') === '1/1/1');
  // Quotas are exact: Hare = 128/7, Droop = floor(128/8) + 1 = 17.
  h.rel('voting: Hare quota for 128 votes and 7 seats is 128/7', V.listSeats(X, 7, 'hare').quota, 128 / 7, 1e-15);
  h.near('voting: Droop quota for 128 votes and 7 seats is 17', V.listSeats(X, 7, 'droop').quota, 17, 0);

  // A 129-seat house split 93 / 36. Seven posts give 5/2, six give 5/1 by D'Hondt but 4/2 by the other family.
  const IX = [{ name: 'A', votes: 93 }, { name: 'B', votes: 36 }];
  check('voting: 93/36 over 7 posts is 5/2 under every method', METHODS.every((m) => vec(IX, 7, m) === '5/2'));
  check('voting: 93/36 over 6 posts is 5/1 by D’Hondt and Droop, 4/2 by the rest',
    vec(IX, 6, 'dhondt') === '5/1' && vec(IX, 6, 'droop') === '5/1'
    && vec(IX, 6, 'sainte-lague') === '4/2' && vec(IX, 6, 'hare') === '4/2' && vec(IX, 6, 'modified-sainte-lague') === '4/2');

  // With two parties the two deviations are equal and opposite, so the Gallagher index collapses to one
  // difference: |100*v1/V - 100*s1/S|. Pinned to that closed form, never to a printed decimal.
  const galTwo = (v1, v2, s1, s2) => Math.abs((100 * v1) / (v1 + v2) - (100 * s1) / (s1 + s2));
  for (const [s1, s2] of [[5, 2], [5, 1], [4, 2], [3, 0], [2, 1], [1, 0], [7, 3]]) {
    h.rel(`voting: Gallagher 93/36 at ${s1}/${s2} is the single deviation`,
      V.gallagher(IX, { A: s1, B: s2 }), galTwo(93, 36, s1, s2), 1e-12);
  }
  // And the three-party 2015 bureau: 4/2/1 of seven posts against 65/36/27 of 128.
  const g3 = Math.sqrt((((100 * 65) / 128 - (100 * 4) / 7) ** 2 + ((100 * 36) / 128 - (100 * 2) / 7) ** 2 + ((100 * 27) / 128 - 100 / 7) ** 2) / 2);
  h.rel('voting: Gallagher of 4/2/1 against 65/36/27 matches the least-squares form', V.gallagher(X, { A: 4, B: 2, C: 1 }), g3, 1e-12);
  // Over every way of splitting the posts, the methods' answer is the one that minimises the index.
  {
    const bestOf = (parties, k) => {
      let best = null;
      const walk = (i, left, acc) => {
        if (i === parties.length - 1) {
          const s = Object.fromEntries(parties.map((p, j) => [p.name, j === i ? left : acc[j]]));
          const g = V.gallagher(parties, s);
          if (!best || g < best.g - 1e-12) best = { g, s };
          return;
        }
        for (let n = 0; n <= left; n++) { acc[i] = n; walk(i + 1, left - n, acc); }
      };
      walk(0, k, []);
      return best;
    };
    const bX = bestOf(X, 7), bIX = bestOf(IX, 7);
    check('voting: 4/2/1 is the least disproportional split of 7 posts for 65/36/27', `${bX.s.A}/${bX.s.B}/${bX.s.C}` === '4/2/1');
    check('voting: 5/2 is the least disproportional split of 7 posts for 93/36', `${bIX.s.A}/${bIX.s.B}` === '5/2');
    h.rel('voting: and that optimum is what every method returns', bX.g, V.gallagher(X, V.listSeats(X, 7, 'dhondt').seats), 1e-12);
  }
  // The misallocation in units of posts, which is what a published absolute index rests on: 61/64 exactly.
  const mis = [65, 36, 27].reduce((s, v, i) => s + Math.abs([4, 2, 1][i] - (v / 128) * 7), 0);
  h.rel('voting: 65/36/27 at 4/2/1 misallocates 61/64 of a post', mis, 61 / 64, 1e-12);

  let bad = 0; try { V.parseBallots('3: A > A'); } catch { bad++; } try { V.parseBallots('A'); } catch { bad++; } try { V.stv(E, 5); } catch { bad++; }
  check('voting: bad input is refused', bad === 3);
};
