// #813 protocol timer: durations, step lists, and timers kept by timestamps.
// PY_RUNS: 30 of 120 random runs (pause, resume, next, restart, add and take away time, looks) from an independent
// Python model that counts down every 10 ms; this library only reads the clock when something happens, as a
// sleeping background tab would. All 120 matched (230 alarms, 616 looks); see the worker notes.
import * as P from '../../src/lib/sci/protocol.ts';
import { rcf, rpmFor, RCF_CONST } from '../../src/lib/sci/centrifuge.ts';

const PY_RUNS = [{"dur":[18],"auto":true,"plan":[[12000,"next"],[26000,"next"],[30300,"look"]],"events":[],"looks":[[30300,0,6000,false,true,false]]},{"dur":[19],"auto":true,"plan":[[31720,"sub"],[35840,"look"],[42410,"restart"],[49350,"add"]],"events":[[19000,0]],"looks":[[35840,0,0,false,true,false]]},{"dur":[13,29,23,3],"auto":false,"plan":[[76670,"restart"],[82580,"add"],[94240,"pause"],[102140,"resume"],[107480,"pause"],[118430,"next"],[120130,"pause"],[126560,"next"],[130360,"look"],[148280,"resume"]],"events":[[13000,0],[102570,0]],"looks":[[130360,2,23000,false,false,true]]},{"dur":[1,28],"auto":true,"plan":[[11860,"look"],[17970,"look"],[20600,"next"],[29800,"next"],[34290,"pause"],[69220,"restart"]],"events":[[1000,0]],"looks":[[11860,1,17140,false,false,false],[17970,1,11030,false,false,false]]},{"dur":[30],"auto":true,"plan":[[4320,"pause"],[4470,"restart"],[30670,"restart"],[33010,"next"],[37200,"sub"],[38110,"next"],[39560,"look"],[44230,"look"],[50500,"resume"],[72020,"sub"]],"events":[],"looks":[[39560,0,30000,false,true,false],[44230,0,30000,false,true,false]]},{"dur":[9,9],"auto":false,"plan":[[4840,"resume"],[16890,"look"],[24060,"look"],[27820,"add"],[28920,"sub"],[29910,"look"],[34930,"look"],[39230,"restart"],[43890,"restart"],[44930,"pause"],[50220,"restart"]],"events":[[9000,0],[29920,0]],"looks":[[16890,0,0,true,false,false],[24060,0,0,true,false,false],[29910,0,10,false,false,false],[34930,0,0,true,false,false]]},{"dur":[30,18,5,11],"auto":false,"plan":[[7220,"resume"],[142520,"look"],[143570,"restart"],[144040,"resume"]],"events":[[30000,0]],"looks":[[142520,0,0,true,false,false]]},{"dur":[15,24],"auto":false,"plan":[[1080,"sub"],[57220,"look"],[60380,"resume"]],"events":[[10000,0]],"looks":[[57220,0,0,true,false,false]]},{"dur":[4,14,6,22,1],"auto":false,"plan":[[3040,"resume"],[8180,"resume"],[17040,"look"],[21710,"pause"],[34780,"add"],[36710,"look"],[45630,"next"],[56430,"next"],[82180,"restart"],[85860,"next"],[110850,"next"]],"events":[[4000,0],[39780,0],[62430,2],[107860,3],[111850,4]],"looks":[[17040,0,0,true,false,false],[36710,0,3070,false,false,false]]},{"dur":[18],"auto":false,"plan":[[14320,"restart"],[21790,"look"],[35990,"look"],[46750,"look"]],"events":[[32320,0]],"looks":[[21790,0,10530,false,false,false],[35990,0,0,false,true,false],[46750,0,0,false,true,false]]},{"dur":[4],"auto":false,"plan":[[2410,"look"],[7060,"look"],[10030,"sub"],[17030,"look"],[22700,"pause"]],"events":[[4000,0]],"looks":[[2410,0,1590,false,false,false],[7060,0,0,false,true,false],[17030,0,0,false,true,false]]},{"dur":[12,17],"auto":false,"plan":[[5820,"look"],[53010,"look"],[60300,"resume"],[75540,"look"]],"events":[[12000,0]],"looks":[[5820,0,6180,false,false,false],[53010,0,0,true,false,false],[75540,0,0,true,false,false]]},{"dur":[9],"auto":true,"plan":[[3290,"pause"],[4920,"look"],[7720,"restart"],[12940,"pause"],[13390,"look"],[21320,"pause"],[22660,"add"],[27640,"look"],[28150,"add"],[30160,"pause"]],"events":[],"looks":[[4920,0,5710,false,false,true],[13390,0,9000,false,false,true],[27640,0,14000,false,false,true]]},{"dur":[26,5],"auto":true,"plan":[[560,"next"],[4690,"pause"],[5850,"look"],[17650,"add"],[30820,"restart"],[31780,"look"],[38320,"add"],[48200,"next"],[52550,"next"],[67720,"look"],[79080,"look"]],"events":[],"looks":[[5850,1,870,false,false,true],[31780,1,10000,false,false,true],[67720,1,15000,false,true,false],[79080,1,15000,false,true,false]]},{"dur":[26,21],"auto":true,"plan":[[1740,"resume"],[19130,"sub"],[36790,"sub"],[61290,"look"],[64510,"restart"],[69550,"next"],[70630,"look"],[73150,"next"],[73440,"sub"],[74300,"resume"],[93560,"pause"]],"events":[[21000,0],[37790,1]],"looks":[[61290,1,0,false,true,false],[70630,1,0,false,true,false]]},{"dur":[17,8,27,2,22],"auto":false,"plan":[[25380,"next"],[47280,"restart"],[59510,"add"],[65360,"look"],[72530,"next"],[85820,"look"],[86720,"restart"],[117490,"add"],[131340,"add"],[156050,"look"],[159750,"resume"]],"events":[[17000,0],[33380,1],[55280,1],[64510,1],[113720,2],[122490,2],[136340,2]],"looks":[[65360,1,0,true,false,false],[85820,2,13710,false,false,false],[156050,2,0,true,false,false]]},{"dur":[21,26,1],"auto":false,"plan":[[5480,"restart"],[51820,"look"],[69280,"look"],[72490,"look"],[73010,"next"],[73680,"restart"],[81460,"restart"],[90700,"resume"],[95430,"resume"]],"events":[[26480,0],[107460,1]],"looks":[[51820,0,0,true,false,false],[69280,0,0,true,false,false],[72490,0,0,true,false,false]]},{"dur":[7,2,25,7],"auto":false,"plan":[[13270,"pause"],[60550,"pause"],[87910,"look"],[93370,"add"]],"events":[[7000,0],[98370,0]],"looks":[[87910,0,0,true,false,false]]},{"dur":[11],"auto":false,"plan":[[780,"look"],[5710,"restart"],[21400,"next"],[21540,"next"],[26850,"sub"],[28520,"look"],[34420,"look"],[35520,"resume"],[39820,"look"],[39900,"restart"]],"events":[[16710,0]],"looks":[[780,0,10220,false,false,false],[28520,0,0,false,true,false],[34420,0,0,false,true,false],[39820,0,0,false,true,false]]},{"dur":[9],"auto":false,"plan":[[5400,"sub"],[12220,"look"],[13560,"look"],[19120,"sub"],[20580,"look"],[21930,"look"],[22530,"resume"],[24990,"look"],[33550,"look"]],"events":[[6400,0]],"looks":[[12220,0,0,false,true,false],[13560,0,0,false,true,false],[20580,0,0,false,true,false],[21930,0,0,false,true,false],[24990,0,0,false,true,false],[33550,0,0,false,true,false]]},{"dur":[11,23,14,24],"auto":true,"plan":[[31530,"add"],[33940,"pause"],[40710,"restart"],[50230,"sub"],[64620,"pause"],[65800,"resume"],[70880,"next"],[73410,"look"],[91250,"add"],[97410,"look"]],"events":[[11000,0],[84880,2],[113880,3]],"looks":[[73410,2,11470,false,false,false],[97410,3,16470,false,false,false]]},{"dur":[20,3,13],"auto":true,"plan":[[2490,"look"],[9000,"add"],[30290,"restart"],[37370,"restart"],[49790,"look"],[52960,"add"],[57350,"add"],[67100,"add"],[74930,"sub"]],"events":[[25000,0],[28000,1],[50370,2]],"looks":[[2490,0,17510,false,false,false],[49790,2,580,false,false,false]]},{"dur":[15,1],"auto":true,"plan":[[9130,"look"],[13090,"look"],[15520,"add"],[15660,"look"],[21570,"resume"],[26510,"look"],[26780,"restart"],[27840,"sub"],[30840,"add"],[34430,"look"],[41500,"look"],[43960,"look"]],"events":[[15000,0],[21000,1]],"looks":[[9130,0,5870,false,false,false],[13090,0,1910,false,false,false],[15660,1,5340,false,false,false],[26510,1,0,false,true,false],[34430,1,0,false,true,false],[41500,1,0,false,true,false],[43960,1,0,false,true,false]]},{"dur":[22,13],"auto":false,"plan":[[15140,"sub"],[21040,"restart"],[23130,"sub"],[23190,"resume"],[43890,"look"],[46230,"sub"],[47180,"look"],[59080,"resume"]],"events":[[17000,0],[33040,0]],"looks":[[43890,0,0,true,false,false],[47180,0,0,true,false,false]]},{"dur":[17,14,18],"auto":true,"plan":[[6880,"look"],[20570,"next"],[21910,"look"],[31570,"look"],[82360,"resume"],[87400,"restart"],[92770,"next"],[95730,"look"],[99540,"resume"],[109880,"restart"],[117520,"restart"]],"events":[[17000,0],[38570,2]],"looks":[[6880,0,10120,false,false,false],[21910,2,16660,false,false,false],[31570,2,7000,false,false,false],[95730,2,0,false,true,false]]},{"dur":[5,27,25,22,29],"auto":false,"plan":[[83690,"resume"],[92380,"pause"],[117880,"next"],[128770,"next"],[156970,"next"],[204440,"resume"],[229610,"look"]],"events":[[5000,0],[153770,2],[178970,3]],"looks":[[229610,3,0,true,false,false]]},{"dur":[4,3,1,8,18],"auto":false,"plan":[[1520,"add"],[30540,"restart"],[36830,"resume"],[45650,"pause"],[50980,"pause"],[86090,"add"]],"events":[[9000,0],[39540,0]],"looks":[]},{"dur":[18],"auto":true,"plan":[[14940,"add"],[15390,"look"],[27790,"restart"]],"events":[[23000,0]],"looks":[[15390,0,7610,false,false,false]]},{"dur":[28,20,6],"auto":true,"plan":[[33400,"sub"],[36030,"next"],[37460,"add"],[46390,"look"],[61620,"look"],[102720,"add"],[109060,"look"]],"events":[[28000,0],[47030,2]],"looks":[[46390,2,640,false,false,false],[61620,2,0,false,true,false],[109060,2,0,false,true,false]]},{"dur":[22,30,19,3],"auto":true,"plan":[[34530,"look"],[51790,"restart"],[71690,"sub"],[89180,"resume"],[114310,"restart"],[116870,"resume"],[126850,"add"],[130520,"restart"],[162190,"add"]],"events":[[22000,0],[76790,1],[95790,2],[98790,3]],"looks":[[34530,1,17470,false,false,false]]}];

