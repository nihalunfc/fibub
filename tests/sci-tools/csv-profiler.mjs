// #568 CSV profiler: column statistics checked against pandas 3.1 / numpy 2.5 (describe(), skew(), kurt(),
// value_counts(), duplicated(), DataFrame.corr() Pearson and Spearman, np.histogram(bins='auto'), on whole-number columns as integers), run on the tool's
// example and on a random table (RAND, made by numpy with seed 11, 200 rows, gaps in three columns).
import { readTable } from '../../src/lib/sci/dataset.ts';
import { profileTable, correlation, histogram, parseDate, EXAMPLE } from '../../src/lib/sci/csvprofile.ts';
import { cellNumber } from '../../src/lib/sci/dataset.ts';

const REF = {"ex":{"plant":{"n":41,"missing":0,"unique":40,"top":{"P11":2,"P01":1,"P02":1}},"sown":{"n":41,"missing":0,"unique":40,"top":{"2026-03-11":2,"2026-03-01":1,"2026-03-02":1}},"region":{"n":40,"missing":1,"unique":4,"top":{"East":12,"North":11,"West":9}},"height_cm":{"n":39,"missing":2,"unique":33,"mean":43.6666666667,"sd":13.487427544,"min":29.8,"q1":38.75,"median":42,"q3":45.3,"max":118,"skew":4.55312669151,"kurt":25.3310091492,"hist":[7,20,7,4,0,0,0,0,0,0,0,0,1],"edges":[29.8,118,13]},"mass_g":{"n":40,"missing":1,"unique":37,"mean":125.935,"sd":18.9478576016,"min":82.8,"q1":115.025,"median":130.3,"q3":136.825,"max":164.6,"skew":-0.449323299394,"kurt":0.0196263228563,"hist":[4,3,5,6,16,3,3],"edges":[82.8,164.6,7]},"fertiliser_doses":{"n":41,"missing":0,"unique":4,"mean":1.90243902439,"sd":0.969661746404,"min":0,"q1":1,"median":2,"q3":3,"max":3,"skew":-0.488737447611,"kurt":-0.701155721934,"hist":[4,9,28],"edges":[0,3,3]},"fertilised":{"n":41,"missing":0,"unique":2,"top":{"yes":37,"no":4}},"leaves":{"n":40,"missing":1,"unique":8,"mean":12,"sd":1.61721508013,"min":9,"q1":11,"median":12,"q3":13,"max":16,"skew":0.344589627344,"kurt":-0.438277377724,"hist":[1,7,9,8,7,6,2],"edges":[9,16,7]},"_pearson":[[1,0.540341263719,-0.119411363666,0.267319922956],[0.540341263719,1,-0.432731523148,0.505586345818],[-0.119411363666,-0.432731523148,1,0.226065363562],[0.267319922956,0.505586345818,0.226065363562,1]],"_spearman":[[1,0.845358003065,-0.255335375168,0.606379440521],[0.845358003065,1,-0.418787170028,0.473837238312],[-0.255335375168,-0.418787170028,1,0.2548090035],[0.606379440521,0.473837238312,0.2548090035,1]],"_cols":["height_cm","mass_g","fertiliser_doses","leaves"],"_dups":1,"_missing":5},"rand":{"a":{"n":190,"missing":10,"unique":188,"mean":10.0976526316,"sd":2.74907217159,"min":3.585,"q1":8.27575,"median":10.054,"q3":11.814,"max":17.709,"skew":0.0594008268378,"kurt":-0.216244348888,"hist":[5,10,10,24,30,27,37,20,16,3,7,1],"edges":[3.585,17.709,12]},"b":{"n":180,"missing":20,"unique":179,"mean":6.12042222222,"sd":2.71783605171,"min":-0.243,"q1":4.29325,"median":6.0885,"q3":8.2615,"max":13.08,"skew":0.0396198346482,"kurt":-0.277172047692,"hist":[7,8,18,41,23,29,31,14,5,4],"edges":[-0.243,13.08,10]},"c":{"n":198,"missing":2,"unique":193,"mean":1.91043434343,"sd":1.90056424783,"min":0.025,"q1":0.5625,"median":1.3145,"q3":2.5925,"max":9.551,"skew":1.76187421073,"kurt":3.19312493522,"hist":[61,43,28,21,13,9,7,4,2,1,3,3,2,1],"edges":[0.025,9.551,14]},"d":{"n":200,"missing":0,"unique":5,"mean":1.955,"sd":1.39019358039,"min":0,"q1":1,"median":2,"q3":3,"max":4,"skew":0.0697855870737,"kurt":-1.29456400309,"hist":[37,50,34,79],"edges":[0,4,4]},"_pearson":[[1,0.665343374553,-0.090495053751,0.0132908225144],[0.665343374553,1,-0.0481130486382,-0.0476124376429],[-0.090495053751,-0.0481130486382,1,-0.152173142089],[0.0132908225144,-0.0476124376429,-0.152173142089,1]],"_spearman":[[1,0.687158343145,-0.0677995793793,0.0183216056192],[0.687158343145,1,-0.115228220094,-0.0371370039076],[-0.0677995793793,-0.115228220094,1,-0.123083095106],[0.0183216056192,-0.0371370039076,-0.123083095106,1]],"_cols":["a","b","c","d"],"_dups":0,"_missing":32}};
const RAND = "a,b,c,d\n10.103,,1.606,2.0\n14.079,5.548,0.253,4.0\n13.674,8.805,0.896,2.0\n8.469,7.076,2.472,3.0\n9.106,6.399,7.66,0.0\n8.418,5.573,2.696,1.0\n11.709,8.924,0.674,2.0\n9.832,6.221,2.108,0.0\n,8.017,0.908,4.0\n4.458,2.421,0.275,0.0\n14.7,10.083,3.346,3.0\n9.711,3.944,3.787,2.0\n12.041,8.808,2.26,3.0\n9.59,4.744,0.67,1.0\n8.863,3.136,1.372,4.0\n11.389,,2.388,3.0\n12.474,10.87,1.096,0.0\n9.392,7.559,2.156,0.0\n9.542,4.694,2.943,1.0\n12.057,,1.053,1.0\n7.389,3.525,2.29,4.0\n5.457,3.026,0.562,3.0\n11.185,6.89,1.902,3.0\n7.988,,1.396,2.0\n,2.927,4.258,0.0\n7.558,2.475,0.596,2.0\n8.597,3.764,0.466,3.0\n6.42,0.903,1.751,4.0\n5.523,0.28,1.163,1.0\n10.11,4.179,3.536,0.0\n12.692,9.266,1.856,1.0\n9.301,8.912,0.999,0.0\n7.769,4.611,7.204,1.0\n11.155,8.877,1.028,2.0\n12.152,6.763,1.855,3.0\n9.1,1.636,2.784,2.0\n11.634,7.28,2.45,0.0\n13.129,8.768,3.715,4.0\n9.379,4.77,1.192,1.0\n7.559,5.14,2.258,4.0\n11.043,7.771,0.067,0.0\n10.743,4.719,2.735,2.0\n13.296,5.024,0.83,3.0\n6.146,3.245,8.753,3.0\n8.015,4.387,0.163,4.0\n7.485,3.786,5.325,3.0\n4.798,4.853,7.567,1.0\n10.379,9.679,0.997,0.0\n11.583,6.117,0.457,3.0\n7.784,6.068,0.592,3.0\n14.157,10.376,0.21,2.0\n12.466,8.906,0.45,1.0\n11.882,9.224,0.546,0.0\n11.205,5.945,0.052,1.0\n12.867,,3.358,1.0\n6.004,7.651,1.144,0.0\n11.842,8.712,1.109,0.0\n11.808,,1.364,0.0\n4.697,4.034,5.191,3.0\n11.041,9.149,3.053,4.0\n9.249,6.287,0.942,3.0\n12.345,6.28,1.411,3.0\n8.683,8.296,0.52,1.0\n9.945,3.468,0.312,3.0\n11.029,7.624,0.538,3.0\n7.371,4.39,,1.0\n11.796,4.69,1.15,0.0\n9.685,8.25,0.313,2.0\n11.477,7.582,0.597,4.0\n8.434,2.727,1.22,0.0\n13.259,9.159,2.008,1.0\n11.816,6.226,0.049,3.0\n9.466,,0.025,1.0\n11.896,5.76,0.132,4.0\n13.779,8.795,1.383,2.0\n15.374,10.496,0.411,3.0\n5.279,3.499,4.289,0.0\n12.649,7.68,2.942,4.0\n11.395,,0.47,1.0\n9.718,5.409,7.412,1.0\n6.98,6.542,0.43,2.0\n13.772,8.56,1.368,3.0\n6.215,4.317,3.466,1.0\n,8.102,1.583,0.0\n13.906,,0.347,3.0\n5.201,,0.294,2.0\n9.092,8.513,0.143,4.0\n6.072,4.314,1.028,0.0\n10.732,5.874,2.585,3.0\n14.543,9.409,7.609,2.0\n16.071,8.679,2.253,3.0\n4.666,3.357,1.545,2.0\n8.275,3.633,8.721,0.0\n12.111,7.818,1.651,1.0\n14.738,5.687,3.606,2.0\n11.264,9.42,0.948,1.0\n7.762,3.631,0.717,1.0\n10.891,3.372,1.852,3.0\n9.95,5.522,0.883,0.0\n9.389,4.891,3.42,2.0\n7.797,4.983,2.142,4.0\n11.162,4.407,0.085,2.0\n10.924,7.349,2.641,0.0\n9.721,13.08,9.551,0.0\n9.335,3.044,1.619,4.0\n6.145,4.363,5.507,1.0\n8.541,4.503,1.202,1.0\n13.619,8.557,5.432,4.0\n9.428,2.033,1.65,1.0\n5.681,1.107,1.109,4.0\n14.003,9.321,0.876,0.0\n11.591,,4.604,1.0\n16.324,13.065,0.699,2.0\n10.188,4.703,2.838,4.0\n8.616,5.519,4.276,2.0\n5.657,9.22,1.718,4.0\n13.972,6.852,2.676,4.0\n17.709,8.817,7.005,1.0\n,4.452,0.16,3.0\n8.059,4.746,0.306,1.0\n11.789,8.761,0.393,4.0\n7.509,4.765,2.285,3.0\n9.188,4.0,1.673,2.0\n8.95,5.793,1.959,1.0\n10.576,11.623,0.177,3.0\n,10.514,1.283,4.0\n10.066,0.475,3.505,0.0\n12.757,7.37,2.128,1.0\n8.74,3.494,2.212,4.0\n10.983,7.835,0.553,3.0\n3.585,1.805,1.069,2.0\n,7.255,1.092,3.0\n12.388,9.295,0.851,1.0\n8.23,6.719,2.774,1.0\n11.74,7.417,1.536,1.0\n11.627,6.896,0.141,4.0\n13.967,9.06,1.71,1.0\n12.436,10.052,3.408,1.0\n13.051,8.899,0.237,0.0\n9.665,5.097,1.402,0.0\n7.905,7.293,0.407,2.0\n7.805,5.067,3.244,0.0\n8.536,4.966,2.091,3.0\n6.611,2.384,0.815,2.0\n8.358,3.883,1.521,3.0\n9.722,4.561,3.534,3.0\n10.755,0.868,0.77,4.0\n8.983,7.424,5.147,1.0\n4.229,3.67,6.75,1.0\n9.783,,2.065,4.0\n10.676,8.498,0.71,2.0\n13.253,8.828,0.97,1.0\n11.734,,3.24,0.0\n8.069,-0.108,2.031,4.0\n7.829,4.231,0.444,0.0\n16.032,,0.723,0.0\n12.27,10.581,0.234,4.0\n15.494,,0.078,1.0\n16.388,12.685,0.57,0.0\n7.546,2.204,1.158,0.0\n11.156,2.298,1.065,1.0\n11.375,,3.27,2.0\n,7.063,4.33,2.0\n11.626,8.901,4.507,1.0\n10.606,,0.564,3.0\n10.522,6.753,5.758,1.0\n5.493,0.296,1.819,1.0\n9.504,,0.135,4.0\n,3.764,0.611,2.0\n10.378,6.927,1.346,2.0\n8.597,6.077,1.88,1.0\n11.856,6.879,4.352,3.0\n12.457,8.108,1.89,3.0\n10.926,6.528,0.09,1.0\n10.949,,3.923,2.0\n10.279,7.171,0.057,4.0\n8.657,4.1,0.485,1.0\n9.506,4.528,1.561,2.0\n8.513,8.595,0.147,0.0\n,6.495,3.462,3.0\n10.042,8.009,0.559,0.0\n11.744,7.833,0.908,4.0\n,2.48,1.088,1.0\n12.663,6.1,0.645,3.0\n7.712,4.867,0.096,3.0\n7.797,5.192,0.361,2.0\n9.408,6.873,0.451,0.0\n8.31,2.452,2.595,1.0\n10.873,5.335,0.323,3.0\n8.278,4.777,0.141,4.0\n6.792,7.276,0.407,4.0\n7.463,-0.243,1.146,3.0\n13.936,9.24,2.558,4.0\n10.133,5.0,0.66,3.0\n6.497,,1.493,1.0\n10.025,5.031,0.818,1.0\n5.332,3.928,0.336,4.0\n15.369,12.35,0.926,2.0\n5.427,3.964,,3.0\n11.436,7.729,0.101,4.0\n";

