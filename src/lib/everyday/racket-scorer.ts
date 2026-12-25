// Racket-sport scoring rules as plain functions (no DOM). Tennis, badminton, table tennis, pickleball, squash.
// State is never changed in place: point() returns a new state, so the page can keep a history for undo.
export type Sport = 'tennis' | 'badminton' | 'tabletennis' | 'pickleball' | 'squash';
export type Side = 0 | 1;
export type Opts = {
  sport: Sport;
  bestOf: number; // sets (tennis) or games (the others): 1, 3 or 5
  doubles?: boolean; // pickleball: server number 1 or 2 per team
  rally?: boolean; // pickleball: rally scoring instead of side-out
  target?: number; // pickleball: 11, 15 or 21
  finalSetTiebreak?: boolean; // tennis: 7-point tie-break at 6-6 in the last set too (default true)
};
export type State = {
  opts: Opts;
  pts: [number, number]; // points in the current game (tennis: raw point count; tie-break: tie-break points)
  games: [number, number]; // tennis: games in the current set
  won: [number, number]; // sets (tennis) or games (others) won in the match
  tb: boolean; // tennis tie-break in progress
  gameServer: Side; // who serves first in the current game / tie-break (tennis, table tennis)
  server: Side; // who serves the next point
  srvNum: 1 | 2; // pickleball doubles server number
  fresh: boolean; // pickleball: no rally played yet in this game (start 0-0-2)
  done: string[]; // finished sets or games, e.g. "6-4"
  winner: -1 | Side;
  played: number; // points played in the whole match
};

const RACE: Record<string, { target: number; cap: number }> = {
  badminton: { target: 21, cap: 30 },
  tabletennis: { target: 11, cap: 0 },
  squash: { target: 11, cap: 0 },
  pickleball: { target: 11, cap: 0 },
};
export const raceRule = (o: Opts) => {
  const r = RACE[o.sport] ?? { target: 11, cap: 0 };
  return { target: o.sport === 'pickleball' && o.target ? o.target : r.target, cap: r.cap };
};

// A race game (everything except tennis) is over when someone has the target and leads by 2, or reaches the cap (badminton 30).
export const raceWon = (a: number, b: number, target: number, cap: number): -1 | Side => {
  const hi = Math.max(a, b), lead = Math.abs(a - b);
  if (hi >= target && (lead >= 2 || (cap > 0 && hi >= cap))) return a > b ? 0 : 1;
  return -1;
};

export const newMatch = (opts: Opts, first: Side = 0): State => ({
  opts, pts: [0, 0], games: [0, 0], won: [0, 0], tb: false, gameServer: first, server: first, srvNum: 2, fresh: true, done: [], winner: -1, played: 0,
});

const need = (o: Opts) => Math.ceil(o.bestOf / 2);
const other = (s: Side): Side => (s === 0 ? 1 : 0);

// Table tennis: 2 serves each, and from 10-10 every point.
export const ttServer = (first: Side, a: number, b: number): Side => {
  const t = a + b;
  return ((first + (t < 20 ? Math.floor(t / 2) : t - 10)) % 2) as Side;
};
// Tennis tie-break: first server serves 1 point, then 2 each.
export const tbServer = (first: Side, a: number, b: number): Side => ((first + Math.floor((a + b + 1) / 2)) % 2) as Side;

export const point = (s: State, who: Side): State => {
  if (s.winner >= 0) return s;
  const o = s.opts, n: State = { ...s, pts: [...s.pts] as [number, number], games: [...s.games] as [number, number], won: [...s.won] as [number, number], done: [...s.done], played: s.played + 1 };
  if (o.sport === 'tennis') return tennisPoint(n, who);
  const { target, cap } = raceRule(o);
  if (o.sport === 'pickleball' && !o.rally) {
    // Side-out scoring: only the serving side can score.
    if (who === n.server) n.pts[who]++;
    else if (o.doubles && n.srvNum === 1) n.srvNum = 2;
    else { n.server = who; n.srvNum = 1; }
    n.fresh = false;
  } else {
    n.pts[who]++;
    if (o.sport === 'tabletennis') n.server = ttServer(n.gameServer, n.pts[0], n.pts[1]);
    else n.server = who; // badminton, squash and pickleball rally: the rally winner serves
    n.fresh = false;
  }
  const w = raceWon(n.pts[0], n.pts[1], target, cap);
  if (w >= 0) {
    n.won[w]++; n.done.push(`${n.pts[0]}-${n.pts[1]}`);
    if (n.won[w] >= need(o)) { n.winner = w; return n; }
    n.pts = [0, 0]; n.fresh = true; n.srvNum = 2;
    // Next game: winner serves (badminton, squash); table tennis and pickleball swap the first server.
    n.gameServer = o.sport === 'badminton' || o.sport === 'squash' ? w : other(s.gameServer);
    n.server = n.gameServer;
  }
  return n;
};

