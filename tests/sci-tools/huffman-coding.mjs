// #579 huffman-coding maths. Reference values from a Python script written for this check: heapq Huffman with the
// same tie rule (weight, then creation order; first popped gets 0) and an exact fractions.Fraction arithmetic coder
// with the same shortest-dyadic-interval tag rule.
import { huffman, encode, decode, tokens, countMessage, toIntegerCounts, arithEncode, arithDecode, canonicalCodes, fraction, decimal, log2ratio } from '../../src/lib/sci/huffman.ts';

const REF = [ // message, codes, average length, Huffman bits, low, high, arithmetic bits, information -log2 P
  ["abracadabra", {"a":"0","c":"100","d":"101","b":"110","r":"111"}, 2.090909090909091, "01101110100010101101110", "6874847395/25937424601", "75623371345/285311670611", "01000011110110101010100", 22.44410733057346],
  ["she sells sea shells by the sea shore", {"r":"0000","a":"0001","h":"001","s":"01","l":"100","b":"10100","y":"10101","t":"10110","o":"10111","e":"110"," ":"111"}, 3.081081081081081, "010011101110111010010001111011100001111010011101001000111110100101011111011000111011101110000111101001101110000110", "598335672450050063089416674431209814100577355804593245664/10555134955777783414078330085995832946127396083370199442517", "598335672450050063089416674431212796957196649583072660960/10555134955777783414078330085995832946127396083370199442517", "0000111010000011000001001101101101110100010010010100101011111100011011110110101011101011100011000101111000110011", 111.44680561946468],
  ["aaaaaaab", {"b":"0","a":"1"}, 1, "11111110", "5764801/16777216", "823543/2097152", "01011", 4.348515545596771],
  ["mississippi river", {"s":"00","p":"010","r":"011","m":"1000"," ":"1001","v":"1010","e":"1011","i":"11"}, 2.7058823529411766, "1000110000110000110100101110010111110101011011", "9253791630204939383/827240261886336764177", "9253791630217739383/827240261886336764177", "00000010110111010001101110101000100111000101000", 45.87722782681896],
];

