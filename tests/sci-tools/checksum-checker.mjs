// #818 checksum checker: MD5 and CRC32 (written here) and SHA-1/256/512 (Web Crypto) against Python hashlib and
// zlib.crc32 (EXP, from tests vectors including RFC 1321's and two pseudo-random blobs of 1,000,003 and 200,000 bytes),
// manifests against GNU coreutils sha256sum output (and checked by hand with sha256sum -c, md5sum -c and the Python
// bagit library's Bag.validate), and checking files against a manifest.
import { Md5, Crc32, hashBlob, makeManifest, parseManifest, verify, manifestName, payloadOxum, ALGS } from '../../src/lib/sci/checksum.ts';

const EXP = {"empty": {"md5": "d41d8cd98f00b204e9800998ecf8427e", "sha1": "da39a3ee5e6b4b0d3255bfef95601890afd80709", "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "sha512": "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e", "crc32": "00000000"}, "a": {"md5": "0cc175b9c0f1b6a831c399e269772661", "sha1": "86f7e437faa5a7fce15d1ddcb9eaeaea377667b8", "sha256": "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb", "sha512": "1f40fc92da241694750979ee6cf582f2d5d7d28e18335de05abc54d0560e0f5302860c652bf08d560252aa5e74210546f369fbbbce8c12cfc7957b2652fe9a75", "crc32": "e8b7be43"}, "abc": {"md5": "900150983cd24fb0d6963f7d28e17f72", "sha1": "a9993e364706816aba3e25717850c26c9cd0d89d", "sha256": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", "sha512": "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f", "crc32": "352441c2"}, "md": {"md5": "f96b697d7cb7938d525a2f31aaf161d0", "sha1": "c12252ceda8be8994d5fa0290a47231c1d16aae3", "sha256": "f7846f55cf23e14eebeab5b4e1550cad5b509e3348fbc4efa3a1413d393cb650", "sha512": "107dbf389d9e9f71a3a95f6c055b9251bc5268c2be16d6c13492ea45b0199f3309e16455ab1e96118e8a905d5597b72038ddb372a89826046de66687bb420e7c", "crc32": "20159d7f"}, "alpha": {"md5": "c3fcd3d76192e4007dfb496cca67e13b", "sha1": "32d10c7b8cf96570ca04ce37f2a19d84240d3a89", "sha256": "71c480df93d6ae2f1efad1447c66c9525e316218cf51fc8d9ed832f2daf18b73", "sha512": "4dbff86cc2ca1bae1e16468a05cb9881c97f1753bce3619034898faa1aabe429955a1bf8ec483d7421fe3c1646613a59ed5441fb0f321389f77f48a879c7b1f1", "crc32": "4c2750bd"}, "digits": {"md5": "57edf4a22be3c955ac49da2e2107b67a", "sha1": "50abf5706a150990a08b2c5ea40fa0e585554732", "sha256": "f371bc4a311f2b009eef952dd83ca80e2b60026c8e935592d0f9c308453c813e", "sha512": "72ec1ef1124a45b047e8b7c75a932195135bb61de24ec0d1914042246e0aec3a2354e093d76f3048b456764346900cb130d2a4fd5dd16abb5e30bcb850dee843", "crc32": "7ca94a72"}, "nine": {"md5": "25f9e794323b453885f5181f1b624d0b", "sha1": "f7c3bc1d808e04732adf679965ccc34ca7ae3441", "sha256": "15e2b0d3c33891ebb0f1ef609ec419420c20e320ce94c65fbc8c3312448eb225", "sha512": "d9e6762dd1c8eaf6d61b3c6192fc408d4d6d5f1176d0c29169bc24e71c3f274ad27fcd5811b313d681f7e55ec02d73d499c95455b6b5bb503acf574fba8ffe85", "crc32": "cbf43926"}, "b55": {"md5": "04364420e25c512fd958a70738aa8f72", "sha1": "cef734ba81a024479e09eb5a75b6ddae62e6abf1", "sha256": "d5e285683cd4efc02d021a5c62014694958901005d6f71e89e0989fac77e4072", "sha512": "db9981645857e59805132f7699e78bbcf39f69380a41aac8e6fa158a0593f2017ffe48764687aa855dae3023fcceefd51a1551d57730423df18503e80ba381ba", "crc32": "ce74275c"}, "b56": {"md5": "668a72d5ba17f08e62dabcafad6db14b", "sha1": "901305367c259952f4e7af8323f480d59f81335b", "sha256": "04c26261370ee7541549d16dee320c723e3fd14671e66a099afe0a377c16888e", "sha512": "a9436ec7761f9f0d5fa48e652d72b54622f763b36106e6551900b32f6cd7f4d88dbeaadeb866d7f5311663eda3bbcda04ffb5a8e6779e14b84e95da5327c083e", "crc32": "eecf7f7b"}, "b64": {"md5": "c1bb4f81d892b2d57947682aeb252456", "sha1": "bb2fa3ee7afb9f54c6dfb5d021f14b1ffe40c163", "sha256": "7ce100971f64e7001e8fe5a51973ecdfe1ced42befe7ee8d5fd6219506b5393c", "sha512": "791c91ff44685987a5c01d2811eede6f3a28d65e43709953c295931afc4941251e3a5dccbacabaf01dd729589b1c4d47da93f6991c414f21188fb8449a2d1064", "crc32": "3ad2ac12"}, "r1": {"md5": "23f5128aaab7892da31968806cf974ad", "sha1": "8914871b2cb30b38d6bab7089e126d771a6c0826", "sha256": "e79a056f926f74ee3bbcdd84e3c53729cfafa0b77ebbd9b8a5894992af76e1b6", "sha512": "9464cf4aef1900389fb4c784279d98cfba0c1e0b7d475ca71b5c876fdc99380c789c07c1f7564096b4c40fb8bdcea90e2d8f372628971534922ab1caf60f65f8", "crc32": "3bf55689"}, "r2": {"md5": "1469adaf158a7c22b8cc4ef4ed9b9214", "sha1": "80a168789d54b4e229cb6d61ecf4d12f09fcb19c", "sha256": "db052f0b1f1796431bf77794fa058b004aafb9ef050a288f1aa2e566554121f2", "sha512": "d3d5926bd6af959a9ccdc38275d6cd7ce0092d89fc403efd91853384ad44e777f8e4a37142376297a03e9a05b809de988b58bc3f84669eed0559d23600862022", "crc32": "38cd8fa6"}};
const prng = (n, seed) => { let x = seed >>> 0; const out = new Uint8Array(n); for (let i = 0; i < n; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; out[i] = x & 0xff; } return out; };
const enc = (s) => new TextEncoder().encode(s);
const VEC = { empty: enc(''), a: enc('a'), abc: enc('abc'), md: enc('message digest'), alpha: enc('abcdefghijklmnopqrstuvwxyz'), digits: enc('1234567890'.repeat(8)), nine: enc('123456789'), b55: enc('x'.repeat(55)), b56: enc('x'.repeat(56)), b64: enc('x'.repeat(64)), r1: prng(1000003, 2463534242), r2: prng(200000, 99) };