const tennisPoint = (n: State, who: Side): State => {
  const o = n.opts;
  n.pts[who]++;
  const [a, b] = n.pts;
  let gameDone = false;
  if (n.tb) {
    gameDone = Math.max(a, b) >= 7 && Math.abs(a - b) >= 2;
    if (!gameDone) n.server = tbServer(n.gameServer, a, b);
  } else gameDone = Math.max(a, b) >= 4 && Math.abs(a - b) >= 2;
  if (!gameDone) return n;
  n.games[who]++;
  const tbScore = n.tb ? `${n.pts[0]}-${n.pts[1]}` : '';
  n.pts = [0, 0];
  const [ga, gb] = n.games;
  const setOver = n.tb || (Math.max(ga, gb) >= 6 && Math.abs(ga - gb) >= 2);
  // The player who served first in a tie-break receives first in the next game; otherwise the serve just swaps.
  n.gameServer = other(n.gameServer); n.server = n.gameServer; n.tb = false;
  if (setOver) {
    n.won[who]++;
    n.done.push(`${ga}-${gb}${tbScore ? `(${Math.min(...tbScore.split('-').map(Number))})` : ''}`);
    n.games = [0, 0];
    if (n.won[who] >= need(o)) n.winner = who;
    return n;
  }
  if (ga === 6 && gb === 6) {
    const last = n.won[0] + n.won[1] === o.bestOf - 1;
    if (!last || o.finalSetTiebreak !== false) { n.tb = true; n.server = n.gameServer; }
  }
  return n;
};

export const POINT_NAMES = ['0', '15', '30', '40'];
// Score said out loud for the current game.
export const gameScoreText = (s: State): [string, string] => {
  const [a, b] = s.pts;
  if (s.opts.sport !== 'tennis' || s.tb) return [String(a), String(b)];
  if (a >= 3 && b >= 3) return a === b ? ['40', '40'] : a > b ? ['Ad', '40'] : ['40', 'Ad'];
  return [POINT_NAMES[Math.min(a, 3)], POINT_NAMES[Math.min(b, 3)]];
};
export const deuceText = (s: State) => {
  if (s.opts.sport !== 'tennis' || s.tb) return '';
  const [a, b] = s.pts;
  if (a >= 3 && b >= 3) return a === b ? 'Deuce' : `Advantage player ${a > b ? 'A' : 'B'}`;
  return '';
};
// Pickleball side-out call: server's score, receiver's score, server number (doubles).
export const pickleCall = (s: State) => {
  const sv = s.pts[s.server], rc = s.pts[other(s.server)];
  return s.opts.doubles ? `${sv}-${rc}-${s.srvNum}` : `${sv}-${rc}`;
};

export const SPORTS: Record<Sport, { name: string; unit: string; blurb: string }> = {
  tennis: { name: 'Tennis', unit: 'set', blurb: 'Points go 0, 15, 30, 40, then game; at 40-40 (deuce) a player needs two clear points. A set is first to 6 games by 2; at 6-6 a 7-point tie-break (win by 2) decides it.' },
  badminton: { name: 'Badminton', unit: 'game', blurb: 'Every rally scores. A game is first to 21 with a 2-point lead; at 29-29 the next point wins, so 30 is the most.' },
  tabletennis: { name: 'Table tennis', unit: 'game', blurb: 'A game is first to 11 with a 2-point lead. Serve changes every 2 points, and from 10-10 after every point.' },
  pickleball: { name: 'Pickleball', unit: 'game', blurb: 'Side-out scoring: only the serving side scores. A game is first to 11 with a 2-point lead. Doubles teams start 0-0-2 and each of the two players serves before a side-out.' },
  squash: { name: 'Squash', unit: 'game', blurb: 'Point-a-rally scoring to 11 with a 2-point lead; whoever wins the rally serves next.' },
};