export default async (check, h) => {
  const replay = (s) => {
    let r = P.start({ name: 'x', steps: s.dur.map((sec, i) => ({ name: 's' + i, sec })), auto: s.auto }, 0, 'r');
    const ev = [], looks = [];
    const up = (t) => { const a = P.advance(r, t); r = a.run; for (const e of a.events) ev.push([e.at, e.idx]); };
    for (const [t, a] of s.plan) {
      up(t - 1); // the Python model applies an action before the 10 ms tick that would fire an alarm at t
      if (a === 'look') { const v = P.view(r, t); looks.push([t, r.idx, r.waiting || r.done ? null : Math.round(v.left * 1000), r.waiting, r.done, r.paused !== null]); }
      else if (a === 'pause') r = P.pause(r, t);
      else if (a === 'resume') r = P.resume(r, t);
      else if (a === 'next') r = P.next(r, t);
      else if (a === 'restart') r = P.restartStep(r, t);
      else if (a === 'add') r = P.addTime(r, 5, t);
      else if (a === 'sub') r = P.addTime(r, -5, t);
    }
    up(s.dur.reduce((a, b) => a + b, 0) * 2000 + 20000);
    const py = s.looks.map((l) => [l[0], l[1], l[3] || l[4] ? null : l[2], l[3], l[4], l[5]]);
    return JSON.stringify(ev) === JSON.stringify(s.events) && JSON.stringify(looks) === JSON.stringify(py);
  };
  check('protocol: ' + PY_RUNS.length + ' random runs give the same alarms and countdowns as a 10 ms Python model', PY_RUNS.every(replay));
  check('protocol: durations as people write them', [['5', 300], ['5 min', 300], ['90 s', 90], ['1.5 h', 5400], ['1 h 30 min', 5400], ['2h30m', 9000], ['1:30', 90], ['1:30:00', 5400], ['45 seconds', 45], ['1 day', 86400], ['0,5', 30]].every(([s, v]) => P.parseDuration(s) === v));
  check('protocol: unreadable durations', ['', 'overnight', '5 parsecs', '1:75', 'min 5', '5 min later'].every((s) => Number.isNaN(P.parseDuration(s))));
  check('protocol: clock and words', P.clock(300) === '5:00' && P.clock(3723) === '1:02:03' && P.clock(0.2) === '0:01' && P.clock(0) === '0:00' && P.clock(-3) === '0:00' && P.words(5400) === '1 h 30 min' && P.words(45) === '45 s' && P.words(0) === '0 s');
  { const r = P.parseSteps('# my blot\nBlock, 1 h\nWash 1 | 5:00\nPrimary antibody, overnight\nRinse\t30 s\n\nZero, 0'); check('protocol: steps from text, with line errors', r.steps.length === 3 && r.steps[0].sec === 3600 && r.steps[1].name === 'Wash 1' && r.steps[1].sec === 300 && r.steps[2].sec === 30 && r.errors.length === 2 && r.errors[0].startsWith('Line 4') && r.errors[1].startsWith('Line 7')); }
  check('protocol: steps text round trip', (() => { const s = P.EXAMPLES[0].steps; const b = P.parseSteps(P.stepsText(s)); return b.errors.length === 0 && JSON.stringify(b.steps) === JSON.stringify(s); })());
  // A tab asleep for an hour: every alarm falls due with its own time.
  const p = { name: 'Stain', steps: [{ name: 'Fix', sec: 900 }, { name: 'Stain', sec: 1800 }, { name: 'Destain', sec: 1200 }], auto: true };
  let r = P.start(p, 1_000_000, 'a');
  { const a = P.advance(r, 1_000_000 + 7_200_000); check('protocol: after a two-hour sleep, all three alarms at 15, 45 and 65 min', a.events.map((e) => (e.at - 1_000_000) / 60000).join() === '15,45,65' && a.run.done && a.events[2].kind === 'end' && a.events[0].next === 'Stain'); }
  { const v = P.view(P.advance(r, 1_000_000 + 1_000_000).run, 1_000_000 + 1_000_000); check('protocol: view in the second step', v.idx === 1 && Math.abs(v.left - (2700 - 1000)) < 1e-9 && Math.abs(v.runLeft - 2900) < 1e-9 && v.finishAt === 1_000_000 + 3_900_000); }
  r = P.pause(r, 1_000_000 + 600_000); r = P.resume(r, 1_000_000 + 900_000);
  check('protocol: a 5 min pause moves every alarm by 5 min', P.advance(r, 1e10).events.map((e) => (e.at - 1_000_000) / 60000).join() === '20,50,70');
  // Waiting mode.
  let w = P.start({ ...p, auto: false }, 0, 'w');
  w = P.advance(w, 1_000_000).run;
  check('protocol: without auto-advance it waits and counts the time over', w.waiting && w.idx === 0 && P.view(w, 1_000_000).over === 100 && P.view(w, 1_000_000).finishAt === null);
  w = P.next(w, 1_000_000);
  check('protocol: next step starts when you say', !w.waiting && w.idx === 1 && P.advance(w, 1_000_000 + 1_799_999).events.length === 0 && P.advance(w, 1_000_000 + 1_800_000).events.length === 1);
  check('protocol: add time to a waiting step counts from now', (() => { const x = P.addTime(P.advance(P.start(p, 0, 'x'), 1e9).run, 60, 0); return x.done; })() && (() => { let x = P.advance(P.start({ ...p, auto: false }, 0, 'x'), 950_000).run; x = P.addTime(x, 60, 950_000); return !x.waiting && Math.abs(P.view(x, 950_000).left - 60) < 1e-9 && x.steps[0].sec === 960; })());
  check('protocol: taking away time never ends the step at once', (() => { const x = P.addTime(P.start(p, 0, 'x'), -10_000, 600_000); return x.steps[0].sec === 601 && !P.advance(x, 600_000).run.waiting; })());
  check('protocol: next on the last step ends the run', (() => { let x = P.start({ name: 'one', steps: [{ name: 'A', sec: 10 }], auto: true }, 0, 'x'); x = P.next(x, 3000); return x.done && x.endedAt === 3000 && P.view(x, 9999).left === 0; })());
  check('protocol: JSON round trip, bad files refused', P.fromJson(P.toJson(P.EXAMPLES)).every((x, i) => x.id === P.EXAMPLES[i].id && x.name === P.EXAMPLES[i].name && x.auto === P.EXAMPLES[i].auto && JSON.stringify(x.steps) === JSON.stringify(P.EXAMPLES[i].steps)) && (() => { try { P.fromJson('{"protocols":[{"name":"x","steps":[]}]}'); return false; } catch (e) { return e.message.includes('No protocols'); } })() && (() => { try { P.fromJson('{}'); return false; } catch (e) { return e.message.includes('no list'); } })());

  // ---------------------------------------------------------------------------
  // New with /blog/discoveries/malaria-ev-protocol-named-waits-and-rotor-radii/: the published timings and
  // rotor speeds of Opadokun T, Rohrbach P (2024), Methods and Protocols 7(6): 92, doi:10.3390/mps7060092
  // (CC BY 4.0). The centrifuge checks live here because this article leads with the timer.
  // ---------------------------------------------------------------------------
  const EV_SINGLE = [['5 min', 300], ['10 min', 600], ['15 min', 900], ['20 min', 1200], ['30 s', 30], ['1 h', 3600], ['2 h', 7200], ['1.5 h', 5400]];
  const EV_RANGE = ['30-40 min', '3-5 min', '8-10 min', '20-40 min', '1.5-2.5 h', '24-48 h', 'overnight', '~1 h 30 min'];
  check('protocol: the paper’s eight single-valued time phrases parse to the right seconds', EV_SINGLE.every(([t, s]) => P.parseDuration(t) === s));
  check('protocol: all eight of the paper’s range phrases, and "overnight", are refused', EV_RANGE.every((t) => !Number.isFinite(P.parseDuration(t))));
  // The 24 waits the paper gives as a single number, in the seven sections that have no ranges.
  const EV_STEPS = [
    ['3.1.1 wash spin', '10 min'], ['3.1.1 wash spin', '10 min'], ['3.1.1 wash spin', '10 min'],
    ['3.1.2 rest after thawing', '5 min'], ['3.1.2 wash spin', '5 min'], ['3.1.2 wash spin', '5 min'],
    ['3.1.4 pre-spin', '5 min'], ['3.1.4 vortex', '30 s'], ['3.1.4 sorbitol lysis', '10 min'], ['3.1.4 vortex', '10 s'], ['3.1.4 wash spin', '5 min'],
    ['3.1.5 pre-spin', '5 min'], ['3.1.5 Percoll gradient', '15 min'], ['3.1.5 wash spin', '5 min'],
    ['3.2 harvest spin', '5 min'], ['3.2 hold at 4 C', '30 min'], ['3.2 clear dead cells', '15 min'], ['3.2 clear debris', '20 min'],
    ['3.3.1 pellet 1 spin', '1 h'], ['3.3.1 pellet 1 wash', '1 h'], ['3.3.1 pellet 1 concentration', '1 h'],
    ['3.4.2 red cell wash', '10 min'], ['3.4.2 ghost membrane spin', '15 min'], ['3.4.2 cytosol spin', '15 min'],
  ];
  const evParsed = P.parseSteps(EV_STEPS.map(([n, t]) => `${n}, ${t}`).join('\n'));
  check('protocol: the paper’s 24 single-valued waits parse with no errors', evParsed.steps.length === 24 && evParsed.errors.length === 0);
  h.near('protocol: those 24 waits total 22,840 s', P.total(evParsed.steps), 22840, 0);
  const evRangeParsed = P.parseSteps(['Vivacell concentration, 30-40 min', 'Saponin on ice, 3-5 min', 'Giemsa staining, 8-10 min', 'Gel run, 20-40 min', 'Lysis on ice, 15-20 min', 'Methanol fixing, 3-5 s'].join('\n'));
  check('protocol: all six ranged waits are rejected, each with a line number', evRangeParsed.steps.length === 0 && evRangeParsed.errors.length === 6 && evRangeParsed.errors[0].startsWith('Line 1'));
  // The long day: pellet 1 then pellet 2 at the fast end of every range, started at 09:00.
  const EV_DAY = [['Pellet 1 spin', 3600], ['Pellet 1 wash', 3600], ['Pellet 1 concentration', 3600], ['Vivacell concentration', 1800], ['Pellet 2 spin', 7200], ['Pellet 2 wash', 5400], ['Pellet 2 concentration', 3600]].map(([name, sec]) => ({ name, sec }));
  h.near('protocol: the two pellet sections are exactly 8 h of named waiting', P.total(EV_DAY), 8 * 3600, 0);
  const evT0 = Date.UTC(2026, 11, 8, 9, 0, 0);
  const evRun = P.start({ name: 'Pellet 1 and 2', steps: EV_DAY, auto: true }, evT0, 'ev');
  const evView = P.view(evRun, evT0);
  check('protocol: the run shows 8:00:00 left and finishes at 17:00 UTC', P.clock(evView.runLeft) === '8:00:00' && new Date(evView.finishAt).toISOString().slice(11, 16) === '17:00');
  h.near('protocol: two hours in, 6 h is left', P.view(P.advance(evRun, evT0 + 7200e3).run, evT0 + 7200e3).runLeft + 7200, 8 * 3600, 1e-9);
  check('protocol: the first three alarms are an hour apart', P.advance(evRun, evT0 + 24 * 3600e3).events.slice(0, 3).map((e) => new Date(e.at).toISOString().slice(11, 16)).join(',') === '10:00,11:00,12:00');
  // The twelve stated "Time to Complete" lines, in minutes, as low and high ends.
  const EV_SECTIONS = [[60, 60], [60, 60], [30, 30], [40, 40], [90, 90], [120, 120], [300, 360], [420, 540], [60, 60], [120, 120], [60, 60], [90, 150]];
  h.near('protocol: the twelve stated section times total 1,450 min at the fast end', EV_SECTIONS.reduce((a, s) => a + s[0], 0), 1450, 0);
  h.near('protocol: and 1,690 min at the slow end', EV_SECTIONS.reduce((a, s) => a + s[1], 0), 1690, 0);
  // Rotor radii implied by the paper's printed force-and-speed pairs (Centrifuge calculator maths).
  h.rel('centrifuge: the RCF constant is the textbook 1.118e-5 per cm per rpm squared', RCF_CONST, 1.118e-5, 3e-4);
  h.near('centrifuge: 10,000 g at 9,000 rpm implies a 110.40 mm radius (JA-25.50)', (10 * 10000) / rcf(9000, 1), 110.402, 0.002);
  h.near('centrifuge: 10,000 g at 14,000 rpm implies a 45.63 mm radius (TLA100.3)', (10 * 10000) / rcf(14000, 1), 45.625, 0.002);
  h.near('centrifuge: 100,000 g at 24,000 rpm implies a 155.25 mm radius (SW-28)', (10 * 100000) / rcf(24000, 1), 155.253, 0.002);
  h.near('centrifuge: 100,000 g at 45,000 rpm implies a 44.16 mm radius (TLA100.3 again)', (10 * 100000) / rcf(45000, 1), 44.161, 0.002);
  h.rel('centrifuge: the rotor printed twice agrees with itself to 3.3 %', 100 * Math.abs(45.625 - 44.161) / ((45.625 + 44.161) / 2), 3.262, 1e-3);
  h.near('centrifuge: 300 g at 2,000 rpm needs a 67.07 mm radius (Figure 5 against section 3.2)', (10 * 300) / rcf(2000, 1), 67.069, 0.002);
  h.near('centrifuge: 2,000 rpm at the papers own 155.25 mm swinging bucket is 694 g', rcf(2000, 15.5253), 694.44, 0.01);
  h.near('centrifuge: 300 g at that radius needs 1,315 rpm', rpmFor(300, 15.5253), 1315.0, 0.5);
  check('centrifuge: rcf and rpmFor invert each other', Math.abs(rpmFor(rcf(12345, 7.7), 7.7) - 12345) < 1e-9);
};
