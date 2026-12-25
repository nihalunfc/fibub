// #580 error-correcting-codes maths. Reed-Solomon reference data from the reedsolo Python package (RSCodec, prim
// 0x11d, generator 2, fcr 0): random messages, check-byte counts and up to nsym/2 random byte errors (seed 5), with
// reedsolo's encodings and decodings. CRC values from crcmod.predefined and zlib.crc32. Hamming: the textbook
// example 1011 -> 0110011 and exhaustive checks of every single and double error.
import { parityBit, hammingEncode, hammingDecode, crc, CRCS, crcDivide, rsEncode, rsDecode, rsSyndromes, rsGenerator, gmul, gdiv, readHex, hex, EXP } from '../../src/lib/sci/ecc.ts';

const fromHex = (h) => (h.match(/../g) ?? []).map((x) => parseInt(x, 16));
const RS = [ // nsym, message, codeword, received with errors, error positions, reedsolo's decoded message
  [16, 'b70eee7f1a5039bef07ec2347f066ed08f5dc7512447e3404300026b6e545594a065685d64c4980bb8d4544a8721a99a01ad219eb59cf6a15ef6f15a1d830bb7ce09', 'b70eee7f1a5039bef07ec2347f066ed08f5dc7512447e3404300026b6e545594a065685d64c4980bb8d4544a8721a99a01ad219eb59cf6a15ef6f15a1d830bb7ce09f2982adbdc64c6cb541be5296b68f5fb', 'b711ee7f1a6f39bef07ec2347f066ed08f5dc7512447e3ae4300026b6e545594a065685d64c4980bb8d4544a87215c9af4ad219eb53cf6a15e34f15a1d830bb7ce09f2982adbdc64c6cb671be5296b68f5fb', [1, 5, 23, 46, 48, 53, 57, 74], 'b70eee7f1a5039bef07ec2347f066ed08f5dc7512447e3404300026b6e545594a065685d64c4980bb8d4544a8721a99a01ad219eb59cf6a15ef6f15a1d830bb7ce09'],
  [10, 'b580ec37bc9712dd2e6aaeb94bae8d2f9fa29c5a284c9ef7521829cf1079b080e9d74a1c10fcab6a4243d33656debe4c1ed79648e856e8f9a2f58c95f0ce4b39c15bffad5c2dfb8bb820b6119cba8ff88796ae5b05f280a68c', 'b580ec37bc9712dd2e6aaeb94bae8d2f9fa29c5a284c9ef7521829cf1079b080e9d74a1c10fcab6a4243d33656debe4c1ed79648e856e8f9a2f58c95f0ce4b39c15bffad5c2dfb8bb820b6119cba8ff88796ae5b05f280a68cfac4c3a28aa290a7e4c6', 'b580ec37bc9712dd2e6aaeb94bae8d2f9fa29c5a284c9ef7521829cf1079b080e9d74a1cbdfcab6a4243d33656debe4c1ed79648e856e8f9a2f58c95f0ce4b390c5bffad5c2dfb8bb820b6119cba8ff88796f25b05f280a68cfac4c3a28aa290a7e4c6', [36, 64, 82], 'b580ec37bc9712dd2e6aaeb94bae8d2f9fa29c5a284c9ef7521829cf1079b080e9d74a1c10fcab6a4243d33656debe4c1ed79648e856e8f9a2f58c95f0ce4b39c15bffad5c2dfb8bb820b6119cba8ff88796ae5b05f280a68c'],
  [8, 'b0d1b358e6baab485565b9f49028d557d79a8a0e6451e15c705c15f173541b4438a25cf76312d4eeb3c2246879bf00b3cf8ed13abf129a3097ad96b442d6d1bdef4850c3f46544', 'b0d1b358e6baab485565b9f49028d557d79a8a0e6451e15c705c15f173541b4438a25cf76312d4eeb3c2246879bf00b3cf8ed13abf129a3097ad96b442d6d1bdef4850c3f46544021c46c7e6516d58', '21d1b358e6baab485565b9e89028d557d79a8a0e6451e15c705c15f173541b4438a25cf76312d4eeb3c224682dbf00b3248ed13abf129a3097ad96b442d6d1bdef4850c3f46544021c46c7e6516d58', [0, 11, 44, 48], 'b0d1b358e6baab485565b9f49028d557d79a8a0e6451e15c705c15f173541b4438a25cf76312d4eeb3c2246879bf00b3cf8ed13abf129a3097ad96b442d6d1bdef4850c3f46544'],
  [16, '48a6c0dbdd73fc95f5c2c451859afe80d40aa39dfb9249f40c3ee37d961445c806f58c7cf2127dfa894f9296fcf33c08409990ac970dedb3b843120181e9376107dbdaf6c5f3c86497ee219b01dd92f19f4954f4fea94ed9182375882b200daadb23cff9193f3e70384495e04c5d5ed352226d1637c2248f1d3ccc4405dd2ea1fafab4bf1c46964d947086', '48a6c0dbdd73fc95f5c2c451859afe80d40aa39dfb9249f40c3ee37d961445c806f58c7cf2127dfa894f9296fcf33c08409990ac970dedb3b843120181e9376107dbdaf6c5f3c86497ee219b01dd92f19f4954f4fea94ed9182375882b200daadb23cff9193f3e70384495e04c5d5ed352226d1637c2248f1d3ccc4405dd2ea1fafab4bf1c46964d947086a1fbe8cbc2be6659a6b2fd0416f3eb6f', '48a6c0dbdd73fc95f5c2c451859afe80d40aa39dfb9249f40c3ee37d961445c806f58c7cf2127dfa894f9296fcf33c08409990ac970dedb3b843120181e9376107dbdaf6c5f3c86497ee219b01dd92f19f4954f4fea94ed9182375882b200daadb23cff9193f3e70384495e04c5d5ed352226d1637c2248f1d3ccc4405dd2ea1fafab4bf1c46964d947086a1fbd5cbc2be6659a6b2fd0416f3eb6f', [141], '48a6c0dbdd73fc95f5c2c451859afe80d40aa39dfb9249f40c3ee37d961445c806f58c7cf2127dfa894f9296fcf33c08409990ac970dedb3b843120181e9376107dbdaf6c5f3c86497ee219b01dd92f19f4954f4fea94ed9182375882b200daadb23cff9193f3e70384495e04c5d5ed352226d1637c2248f1d3ccc4405dd2ea1fafab4bf1c46964d947086'],
  [8, '914478bee8c75b4309ae2b122e3fe87ac7ecf5a5370fc41b4ddb723b2afb6c47c0b57894aab2c5c145b797ddb9126e5cca203112105f676414faf6b200daf099dba5eeec33624f5124bfc5f04d82388e52927810f610b0bca11e0be9f14f3ca695e87a5311660c7628cdba9f5eefb99022ef537b596a16dc8a03ec1fe7d2561711b3302479fb2ff11b7c19fecb1e1882d0e49c1a13635bce60772ba0372c52266d08e1b7f9d8c043069de5723b479ff72c86cea0434229f17d2bdb7d8d1ffc7f186692bf3224d7a0c20092430ee2490918da8936c342', '914478bee8c75b4309ae2b122e3fe87ac7ecf5a5370fc41b4ddb723b2afb6c47c0b57894aab2c5c145b797ddb9126e5cca203112105f676414faf6b200daf099dba5eeec33624f5124bfc5f04d82388e52927810f610b0bca11e0be9f14f3ca695e87a5311660c7628cdba9f5eefb99022ef537b596a16dc8a03ec1fe7d2561711b3302479fb2ff11b7c19fecb1e1882d0e49c1a13635bce60772ba0372c52266d08e1b7f9d8c043069de5723b479ff72c86cea0434229f17d2bdb7d8d1ffc7f186692bf3224d7a0c20092430ee2490918da8936c342896e4471142e928b', '914478bee8c75b4309ae2b122e3fe87aebecf5a5370fc41b4ddb723b2afb6c47c0b57894aab2c5c145b797ddb9126e5cca203112105f676414faf6b200daf099dba5eeec33624f5124bfc5f04d821c8e52927810f610b0bca11e0be9f14f3ca695e87a5311660c7628cdba9f5eefb99022ef537b596a16dc8a03ec1fe7d2561711b3302479fb2ff11b7c19fecb1e1882d0e49c1a13635bce60772ba0372c52266d08e1b7f9d8c043069de5723b479ff72c86cea0434229f17d2bdb7d8d1ffc7f186692bf3224d7a0c20092430ee2490918da8936c342896e4471142e928b', [16, 78], '914478bee8c75b4309ae2b122e3fe87ac7ecf5a5370fc41b4ddb723b2afb6c47c0b57894aab2c5c145b797ddb9126e5cca203112105f676414faf6b200daf099dba5eeec33624f5124bfc5f04d82388e52927810f610b0bca11e0be9f14f3ca695e87a5311660c7628cdba9f5eefb99022ef537b596a16dc8a03ec1fe7d2561711b3302479fb2ff11b7c19fecb1e1882d0e49c1a13635bce60772ba0372c52266d08e1b7f9d8c043069de5723b479ff72c86cea0434229f17d2bdb7d8d1ffc7f186692bf3224d7a0c20092430ee2490918da8936c342'],
  [8, 'a59211200e0e3e1942b6df840876db40b967a9b706535330895749e4dedb3caaa2e474ecde57e21852f2fb003540d61a6a001078f6b5c9ed6e678d669bb67bbbb47f1ffdcdb249497afac3133056cb329066a5f4f02e65c005355ec70ba20d9fc4f3cce61f4bd5b90a699192270d2cb6d39d078c7824132d99b36af72f3d7aaf', 'a59211200e0e3e1942b6df840876db40b967a9b706535330895749e4dedb3caaa2e474ecde57e21852f2fb003540d61a6a001078f6b5c9ed6e678d669bb67bbbb47f1ffdcdb249497afac3133056cb329066a5f4f02e65c005355ec70ba20d9fc4f3cce61f4bd5b90a699192270d2cb6d39d078c7824132d99b36af72f3d7aaf60e020429f273dca', '649211200e0e3e1942b6df840876db40b967a9b706535330895749e4dedb3caaa2e474ecde57e21852f2fb003540d61a6a001078f6b5c9ed6e678d669bb67bbbb47f1ffdcdb249497afac3133056cb329066a5f4f02e65c005355ec70ba20d9fc4f3cc4e314bd5b90a699192460d2cb6d39d078c7824132d99b36af72f3d7aaf60e020429f273dca', [0, 99, 100, 108], 'a59211200e0e3e1942b6df840876db40b967a9b706535330895749e4dedb3caaa2e474ecde57e21852f2fb003540d61a6a001078f6b5c9ed6e678d669bb67bbbb47f1ffdcdb249497afac3133056cb329066a5f4f02e65c005355ec70ba20d9fc4f3cce61f4bd5b90a699192270d2cb6d39d078c7824132d99b36af72f3d7aaf'],
  [16, '6aa4c5a537bf7f336c969c89275527d35e7320d0d576d9f77d9ad68f2ba95fd70f4c3b975ede61a634a9271ff84625a360efc475f433006350392fab4dbc35e1a55d34bb34216469a5bf58ea2a7dceeec0023cbf4301fdc3af24fb97083bf5b564afc34894ff2d3897d0ac20dd1970d7798a254a8a31f4dd5cc57d2fe7b6422a0248b8080a80eac4281b6f63e206f12b8ef00b1b51c9de126e0cd7d3ddc10755ad4b9b61d827bd6ec9d7618a47f0ba92013f56ea2725c312d14c6409fca2ea45ef7927ba0f075edb2b8843beab6d4d962e913836ccbf9bbcf4e37b47860806c54479f61c04076c', '6aa4c5a537bf7f336c969c89275527d35e7320d0d576d9f77d9ad68f2ba95fd70f4c3b975ede61a634a9271ff84625a360efc475f433006350392fab4dbc35e1a55d34bb34216469a5bf58ea2a7dceeec0023cbf4301fdc3af24fb97083bf5b564afc34894ff2d3897d0ac20dd1970d7798a254a8a31f4dd5cc57d2fe7b6422a0248b8080a80eac4281b6f63e206f12b8ef00b1b51c9de126e0cd7d3ddc10755ad4b9b61d827bd6ec9d7618a47f0ba92013f56ea2725c312d14c6409fca2ea45ef7927ba0f075edb2b8843beab6d4d962e913836ccbf9bbcf4e37b47860806c54479f61c04076c91e3a77b33177308b8e601da6480ba60', '6aa4c5a537bf7f336c969c89275527d35e7320d0d576d9f77d9ad68f2ba95fd70f4c3b975ede61a634a9271ff84625a360efc475f433006350392fe473bc35e1a55d34bb34216469a5bf58ea2a7dceeec0023cbf4301fdc3af24fb97083bf5b564afc34894ff2d3897d0ac20dd1970d7798a254a8a31f4dd5cc57d2fe7b6422a0247b8080a80eac4281b6f63e206f12b8ef00b1b51c9de126e0cd7d35cc10755ad4b9b61d827bd6ec9d7618a47f0ba92013f56ea2725c3dcd14c6409fca2ea45ef7927ba0f075edb2b8849beab6d4d962e913836ccbf9bbcf4e37b47860806c54479f61c04076c91e3a77b33177308b8e601da6480ba60', [59, 60, 129, 156, 183, 202], '6aa4c5a537bf7f336c969c89275527d35e7320d0d576d9f77d9ad68f2ba95fd70f4c3b975ede61a634a9271ff84625a360efc475f433006350392fab4dbc35e1a55d34bb34216469a5bf58ea2a7dceeec0023cbf4301fdc3af24fb97083bf5b564afc34894ff2d3897d0ac20dd1970d7798a254a8a31f4dd5cc57d2fe7b6422a0248b8080a80eac4281b6f63e206f12b8ef00b1b51c9de126e0cd7d3ddc10755ad4b9b61d827bd6ec9d7618a47f0ba92013f56ea2725c312d14c6409fca2ea45ef7927ba0f075edb2b8843beab6d4d962e913836ccbf9bbcf4e37b47860806c54479f61c04076c'],
  [32, 'b10a98e1e6343fbd8dc7c19a5527e51c6cc73299bfd146e9b320fd016ae8151e2d3baf49bfae868df7493f86800c81c6557d86e05a461ab53f04e916fd140dd23cd3e27138202f1522eb9b238b3dcf9c84e8989900a5feeec24f6e86a169ea2d4cb428', 'b10a98e1e6343fbd8dc7c19a5527e51c6cc73299bfd146e9b320fd016ae8151e2d3baf49bfae868df7493f86800c81c6557d86e05a461ab53f04e916fd140dd23cd3e27138202f1522eb9b238b3dcf9c84e8989900a5feeec24f6e86a169ea2d4cb4285b3a0f1500ae666e7f8449b5478fa34799bc58d7edc0fc93aff63ae00e28e6f3', 'b10a98e14c343fbd8dc7c19a5527e51c6cc73299bfd146e9b320fd016ae8151e2d3bafc3bf82868df7493f61ff0c81c6557d07e05a461ab53f04e916fd140dd23cd3e27138202f1522eb9b238b3dcf9c84e8989900a5feeefc4f6e86a169ea2d4cb4285b3a9e1500ae666e7f8449b52bcaa3c899bc58d7edc0fc93aff6cee00e10e6f3', [4, 35, 37, 43, 44, 50, 88, 101, 111, 112, 114, 125, 128], 'b10a98e1e6343fbd8dc7c19a5527e51c6cc73299bfd146e9b320fd016ae8151e2d3baf49bfae868df7493f86800c81c6557d86e05a461ab53f04e916fd140dd23cd3e27138202f1522eb9b238b3dcf9c84e8989900a5feeec24f6e86a169ea2d4cb428'],
  [16, '80a096376484d9b787f92c3b38ac3134915b19c458ab8533d1a8319f2095acd2d120219a235c1430d035ecd52473d70d9437a5b926eec234577d3a302ac2df3a8b9ce8db146b44c35c62a624479c1bee9ce282915583e9f0ce324467ea34e377447f552de483ed53f6359880b61a3e690cacf6fa90aa1d9344d796d4bd4194631000f9519fd590d7ecaea70751fd00f7eebf167401f53d67565779cc34c5d5758c05687822bfde9c7230bee31f85014bd91ded0761613658eae0f0f494260cee680ae36721ae6633bd', '80a096376484d9b787f92c3b38ac3134915b19c458ab8533d1a8319f2095acd2d120219a235c1430d035ecd52473d70d9437a5b926eec234577d3a302ac2df3a8b9ce8db146b44c35c62a624479c1bee9ce282915583e9f0ce324467ea34e377447f552de483ed53f6359880b61a3e690cacf6fa90aa1d9344d796d4bd4194631000f9519fd590d7ecaea70751fd00f7eebf167401f53d67565779cc34c5d5758c05687822bfde9c7230bee31f85014bd91ded0761613658eae0f0f494260cee680ae36721ae6633bd0290d14380a7f4e6cdd7c9e929285068', '80a096376484d9b787f92c3b38ac3134915b19c458ab8533d1a8319f2095acd2d120219a235c1430d035ecd51d73d70d9437a5b926eec234577d3a302ac2df3a8b9ce8db146b44c35c62a624479c1bee9ce282915583e9f0ce324467ea34e377447f552de483ed53f6359880b61a3e690cacf6fa90aa1d9344d796d4bd4194631000f9519fd590d7ecaea70751fd00f7eebf167401f53d67565779cc34c5d5758c05687822bfde9c7230bee31f85014bd91ded0761613658eae0f0f494260cee680ae36721ae6633bd0290d14380a7f4e6cdd7c9e929285068', [44], '80a096376484d9b787f92c3b38ac3134915b19c458ab8533d1a8319f2095acd2d120219a235c1430d035ecd52473d70d9437a5b926eec234577d3a302ac2df3a8b9ce8db146b44c35c62a624479c1bee9ce282915583e9f0ce324467ea34e377447f552de483ed53f6359880b61a3e690cacf6fa90aa1d9344d796d4bd4194631000f9519fd590d7ecaea70751fd00f7eebf167401f53d67565779cc34c5d5758c05687822bfde9c7230bee31f85014bd91ded0761613658eae0f0f494260cee680ae36721ae6633bd'],
  [10, '11', '11d97e9ad12bd7c632b84d', 'aad97efe312bd7c632b84d', [0, 3, 4], '11'],
];
const HW = '68656c6c6f20776f726c64ed2554c4fdfd89f3a8aa';
const OVER = '3369622062207430616368696e67adcdf6d7';
const SYND1 = [60, 100, 232, 177, 223, 196, 109, 242, 43, 212];
const CRCREF = { // crcmod.predefined name: [CRC of "123456789", of "hello world", of bytes 0..255]
  'CRC-8 (SMBus)': [244, 168, 20], 'CRC-8/MAXIM (1-Wire)': [161, 49, 24], 'CRC-16/ARC': [47933, 14785, 47827], 'CRC-16/CCITT-FALSE': [10673, 61419, 16317],
  'CRC-16/XMODEM': [12739, 15332, 32341], 'CRC-16/MODBUS': [19255, 56775, 56940], 'CRC-32 (zip, PNG, Ethernet)': [3421780262, 222957957, 688229491], 'CRC-32C (Castagnoli)': [3808858755, 3381945770, 2621708363],
};