export default async (check, h) => {
  for (const [k, v] of Object.entries(VEC)) {
    const h = await hashBlob(new Blob([v]), ALGS);
    check(`checksum: ${k} (${v.length} bytes) all five match hashlib/zlib`, ALGS.every((a) => h[a] === EXP[k][a]));
  }
  check('checksum: RFC 1321 MD5("abc") and CRC32 check value', new Md5().update(enc('abc')).digest() === '900150983cd24fb0d6963f7d28e17f72' && new Crc32().update(enc('123456789')).digest() === 'cbf43926');
  // Feeding in odd chunk sizes gives the same answer (streaming across 64-byte blocks).
  { const v = VEC.r2; for (const step of [1, 7, 63, 64, 65, 1000, 65537]) { const m = new Md5(), c = new Crc32(); for (let i = 0; i < v.length; i += step) { m.update(v.subarray(i, i + step)); c.update(v.subarray(i, i + step)); } check(`checksum: chunks of ${step} bytes`, m.digest() === EXP.r2.md5 && c.digest() === EXP.r2.crc32); } }
  // hashBlob streams MD5/CRC32 through 8 MB slices; a 20 MB blob crosses two chunk edges.
  { const big = new Uint8Array(20 * 1024 * 1024); for (let i = 0; i < big.length; i++) big[i] = (i * 31 + (i >>> 10)) & 0xff;
    const a = await hashBlob(new Blob([big]), ['md5', 'crc32']), b = { md5: new Md5().update(big).digest(), crc32: new Crc32().update(big).digest() };
    let seen = 0; await hashBlob(new Blob([big]), ['crc32'], (d) => { seen = d; });
    check('checksum: streamed 20 MB in chunks equals one pass', a.md5 === b.md5 && a.crc32 === b.crc32 && seen === big.length); }
  // Manifests.
  const files = [{ path: 'raw/b.csv', hash: 'bb'.repeat(32) }, { path: 'a.txt', hash: 'aa'.repeat(32) }];
  check('checksum: sha256sum format, sorted, two spaces', makeManifest(files, 'sha256', 'gnu') === `${'aa'.repeat(32)}  a.txt\n${'bb'.repeat(32)}  raw/b.csv\n`);
  check('checksum: BSD tag format as sha256sum --tag', makeManifest([{ path: 'x.txt', hash: '98ea6e4f216f2fb4b69fff9b3a44842c38686ca685f3f55dc48c5d3fb1107be4' }], 'sha256', 'bsd') === 'SHA256 (x.txt) = 98ea6e4f216f2fb4b69fff9b3a44842c38686ca685f3f55dc48c5d3fb1107be4\n');
  check('checksum: backslash in a name escaped as coreutils does', makeManifest([{ path: 'we\\ird', hash: 'c62016d0f8ee333350283fd879b50b692932e932794e5d686f7d37d67484e199' }], 'sha256', 'gnu') === '\\c62016d0f8ee333350283fd879b50b692932e932794e5d686f7d37d67484e199  we\\\\ird\n');
  check('checksum: BagIt manifest under data/ with % encoded', makeManifest([{ path: '50%\nx.txt', hash: 'ab'.repeat(16) }], 'md5', 'bagit') === `${'ab'.repeat(16)} data/50%25%0Ax.txt\n` && manifestName('md5', 'bagit') === 'manifest-md5.txt' && manifestName('sha256', 'gnu') === 'SHA256SUMS.txt');
  check('checksum: BSD tag with a backslash name as sha256sum --tag', makeManifest([{ path: 'we\\ird', hash: 'e05af7f3bcaa5767face84e2239b4744' }], 'md5', 'bsd') === '\\MD5 (we\\\\ird) = e05af7f3bcaa5767face84e2239b4744\n' && parseManifest('\\MD5 (we\\\\ird) = e05af7f3bcaa5767face84e2239b4744').entries[0].path === 'we\\ird');
  check('checksum: Payload-Oxum', payloadOxum([10, 20, 5]) === '35.3');
  // Parsing.
  { const p = parseManifest(makeManifest(files, 'sha256', 'gnu')); check('checksum: parse GNU', p.alg === 'sha256' && p.style === 'gnu' && p.entries.length === 2 && p.bad.length === 0); }
  { const p = parseManifest('\\c62016d0f8ee333350283fd879b50b692932e932794e5d686f7d37d67484e199  we\\\\ird\n'); check('checksum: parse escaped GNU name', p.entries[0].path === 'we\\ird'); }
  { const p = parseManifest('764EFA883DDA1E11DB47671C4A3BBD9E *x.txt\n# comment\n\nnot a line\n'); check('checksum: parse binary-mode md5sum, upper case, bad line reported', p.alg === 'md5' && p.entries[0].path === 'x.txt' && p.entries[0].hash === '764efa883dda1e11db47671c4a3bbd9e' && p.bad.join() === '4'); }
  { const p = parseManifest('SHA256 (x.txt) = 98ea6e4f216f2fb4b69fff9b3a44842c38686ca685f3f55dc48c5d3fb1107be4\nMD5 (y) = 764efa883dda1e11db47671c4a3bbd9e'); check('checksum: parse BSD tags with two algorithms', p.style === 'bsd' && p.algs.length === 2 && p.alg === 'sha256'); }
  { const p = parseManifest(`${'ab'.repeat(16)} data/50%25%0Ax.txt\n`, 'manifest-md5.txt'); check('checksum: parse BagIt', p.style === 'bagit' && p.alg === 'md5' && p.entries[0].path === 'data/50%\nx.txt'); }
  { const p = parseManifest('  e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 '); check('checksum: bare checksum', p.style === 'bare' && p.alg === 'sha256' && p.entries[0].path === ''); }
  // Verifying.
  { const man = [{ path: 'a.txt', hash: '1' }, { path: 'raw/b.csv', hash: '2' }, { path: 'c.txt', hash: '3' }];
    const have = [{ path: 'bag/data/a.txt', hash: '1' }, { path: 'bag/data/raw/b.csv', hash: '9' }, { path: 'bag/data/d.txt', hash: '4' }];
    const r = verify(man.map((m) => ({ ...m, path: 'data/' + m.path })), have);
    check('checksum: verify match / mismatch / missing / extra with a picked folder', r.map((x) => x.status).join() === 'match,mismatch,missing,extra' && r[1].actual === '9' && r[1].expected === '2');
    const r2 = verify(man, [{ path: 'a.txt', hash: '1' }]);
    check('checksum: verify by plain names', r2.filter((x) => x.status === 'missing').length === 2 && r2[0].status === 'match');
    check('checksum: bare checksum against one file', verify([{ path: '', hash: '5' }], [{ path: 'f.iso', hash: '5' }])[0].status === 'match' && verify([{ path: '', hash: '5' }], [{ path: 'f', hash: '5' }, { path: 'g', hash: '5' }])[0].status === 'missing');
    check('checksum: ambiguous suffix not guessed', verify([{ path: 'x.txt', hash: '1' }], [{ path: 'a/x.txt', hash: '1' }, { path: 'b/x.txt', hash: '1' }])[0].status === 'missing'); }

  // --- The two published SHA-256 test vectors of blog/discoveries/sha256-asic-throughput-and-test-vectors
  // (Franck et al. 2023, Computers 13(1):9, doi:10.3390/computers13010009, CC BY 4.0), and the padding rule
  // and avalanche the same article measures.
  {
    const sha = async (b) => (await hashBlob(new Blob([b]), ['sha256'])).sha256;
    const V1 = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
    const V2 = '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1';
    const clean = 'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq';
    const spaced = 'abcdbcdecdefdefgefghfghighij   hijkijkljklmklmnlmnomnopnopq';
    check('checksum: the published SHA-256 test vectors for "abc" and the 56-byte message reproduce', (await sha(enc('abc'))) === V1 && (await sha(enc(clean))) === V2);
    check('checksum: the same message with the space run printed on the publisher page does NOT give that digest', (await sha(enc(spaced))) !== V2 && clean.length === 56 && spaced.length === 59);
    check('checksum: CRC32 and MD5 of "abc" are 352441c2 and 900150983cd24fb0d6963f7d28e17f72', new Crc32().update(enc('abc')).digest() === '352441c2' && new Md5().update(enc('abc')).digest() === '900150983cd24fb0d6963f7d28e17f72');
    // Padding: one 0x80 byte, zeros and a 64-bit length, so L bytes need ceil((L+9)/64) blocks.
    const blocks = (L) => Math.ceil((L + 9) / 64);
    check('checksum: the 512-bit block count is ceil((L+9)/64), so 55 bytes cost one block and 56 cost two', blocks(55) === 1 && blocks(56) === 2 && blocks(3) === 1 && blocks(119) === 2 && blocks(120) === 3);
    // Avalanche: flipping one input bit should move about half of the 256 digest bits. The bound below comes
    // from the binomial standard deviation of sqrt(256)/2 = 8, not from the measured value.
    const base = new Uint8Array(64);
    base.set(enc('fibub.com checks published numbers, one bit at a time. Pad me.').slice(0, 64));
    const popXor = (a, b) => { let n = 0; for (let i = 0; i < 64; i += 2) { let x = parseInt(a.slice(i, i + 2), 16) ^ parseInt(b.slice(i, i + 2), 16); while (x) { n += x & 1; x >>= 1; } } return n; };
    const d0 = await sha(base);
    let total = 0, lo = 256, hi = 0;
    for (let b = 0; b < 512; b++) { const m = base.slice(); m[b >> 3] ^= 1 << (7 - (b & 7)); const c = popXor(d0, await sha(m)); total += c; lo = Math.min(lo, c); hi = Math.max(hi, c); }
    check(`checksum: every one of 512 single-bit flips moves 90 to 166 of the 256 digest bits (saw ${lo} to ${hi})`, lo >= 90 && hi <= 166);
    h.near('checksum: the mean over 512 flips is half the digest', total / 512, 128, 2);
  }
};
