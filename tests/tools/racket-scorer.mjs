// #T1562 Racket scorer
import { newMatch, point, gameScoreText, deuceText, pickleCall, ttServer, raceWon } from '../../src/lib/everyday/racket-scorer.ts';
export const path = '/everyday/racket-scorer/';
const run = (o, seq, first = 0) => seq.reduce((s, w) => point(s, w), newMatch(o, first));
const rep = (w, n) => Array(n).fill(w);
export default async ({ page, check, BASE }) => {
  // ---- Rules in the pure lib
  const T = { sport: 'tennis', bestOf: 3 };
  let s = run(T, [0, 0, 0, 1, 1, 1]);
  check(gameScoreText(s).join('-') === '40-40' && deuceText(s) === 'Deuce', 'racket-scorer: tennis 40-40 is deuce');
  s = point(s, 0); check(gameScoreText(s).join('-') === 'Ad-40' && s.games[0] === 0, 'racket-scorer: tennis advantage');
  s = point(s, 1); check(deuceText(s) === 'Deuce', 'racket-scorer: tennis advantage lost goes back to deuce');
  s = run(T, [...rep(0, 4)]); check(s.games[0] === 1 && s.server === 1, 'racket-scorer: tennis game won, serve changes');
  // 6-6 in games: tie-break; 7-6 wins the set
  const game = (w) => rep(w, 4);
  let seq = []; for (let i = 0; i < 5; i++) seq.push(...game(0), ...game(1)); seq.push(...game(0), ...game(1));
  s = run(T, seq); check(s.games[0] === 6 && s.games[1] === 6 && s.tb, 'racket-scorer: tennis 6-6 starts a tie-break');
  const first = s.server;
  s = point(s, 0); check(s.server !== first, 'racket-scorer: tie-break serve changes after the first point');
  s = point(s, 0); check(s.server !== first, 'racket-scorer: tie-break second server serves two points');
  s = point(s, 0); check(s.server === first, 'racket-scorer: tie-break back to first server after 3 points');
  s = run(T, [...seq, ...rep(0, 6), ...rep(1, 6)]);
  check(s.tb && s.pts[0] === 6 && s.pts[1] === 6, 'racket-scorer: tie-break 6-6 goes on');
  s = run(T, [...seq, ...rep(0, 6), ...rep(1, 6), 0, 0]);
  check(!s.tb && s.won[0] === 1 && s.done[0] === '7-6(6)' && s.games[0] === 0, 'racket-scorer: tie-break won 8-6, set 7-6');
  s = run({ sport: 'tennis', bestOf: 1 }, [...game(0), ...game(0), ...game(0), ...game(0), ...game(0), ...game(1), ...game(0)]);
  check(s.winner === 0 && s.done[0] === '6-1', 'racket-scorer: tennis set 6-1 ends a one-set match');
  s = run(T, [...game(0), ...game(0), ...game(0), ...game(0), ...game(1), ...game(1), ...game(1), ...game(1), ...game(0), ...game(1)]);
  check(s.won[0] === 0 && s.games[0] === 5 && s.games[1] === 5, 'racket-scorer: tennis 5-5 is not a set');
  // Badminton
  const B = { sport: 'badminton', bestOf: 3 };
  s = run(B, rep(0, 21)); check(s.won[0] === 1 && s.pts[0] === 0, 'racket-scorer: badminton 21-0 wins a game');
  s = run(B, [...rep(0, 20), ...rep(1, 20)]); check(s.won[0] === 0 && s.pts[0] === 20, 'racket-scorer: badminton 20-20 plays on');
  s = run(B, [...rep(0, 20), ...rep(1, 20), 0]); check(s.won[0] === 0, 'racket-scorer: badminton 21-20 is not over');
  s = run(B, [...rep(0, 20), ...rep(1, 20), 0, 0]); check(s.won[0] === 1 && s.done[0] === '22-20', 'racket-scorer: badminton wins by 2 (22-20)');
  const to2929 = []; for (let i = 0; i < 29; i++) to2929.push(0, 1);
  s = run(B, to2929); check(s.won[0] + s.won[1] === 0 && s.pts[0] === 29 && s.pts[1] === 29, 'racket-scorer: badminton 29-29 plays on');
  s = run(B, [...to2929, 1]); check(s.won[1] === 1 && s.done[0] === '29-30', 'racket-scorer: badminton cap, 30-29 wins');
  check(s.server === 0 || s.server === 1, 'racket-scorer: badminton winner serves first next game');
  check(raceWon(30, 28, 21, 30) === 0 && raceWon(20, 19, 21, 30) === -1, 'racket-scorer: raceWon helper');
  // Table tennis
  const TT = { sport: 'tabletennis', bestOf: 5 };
  check([0, 1, 2, 3, 4, 5].map((n) => ttServer(0, n, 0)).join('') === '001100', 'racket-scorer: table tennis serve changes every 2 points');
  check([20, 21, 22, 23].map((t) => ttServer(0, t, 0)).join('') === '0101' && ttServer(0, 10, 9) === ttServer(0, 9, 10), 'racket-scorer: table tennis alternates every point from 10-10');
  s = run(TT, rep(0, 11)); check(s.won[0] === 1 && s.gameServer === 1, 'racket-scorer: table tennis 11-0 wins; other player serves first next game');
  s = run(TT, [...rep(0, 10), ...rep(1, 10), 0]); check(s.won[0] === 0 && s.pts[0] === 11, 'racket-scorer: table tennis 11-10 is not over');
  s = run(TT, [...rep(0, 10), ...rep(1, 10), 0, 0]); check(s.won[0] === 1 && s.done[0] === '12-10', 'racket-scorer: table tennis 12-10 wins by 2');
  s = run(TT, [...rep(0, 10), ...rep(1, 10)]); check(s.server === 0, 'racket-scorer: table tennis server at 10-10 (20 points) is the first server');
  // Squash
  const SQ = { sport: 'squash', bestOf: 5 };
  s = run(SQ, [...rep(0, 10), ...rep(1, 10), 1]); check(s.won[1] === 0, 'racket-scorer: squash 10-11 is not over (needs 2 clear)');
  s = run(SQ, [...rep(0, 10), ...rep(1, 10), 1, 1]); check(s.won[1] === 1 && s.done[0] === '10-12', 'racket-scorer: squash 12-10 wins');
  s = run(SQ, [1, 0]); check(s.server === 0, 'racket-scorer: squash rally winner serves');
  // Pickleball side-out
  const PD = { sport: 'pickleball', bestOf: 1, doubles: true };
  s = newMatch(PD); check(pickleCall(s) === '0-0-2', 'racket-scorer: pickleball starts 0-0-2');
  s = point(s, 1); check(s.server === 1 && s.srvNum === 1 && s.pts.join() === '0,0' && pickleCall(s) === '0-0-1', 'racket-scorer: pickleball first server loses, side out to 0-0-1 (receiver scores nothing)');
  s = point(s, 1); check(pickleCall(s) === '1-0-1', 'racket-scorer: pickleball serving team scores');
  s = point(s, 0); check(s.server === 1 && s.srvNum === 2 && pickleCall(s) === '1-0-2', 'racket-scorer: pickleball server 1 loses, server 2 serves');
  s = point(s, 0); check(s.server === 0 && s.srvNum === 1 && pickleCall(s) === '0-1-1', 'racket-scorer: pickleball server 2 loses, side out');
  s = run(PD, [1, ...rep(1, 11)]); check(s.winner === 1 && s.pts[1] === 11, 'racket-scorer: pickleball serving team reaches 11');
  s = run(PD, [1, ...rep(1, 10), 0, 0, 0, 1]); check(s.winner < 0 && s.pts[1] === 10, 'racket-scorer: pickleball 10 points, no win yet');
  s = run({ sport: 'pickleball', bestOf: 1, rally: true }, [...rep(0, 10), ...rep(1, 10), 0, 0]);
  check(s.winner === 0 && s.done[0] === '12-10', 'racket-scorer: pickleball rally scoring, 12-10 wins by 2');
  s = run({ sport: 'pickleball', bestOf: 1, doubles: false }, [1, 1]); check(s.server === 1 && pickleCall(s) === '1-0', 'racket-scorer: pickleball singles call has two numbers');
  // ---- The page
  await page.goto(`${BASE}/everyday/racket-scorer/`); await page.waitForTimeout(400);
  const big = async (i) => (await page.locator('.rs .rs-big').nth(i).textContent()).trim();
  check((await big(0)) === '0' && (await page.textContent('.rs .rs-rule')).includes('tie-break'), 'racket-scorer: tennis page loads with the rules line');
  for (let i = 0; i < 2; i++) await page.click('.rs .rs-pa');
  check((await big(0)) === '30' && (await big(1)) === '0', 'racket-scorer: two clicks give 30-0');
  await page.click('.rs .rs-undo'); check((await big(0)) === '15', 'racket-scorer: undo takes a point back');
  await page.selectOption('.rs .rs-sport', 'badminton');
  for (let i = 0; i < 21; i++) await page.click('.rs .rs-pa');
  check((await page.textContent('.rs .rs-sub >> nth=0')).includes('Games 1'), 'racket-scorer: badminton game won on the page');
  await page.selectOption('.rs .rs-sport', 'pickleball');
  check(await page.isVisible('.rs .rs-dbl') && (await page.textContent('.rs .rs-say')).includes('0-0-2'), 'racket-scorer: pickleball shows the 0-0-2 call');
  await page.selectOption('.rs .rs-sport', 'tennis');
  check(!(await page.isVisible('.rs .rs-dbl')), 'racket-scorer: doubles box hidden for tennis');
};