export default async (check) => {
  const enc = (s) => new TextEncoder().encode(s);
  // Parity
  check('ecc: even parity of 1011001 is 0', parityBit([1, 0, 1, 1, 0, 0, 1]) === 0 && parityBit([1, 0, 1, 1, 0, 0, 1], true) === 1 && parityBit([1, 1, 1]) === 1);
  // Hamming
  check('ecc: Hamming(7,4) 1011 -> 0110011', hammingEncode([1, 0, 1, 1], 3).join('') === '0110011');
  for (const [r, ext] of [[3, false], [3, true], [4, false], [4, true]]) {
    const k = 2 ** r - 1 - r, name = `Hamming(${2 ** r - 1 + (ext ? 1 : 0)},${k})`;
    let singles = 0, doubles = 0, clean = 0, words = 0;
    const datas = r === 3 ? 16 : 64;
    for (let v = 0; v < datas; v++) {
      const data = Array.from({ length: k }, (_, i) => (r === 3 ? (v >> i) & 1 : ((v * 37 + 11) >> (i % 7)) & 1 ^ (i > 6 ? (v >> (i - 7)) & 1 : 0)));
      const c = hammingEncode(data, r, ext); words++;
      const d0 = hammingDecode(c, r, ext); if (d0.status === 'ok' && d0.data.join() === data.join()) clean++;
      for (let i = 0; i < c.length; i++) {
        const e = c.slice(); e[i] ^= 1; const d = hammingDecode(e, r, ext);
        if (d.data.join() === data.join() && d.corrected.join() === c.join() && (d.status === 'corrected' || d.status === 'parity-bit')) singles++;
        if (ext) for (let j = i + 1; j < c.length; j++) { const e2 = e.slice(); e2[j] ^= 1; if (hammingDecode(e2, r, ext).status === 'double') doubles++; }
      }
    }
    const n = 2 ** r - 1 + (ext ? 1 : 0);
    check(`ecc: ${name} clean words decode (${clean}/${words})`, clean === words);
    check(`ecc: ${name} corrects every single error (${singles}/${words * n})`, singles === words * n);
    if (ext) check(`ecc: ${name} detects every double error (${doubles}/${(words * n * (n - 1)) / 2})`, doubles === (words * n * (n - 1)) / 2);
  }
  check('ecc: Hamming syndrome names the flipped position', hammingDecode([0, 1, 1, 0, 1, 1, 1], 3).syndrome === 5);
  check('ecc: wrong number of data bits rejected', (() => { try { hammingEncode([1, 0, 1], 3); return false; } catch { return true; } })());
  // CRC
  for (const s of CRCS) {
    const ref = CRCREF[s.name];
    check(`ecc: ${s.name} check value of "123456789"`, crc(enc('123456789'), s) === s.check && s.check === ref[0]);
    check(`ecc: ${s.name} of "hello world" and bytes 0..255 match crcmod`, crc(enc('hello world'), s) === ref[1] && crc(Uint8Array.from({ length: 256 }, (_, i) => i), s) === ref[2]);
  }
  check('ecc: CRC-32 of the fox matches zlib', crc(enc('The quick brown fox jumps over the lazy dog'), CRCS[6]) === 0x414fa339);
  { const d = crcDivide('11010011101100', '1011'); check('ecc: CRC long division textbook example, remainder 100', d.remainder === '100' && d.codeword === '11010011101100100' && d.steps.length === 9); }
  { const d = crcDivide('11010011101100100', '1011'); check('ecc: codeword divides with remainder 000', d.remainder === '000'); }
  check('ecc: bad generator rejected', (() => { try { crcDivide('101', '0110'); return false; } catch { return true; } })());
  // GF(256)
  check('ecc: GF(256) α^8 = 0x1d', EXP[8] === 0x1d && gmul(0x80, 2) === 0x1d && gdiv(gmul(0x53, 0xca), 0xca) === 0x53);
  check('ecc: RS generator for 2 check bytes is x² + 3x + 2', rsGenerator(2).join() === '1,3,2');
  // Reed-Solomon
  check('ecc: RS(10) of "hello world" = reedsolo', hex(rsEncode([...enc('hello world')], 10)).replace(/ /g, '') === HW);
  RS.forEach(([nsym, m, cw, bad, pos, dec], i) => {
    const c = rsEncode(fromHex(m), nsym);
    check(`ecc: RS case ${i + 1} (${fromHex(m).length}+${nsym} bytes) encodes as reedsolo`, hex(c).replace(/ /g, '') === cw);
    const d = rsDecode(fromHex(bad), nsym);
    check(`ecc: RS case ${i + 1} finds ${pos.length} errors at reedsolo's positions and decodes`, d.ok && d.positions.join() === pos.join() && hex(d.message).replace(/ /g, '') === dec && hex(d.corrected).replace(/ /g, '') === cw);
  });
  check('ecc: RS syndromes match reedsolo', rsSyndromes(fromHex(RS[1][3]), 10).join() === SYND1.join());
  { const d = rsDecode(fromHex(OVER), 4); check('ecc: 3 errors with 4 check bytes reported, as reedsolo', !d.ok && /too many|more than/.test(d.reason)); }
  { const c = rsEncode([...enc('fibub')], 6); const e = c.slice(); e[0] ^= 1; e[4] ^= 0xff; e[10] ^= 7; const d = rsDecode(e, 6); check('ecc: 3 errors corrected with 6 check bytes, including a check byte', d.ok && d.positions.join() === '0,4,10' && d.magnitudes.join() === '1,255,7' && new TextDecoder().decode(Uint8Array.from(d.message)) === 'fibub'); }
  check('ecc: RS too long rejected', (() => { try { rsEncode(new Array(250).fill(1), 10); return false; } catch (e) { return /at most 255/.test(e.message); } })());
  check('ecc: hex reader', readHex('0x4f, 6b').join() === '79,107' && readHex('4f6b').join() === '79,107' && (() => { try { readHex('zz'); return false; } catch { return true; } })());

  // New with the article on the diagonal Hamming memory code (ETASR 15(5): 28201-28207, doi:10.48084/etasr.12069):
  // the paper's 56-bit word is eight interleaved Hamming (7,4) words, 32 data bits plus 24 check bits.
  check('ecc: Hamming (7,4) syndrome equals the position of a single error, for all seven positions', (() => {
    const cw = hammingEncode([1, 0, 1, 1], 3);
    for (let p = 1; p <= 7; p++) { const r = cw.slice(); r[p - 1] ^= 1; const d = hammingDecode(r, 3); if (d.syndrome !== p || d.position !== p || d.status !== 'corrected') return false; }
    return true;
  })());
  {
    const payload = [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1];
    const stored = Array.from({ length: 8 }, (_, j) => payload.slice(4 * j, 4 * j + 4)).flatMap((b) => hammingEncode(b, 3));
    const decode = (bits) => Array.from({ length: 8 }, (_, j) => hammingDecode(bits.slice(7 * j, 7 * j + 7), 3));
    const ok = (bits) => { const got = decode(bits).flatMap((d) => d.data); return got.length === 32 && got.every((v, i) => v === payload[i]); };
    check('ecc: eight diagonals of Hamming (7,4) store 32 data bits in 56 bits with 24 check bits', stored.length === 56 && stored.length - 32 === 24 && ok(stored));
    check('ecc: the diagonal word recovers the data after every one of its 56 single-bit errors', (() => {
      for (let p = 0; p < 56; p++) { const r = stored.slice(); r[p] ^= 1; if (!ok(r)) return false; }
      return true;
    })());
    // Every double error is corrected exactly when the two bits fall on different diagonals: C(8,2) x 7^2 of the
    // C(56,2) pairs. The rest are miscorrected with no flag, because a plain (7,4) code has no double-error syndrome.
    let good = 0, silent = 0, flagged = 0, total = 0;
    for (let a = 0; a < 56; a++) for (let b = a + 1; b < 56; b++) {
      total++; const r = stored.slice(); r[a] ^= 1; r[b] ^= 1;
      if (ok(r)) good++; else if (decode(r).some((d) => d.status === 'double')) flagged++; else silent++;
    }
    const pairs = (8 * 7) / 2 * 7 ** 2; // C(8,2) x 7^2
    check('ecc: of the 1,540 double errors, C(8,2) x 7^2 are corrected and the rest are silently miscorrected',
      total === (56 * 55) / 2 && good === pairs && silent === total - pairs && flagged === 0);
  }
};