export default async (check) => {
  for (const [msg, codes, avg, bits, lo, hi, abits, info] of REF) {
    const toks = tokens(msg), { syms, counts } = countMessage(toks);
    const h = huffman(syms, counts);
    check(`huffman: codes for "${msg}" match Python`, h.codes.every((c) => codes[c.sym] === c.code) && h.codes.length === Object.keys(codes).length);
    check(`huffman: average length for "${msg}"`, Math.abs(h.avg - avg) < 1e-12 && h.avg >= h.H - 1e-12 && h.avg < h.H + 1);
    check(`huffman: Kraft sum is 1 for "${msg}"`, Math.abs(h.kraft - 1) < 1e-12);
    const enc = encode(toks, h.codes);
    check(`huffman: encoded bits for "${msg}"`, enc === bits);
    check(`huffman: decodes back "${msg}"`, decode(enc, h.codes).toks.join('') === msg && decode(enc, h.codes).leftover === '');
    const can = canonicalCodes(h.codes);
    check(`huffman: canonical code keeps lengths and decodes "${msg}"`, can.every((c, i) => c.code.length === h.codes[i].code.length) && decode(encode(toks, can), can).toks.join('') === msg);
    const a = arithEncode(toks, syms, counts.map(BigInt));
    check(`arithmetic: final interval of "${msg}" matches Fraction`, fraction(a.lowN, a.den) === lo && fraction(a.highN, a.den) === hi);
    check(`arithmetic: tag bits of "${msg}"`, a.bits === abits && a.bits.length <= a.bound);
    check(`arithmetic: information of "${msg}"`, Math.abs(a.info - info) < 1e-9);
    check(`arithmetic: decodes "${msg}"`, arithDecode(a.bits, toks.length, syms, counts.map(BigInt)).join('') === msg);
  }
  const p = huffman(['a', 'b', 'c', 'd', 'e'], [0.4, 0.2, 0.2, 0.1, 0.1]);
  check('huffman: probabilities with ties match Python', JSON.stringify(p.codes.map((c) => c.code)) === '["11","00","01","100","101"]' && Math.abs(p.avg - 2.2) < 1e-12);
  const can = canonicalCodes(p.codes);
  check('huffman: canonical codes', JSON.stringify(can.map((c) => c.code)) === '["00","01","10","110","111"]');
  check('huffman: one symbol gets code 0', huffman(['x'], [5]).codes[0].code === '0' && huffman(['x'], [5]).avg === 1);
  check('huffman: zero weights dropped', huffman(['a', 'b', 'c'], [1, 0, 1]).codes.length === 2);
  check('huffman: bits that are no code word reported', (() => { try { decode('01', huffman(['x'], [5]).codes); return false; } catch (e) { return /not a code word/.test(e.message); } })());
  { const c = huffman(['a', 'b', 'c'], [2, 1, 1]).codes; const d = decode('0 10 1', c); check('huffman: spaces ignored, leftover bits kept', c.map((x) => x.code).join() === '0,10,11' && d.toks.join('') === 'ab' && d.leftover === '1'); }
  check('huffman: duplicate symbol rejected', (() => { try { huffman(['a', 'a'], [1, 1]); return false; } catch { return true; } })());
  check('arithmetic: weights to integer counts', JSON.stringify(toIntegerCounts(['0.25', '0.5', '0.25']).map(String)) === '["1","2","1"]' && JSON.stringify(toIntegerCounts(['1/3', '2/3']).map(String)) === '["1","2"]' && JSON.stringify(toIntegerCounts(['0.1', '0.15']).map(String)) === '["2","3"]');
  { const a = arithEncode(['b', 'a', 'c', 'b'], ['a', 'b', 'c'], toIntegerCounts(['0.25', '0.5', '0.25'])); check('arithmetic: probability model matches Fraction (45/128, 47/128, 0101101)', fraction(a.lowN, a.den) === '45/128' && fraction(a.highN, a.den) === '47/128' && a.bits === '0101101'); }
  check('arithmetic: unknown symbol rejected', (() => { try { arithEncode(['z'], ['a'], [1n]); return false; } catch (e) { return /not in the model/.test(e.message); } })());
  check('arithmetic: decimal of 45/128', decimal(45n, 128n, 10) === '0.3515625000');
  check('arithmetic: log2 of huge ratio', Math.abs(log2ratio(1n, 10n ** 400n) + 400 * Math.log2(10)) < 1e-9);
  check('huffman: word tokens when symbols are words', tokens('to be or', ['to', 'be', 'or']).length === 3 && tokens('abc', ['a', 'b', 'c']).length === 3);
  // New with the word-level adaptive Huffman article (Tokovarov 2017, ITM Web of Conferences 15: 01004,
  // doi:10.1051/itmconf/20171501004). Its compression-ratio estimate uses the maximum entropy of a 16,384-word
  // alphabet (14 bits) as if it were the average codeword length.
  {
    const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute difference, for values far from 1
    const N = 16384, SYMS = Array.from({ length: N }, (_, i) => 'w' + (i + 1));
    const flat = huffman(SYMS, SYMS.map(() => 1));
    check('huffman: 16,384 equal weights give entropy, average length, longest codeword and baseline all exactly 14 bits (so 14/32 = 0.4375)',
      flat.H === 14 && flat.avg === 14 && flat.maxLen === 14 && flat.fixed === 14 && flat.avg / 32 === 0.4375);
    // Zipf over 16,384 words, exponent fixed so the top 7,000 carry 95 % of the mass (the paper's own statement).
    const w = (s) => SYMS.map((_, i) => (i + 1) ** -s);
    const top = (s, k) => { const x = w(s), all = x.reduce((a, b) => a + b, 0); return x.slice(0, k).reduce((a, b) => a + b, 0) / all; };
    let lo = 0.2, hi = 3; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; top(m, 7000) < 0.95 ? (lo = m) : (hi = m); }
    const s = (lo + hi) / 2, zipf = huffman(SYMS, w(s));
    check('huffman: the Zipf exponent for 95 % in the top 7,000 of 16,384 is 1.09817, giving entropy 8.68867, average 8.71654, codewords 3 to 18 bits',
      abs(s, 1.09817, 5e-6) && abs(zipf.H, 8.68867, 5e-6) && abs(zipf.avg, 8.71654, 5e-6) && zipf.maxLen === 18
      && Math.min(...zipf.codes.map((c) => c.code.length)) === 3 && zipf.fixed === 14 && abs(zipf.kraft, 1, 1e-12));
    check('huffman: the fitted-Zipf ratio against 32-bit ASCII words is 0.2724, not the paper’s 0.4375', abs(zipf.avg / 32, 0.272392, 5e-6));
    // Table 1 of the paper: the eleven most frequent words, their weights and the codewords its tree gave them.
    const T1 = [['he', 937, '101001001'], ['have', 887, '100111001'], ['as', 866, '100110101'], ['be', 866, '100110100'],
      ['are', 815, '100011101'], ['from', 796, '100011001'], ['his', 793, '100011000'], ['has', 781, '100010101'],
      ['at', 770, '100010011'], ['Trump', 755, '100000000'], ['not', 752, '1111111110']];
    const own = huffman(T1.map((r) => r[0]), T1.map((r) => r[1]));
    check('huffman: the paper’s eleven word weights give entropy 3.45591, average 3.51530, five 3-bit and six 4-bit codewords, Kraft 1',
      abs(own.H, 3.455905, 5e-6) && abs(own.avg, 3.515303, 5e-6) && own.fixed === 4 && own.maxLen === 4
      && own.codes.filter((c) => c.code.length === 3).length === 5 && own.codes.filter((c) => c.code.length === 4).length === 6 && abs(own.kraft, 1, 1e-12));
    const prefixFree = T1.every(([, , a], i) => T1.every(([, , b], j) => i === j || (!a.startsWith(b) && !b.startsWith(a))));
    const ordered = T1.every(([, wi, ci]) => T1.every(([, wj, cj]) => !(wi > wj && ci.length > cj.length)));
    const share = T1.reduce((a, [, , c]) => a + 2 ** -c.length, 0);
    check('huffman: the paper’s printed codewords are prefix-free, never give a heavier word a longer code, and take 0.0205078125 of the code space',
      prefixFree && ordered && share === 0.0205078125);
  }
};