export default async (check, h) => {
  const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  for (const [name, text] of [['example', EXAMPLE], ['random', RAND]]) {
    const ref = REF[name === 'example' ? 'ex' : 'rand'];
    const t = readTable(text), p = profileTable(t);
    let ok = true, bad = [];
    for (const c of p.columns) {
      const r = ref[c.name];
      if (c.count !== r.n || c.missing !== r.missing || c.unique !== r.unique) { ok = false; bad.push(c.name + ' counts'); }
      if (r.mean !== undefined) {
        if (c.kind !== 'number') { ok = false; bad.push(c.name + ' kind'); continue; }
        for (const k of ['mean', 'sd', 'min', 'q1', 'median', 'q3', 'max', 'skew', 'kurt']) if (!close(c.num[k], r[k], 1e-9)) { ok = false; bad.push(c.name + ' ' + k + ' ' + c.num[k] + ' vs ' + r[k]); }
        if (JSON.stringify(c.hist.counts) !== JSON.stringify(r.hist) || !close(c.hist.edges[0], r.edges[0]) || !close(c.hist.edges.at(-1), r.edges[1])) { ok = false; bad.push(c.name + ' histogram ' + c.hist.counts); }
      } else {
        const top = Object.entries(r.top);
        if (c.top[0][0] !== top[0][0] || c.top[0][1] !== top[0][1]) { ok = false; bad.push(c.name + ' top'); }
      }
    }
    check(`csv-profiler: ${name} table: counts, missing, unique, mean, SD, quartiles, skew, kurtosis, histogram as pandas/numpy ${bad.join('; ')}`, ok);
    const missing = p.missingCells, dups = p.duplicateRows;
    check(`csv-profiler: ${name} table: missing cells ${missing} and duplicate rows ${dups} as pandas`, missing === ref._missing && dups === ref._dups);
    const cols = ref._cols.map((nm) => t.rows.map((row) => cellNumber(row[t.head.indexOf(nm)])));
    for (const m of ['pearson', 'spearman']) {
      const { r } = correlation(cols, m);
      const want = ref['_' + m];
      check(`csv-profiler: ${name} table: ${m} correlation matrix as pandas DataFrame.corr`, want.every((row, i) => row.every((v, j) => close(r[i][j], v, 1e-9))));
    }
  }
  const p = profileTable(readTable(EXAMPLE));
  const kinds = Object.fromEntries(p.columns.map((c) => [c.name, c.kind]));
  check('csv-profiler: types found: text, date, number, yes/no', kinds.plant === 'text' && kinds.sown === 'date' && kinds.region === 'text' && kinds.height_cm === 'number' && kinds.fertilised === 'boolean');
  check('csv-profiler: the 118 cm slip (and 55.5 cm) flagged as possible outliers', p.columns[3].num.outliersHigh === 2 && p.columns[3].notes.some((s) => s.includes('outside 1.5')));
  check('csv-profiler: one-value histogram as numpy (one bin, ±0.5)', JSON.stringify(histogram([5, 5, 5])) === JSON.stringify({ edges: [4.5, 5.5], counts: [3] }));
  check('csv-profiler: fixed bins (numpy bins=4 on 1..10)', JSON.stringify(histogram([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 4).counts) === '[3,2,2,3]');
  check('csv-profiler: dates: 2026-02-30 is not a date, 2026-02-28T13:05 is', Number.isNaN(parseDate('2026-02-30')) && parseDate('2026-02-28T13:05') === Date.UTC(2026, 1, 28, 13, 5));
  const mixed = profileTable(readTable('x\n1\n2\n3\n4\nabc')).columns[0];
  check('csv-profiler: mostly-number column with a stray word is text, with a note', mixed.kind === 'text' && mixed.notes[0].includes('4 of 5 values are numbers'));
  const noHead = readTable('1,2\n3,4');
  check('csv-profiler: no header row: columns get names', noHead.headerGuessed && noHead.head.join() === 'Column 1,Column 2' && noHead.rows.length === 2);
  const q = readTable('name,note\n"Smith, J","said ""hi"""\nLee,ok');
  check('csv-profiler: quoted commas and quotes in CSV', q.rows[0][0] === 'Smith, J' && q.rows[0][1] === 'said "hi"');

  // New with the article on the hash-comparison tables (ETASR 14(6): 18750-18755, doi:10.48084/etasr.8961):
  // a mean always lies in its own range, which is what makes a printed "Avg" column auditable.
  {
    const ENT = 'image,Blake2b,RipeMD160,SHA1,SHA512\nBaboon,7.61571,7.80270,7.99975,7.99976\nLake,7.75430,7.85961,7.99899,7.99906\n'
      + 'Peppers,7.56580,7.73594,7.99913,7.99899\nLena,7.79362,7.88163,7.99947,7.99948\nPetra,7.74919,7.85967,7.99977,7.99977\n'
      + 'Minaret,7.62779,7.78711,7.99948,7.99947';
    const cols = profileTable(readTable(ENT)).columns.filter((c) => c.num);
    check('csv-profiler: every column mean lies inside its own minimum and maximum', cols.length === 4 && cols.every((c) => c.num.mean >= c.num.min && c.num.mean <= c.num.max));
    const b = cols[0].num, s1 = cols[1].num, sha1 = cols[2].num;
    h.near('csv-profiler: BLAKE2b entropy row mean', b.mean, 46.1064100 / 6, 5e-9);
    check('csv-profiler: BLAKE2b minimum 7.56580 is above the 7.28809 printed as its average', b.min === 7.5658 && b.min > 7.28809);
    check('csv-profiler: RIPEMD-160 minimum 7.73594 is above the 7.58309 printed as its average', s1.min === 7.73594 && s1.min > 7.58309);
    check('csv-profiler: SHA-1 maximum 7.99977 is below the 7.99980 printed as its average', sha1.max === 7.99977 && sha1.max < 7.99980);
    // Entropy of an 8-bit sample cannot exceed 8 bits, so every value in that table has a hard ceiling.
    check('csv-profiler: no entropy value reaches the 8-bit ceiling', cols.every((c) => c.num.max < 8));
  }
  {
    // Hashing time: the lowest row mean and the lowest printed average belong to different algorithms.
    const names = ['Blake2b', 'Blake2s', 'MD5', 'RipeMD160', 'RipeMD320', 'SHA1', 'SHA256', 'SHA384', 'SHA512', 'Tiger', 'Whirlpool'];
    const rows = { Blake2b: [0.961, 0.228, 0.163, 0.285, 0.654, 0.544, 0.97], Blake2s: [0.827, 0.145, 0.142, 0.268, 0.558, 0.478, 0.929],
      MD5: [1.315, 0.218, 0.221, 0.397, 0.843, 0.723, 1.341], RipeMD160: [1.51, 0.132, 0.135, 0.234, 0.516, 0.510, 0.531],
      RipeMD320: [0.668, 0.14, 0.141, 0.258, 0.555, 0.405, 0.666], SHA1: [0.917, 0.21, 0.216, 0.367, 0.772, 0.546, 0.796],
      SHA256: [0.751, 0.167, 0.166, 0.273, 0.585, 0.429, 0.63], SHA384: [0.897, 0.196, 0.19, 0.346, 0.706, 0.535, 0.872],
      SHA512: [0.893, 0.195, 0.202, 0.336, 0.718, 0.523, 0.794], Tiger: [0.656, 0.13, 0.127, 0.244, 0.513, 0.372, 0.564],
      Whirlpool: [0.948, 0.187, 0.193, 0.339, 0.729, 0.531, 0.79] };
    const means = names.map((a) => ({ a, mean: profileTable(readTable('t\n' + rows[a].slice(0, 6).join('\n'))).columns[0].num.mean, printed: rows[a][6] }));
    const byMean = means.slice().sort((x, y) => x.mean - y.mean)[0].a;
    const byPrinted = means.slice().sort((x, y) => x.printed - y.printed)[0].a;
    check('csv-profiler: hashing time, fastest by row mean is Tiger and by printed average is RIPEMD-160', byMean === 'Tiger' && byPrinted === 'RipeMD160');
    check('csv-profiler: three printed hashing averages exceed the slowest image in their own row',
      means.filter((m) => m.printed > Math.max(...rows[m.a].slice(0, 6))).map((m) => m.a).join() === 'Blake2b,Blake2s,MD5');
  }
};
