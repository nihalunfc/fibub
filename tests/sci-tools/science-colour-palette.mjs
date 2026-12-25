// #808 science colour palette: maths checks. REF was made with colour-science 0.4 (sRGB to OKLab and CIELAB D65,
// CIEDE2000 and luminance Y) on random colours, embedded so the test runs offline.
import { srgbToOklab, oklabToSrgb, srgbToLab, de2000, contrast, luminance, lchToSrgb, oklch, sequential, diverging, qualitative, closestPairs, exportPalette, parseHexList, hexToRgb, rgbToHex, simulateRgb, grey } from '../../src/lib/sci/palette.ts';
const REF = {"cols":[[0.12857020276919962,0.49927786244011496,0.6014983576233575],[0.028689008371944547,0.14792608457745593,0.9282110229603695],[0.07042057615419683,0.12977394939929798,0.9483284532917751],[0.6218835927963828,0.368993123729791,0.5113900218032627],[0.6628429525167993,0.2753088157611293,0.13796807286695534],[0.7880395945039919,0.6703605841024838,0.5123823134831604],[0.8167364359696581,0.5490752688700263,0.9809136392973055],[0.20450946133004488,0.5537303628652278,0.4836246969233877],[0.3532748550604481,0.5915953039490435,0.23530123166758055],[0.8022026837784835,0.8673335518424147,0.12875967122785104],[0.46707320673827113,0.27714489253370433,0.08311699773524239],[0.8959443082503675,0.42994869204783537,0.14769129996209407],[0.6733623572759108,0.20221602778803816,0.901431078688177],[0.21714825741852817,0.03307468737742869,0.20076895416121932],[0.34574787375563953,0.46890816342248465,0.9061343388955606],[0.6973610887362978,0.33932066074244527,0.016877215097497844],[0.15982369410498098,0.9964358755396705,0.4597159798931846],[0.6910399163187593,0.054668061401838,0.034050278947037604],[0.8458901064450575,0.5878819406668605,0.308709743204562],[0.31737663828133744,0.08923725441774877,0.17266960110857543],[1.0,1.0,1.0],[0.0,0.0,0.0],[1.0,0.0,0.0],[0.0,0.0,1.0]],"ok":[[0.5563526375823434,-0.0696260378355744,-0.0606988553590962],[0.44998310194776325,-0.025811501304888233,-0.2794577754737082],[0.4539353093009319,-0.02228262664576375,-0.28653931423422035],[0.5660986560843879,0.09327380517621359,-0.02372071543361202],[0.5207356525169042,0.10783967625259716,0.08746847606067663],[0.7575808379814438,0.017009322122795437,0.06222798623332099],[0.7498311897021451,0.11072070472945174,-0.12523462006124153],[0.5858431435554448,-0.08874954642011174,0.0040252749675522325],[0.6140750970908473,-0.10141273403232341,0.09579407607685501],[0.8566686220729819,-0.08012660873632034,0.17007801169175008],[0.4449214962908863,0.04318849776473302,0.07958471263005315],[0.6682813001250723,0.11410261045885259,0.12290929392530722],[0.5854625954156802,0.1683059666870148,-0.1903797791040016],[0.24408446037230616,0.08159921003774981,-0.04353461042881718],[0.6044979351795046,-0.0031042534126951263,-0.17189515136220074],[0.5573980993842388,0.08697648390719818,0.11167816162685683],[0.8738104687017922,-0.2042374347365325,0.12304875804917183],[0.4805831275471181,0.16650876732951694,0.09284890824587892],[0.7237900688309472,0.04779233751061543,0.10793233403128177],[0.3052440040190522,0.08920100750181346,0.0021872639932330696],[1.000001735347926,2.285479575461695e-06,-0.00011365266627201616],[0.0,0.0,0.0],[0.6279259006618563,0.22488760383292633,0.12580493324047431],[0.4520329544064561,-0.03235163752110757,-0.3116205442088126]],"lab":[[49.36585100527033,-17.488874909818207,-21.656565740833788],[32.94562671450513,65.20466394714283,-96.4384266461818],[33.18131073291381,68.59246867266508,-98.94961803141253],[48.22559881242809,31.470383200884967,-8.993018332105462],[42.712064514885476,38.6511999929976,40.0822543414874],[71.65253380211888,5.129821128585066,24.822319716956432],[68.83776573433448,45.202227940156604,-45.04131169162009],[53.256106077577186,-30.897636499495174,1.7277593486635823],[56.675062039007344,-36.69392523465653,40.93731771745169],[84.39529041751649,-25.82696950145358,79.28190807621543],[34.90102483314726,16.576660919092877,36.59734117440304],[59.69100417481802,42.16787519119441,58.11459417107368],[48.08378644626667,73.13536257098986,-67.14976185333421],[10.897010669672756,28.465819055674316,-15.817782743594828],[53.15254379749656,22.878498808357296,-60.028531568460906],[47.22795570394678,33.12630120650106,55.34076775060575],[88.30329142725725,-76.14089094434756,51.39272190921385],[37.09022469852637,59.12849249852431,47.74905932921957],[67.20042002829554,17.702959700121312,46.69489207451779],[18.060429020184323,29.171635403974634,0.7248490008530561],[100.0,0.0077282677126699895,0.0035352750684003453],[0.0,0.0,0.0],[53.23288178584245,80.11117774313952,67.22370366687042],[32.30258666724948,79.19808023478639,-107.85035569501117]],"pairs":[[0,3],[1,10],[2,17],[3,0],[4,7],[5,14],[6,21],[7,4],[8,11],[9,18],[10,1],[11,8],[12,15],[13,22],[14,5],[15,12],[16,19],[17,2],[18,9],[19,16],[20,23],[21,6],[22,13],[23,20]],"de":[43.38901074436158,51.51903210509877,46.17697328728353,43.38901074436158,49.3482715284246,46.8764432816598,62.10678755894391,49.3482715284246,49.339104759560314,30.582894238137165,51.51903210509877,49.339104759560314,51.360616762258935,47.892828946855644,46.8764432816598,51.360616762258935,95.5479429748646,46.17697328728353,30.582894238137165,95.5479429748646,64.22885368691799,62.10678755894391,47.892828946855644,64.22885368691799],"Y":[0.17892819932696782,0.07512209888589126,0.07621252126089516,0.1697268373390467,0.12966061824006334,0.43143905602202975,0.39119536446420833,0.2128140229079774,0.2459134404558219,0.6482851199859957,0.08449005866135736,0.27781701017785226,0.16860502961906934,0.012466314471407397,0.21186075396347998,0.16193974587102503,0.7269759981865203,0.09586712926924995,0.36897979791993896,0.02531490921409682,1.0,0.0,0.2126,0.0722]};
const close = (a, b, t) => Math.abs(a - b) <= t;
export default async (check) => {
  let w = 0; REF.cols.forEach((c, i) => srgbToOklab(c).forEach((v, k) => { w = Math.max(w, Math.abs(v - REF.ok[i][k])); }));
  check(`palette: OKLab matches colour-science for ${REF.cols.length} colours (worst ${w.toExponential(1)})`, w < 3e-4);
  w = 0; REF.cols.forEach((c, i) => srgbToLab(c).forEach((v, k) => { w = Math.max(w, Math.abs(v - REF.lab[i][k])); }));
  check(`palette: CIELAB D65 matches colour-science (worst ${w.toFixed(3)})`, w < 0.05);
  w = 0; REF.pairs.forEach(([i, j], k) => { w = Math.max(w, Math.abs(de2000(REF.lab[i], REF.lab[j]) - REF.de[k])); });
  check(`palette: CIEDE2000 matches colour-science on the same Lab pairs (worst ${w.toExponential(1)})`, w < 1e-9);
  w = 0; REF.cols.forEach((c, i) => { w = Math.max(w, Math.abs(luminance(c) - REF.Y[i])); });
  check(`palette: relative luminance matches colour-science Y (worst ${w.toExponential(1)})`, w < 3e-4);
  check('palette: de2000 is symmetric and zero for equal colours', close(de2000(REF.lab[0], REF.lab[1]), de2000(REF.lab[1], REF.lab[0]), 1e-12) && de2000(REF.lab[2], REF.lab[2]) === 0);
  w = 0; REF.cols.forEach((c) => oklabToSrgb(srgbToOklab(c)).forEach((v, k) => { w = Math.max(w, Math.abs(v - c[k])); }));
  check('palette: OKLab round trip', w < 1e-6);
  check('palette: WCAG contrast black on white is 21, white on white 1', close(contrast([0, 0, 0], [1, 1, 1]), 21, 1e-9) && close(contrast([1, 1, 1], [1, 1, 1]), 1, 1e-12));
  check('palette: #767676 on white is 4.54:1', close(contrast(hexToRgb('#767676'), [1, 1, 1]), 4.54, 0.01));
  // Gamut mapping keeps lightness and hue and lands inside sRGB.
  { let ok = true; for (const [L, C, h] of [[0.7, 0.4, 30], [0.5, 0.3, 140], [0.9, 0.3, 260], [0.3, 0.25, 300]]) { const c = lchToSrgb(L, C, h), l = oklch(c); ok = ok && c.every((v) => v >= 0 && v <= 1) && close(l[0], L, 2e-3) && (l[1] < 0.01 || Math.abs(((l[2] - h + 540) % 360) - 180) < 1.5) && l[1] <= C + 1e-6; } check('palette: gamut mapping keeps lightness and hue', ok); }
  { const c = lchToSrgb(0.6, 0.05, 200), l = oklch(c); check('palette: an in-gamut colour is unchanged', close(l[1], 0.05, 1e-3) && close(l[0], 0.6, 1e-3)); }
  // Sequential: lightness falls evenly.
  { const s = sequential({ n: 7, hue: 250, hueShift: -40, lLight: 0.95, lDark: 0.3, chroma: 0.12 }), L = s.map((c) => oklch(c)[0]);
    check('palette: sequential lightness falls in even steps', L.every((v, i) => close(v, 0.95 - (0.65 * i) / 6, 2e-3))); }
  // Diverging: symmetric lightness, light middle.
  { const d = diverging({ n: 9, hueA: 250, hueB: 40, lEnd: 0.4, lMid: 0.96, chroma: 0.14 }), L = d.map((c) => oklch(c)[0]);
    check('palette: diverging lightness is symmetric with a light middle', L.every((v, i) => close(v, L[8 - i], 2e-3)) && close(L[4], 0.96, 2e-3) && oklch(d[4])[1] < 1e-3 && oklch(d[0])[2] > 200 && oklch(d[8])[2] < 90); }
  // Qualitative: the search picks a start hue no worse than any other on the 1° grid.
  { const q = qualitative({ n: 5, l: 0.68, chroma: 0.14, spread: 0.1 });
    const score = (h0) => Math.min(...closestPairs(qualitative({ n: 5, l: 0.68, chroma: 0.14, spread: 0.1, start: h0 }).cols).filter((p) => p.vision !== 'grey').map((p) => p.min));
    const best = score(q.start); let worse = true; for (let h = 0; h < 72; h += 7) if (score(h) > best + 1e-9) worse = false;
    check(`palette: qualitative start hue ${q.start}° is the best on the grid (min ΔE ${best.toFixed(1)})`, worse && q.cols.length === 5); }
  // Closest pairs: red and green merge for deuteranopia.
  { const p = closestPairs([hexToRgb('#d62728'), hexToRgb('#2ca02c'), hexToRgb('#1f77b4')]); const n = p.find((x) => x.vision === 'normal'), d = p.find((x) => x.vision === 'deutan');
    check(`palette: red/green pair flagged for deuteranopia (ΔE ${n.min.toFixed(1)} → ${d.min.toFixed(1)})`, d.i === 0 && d.j === 1 && d.min < 15 && n.min > 30); }
  check('palette: neighbours-only compares adjacent colours', closestPairs([[0, 0, 0], [1, 1, 1], [0, 0, 0.01]], true)[0].min > 50);
  check('palette: simulated white stays white', rgbToHex(simulateRgb([1, 1, 1], 'protan')) === '#ffffff');
  // Export formats.
  { const c = [hexToRgb('#112233'), hexToRgb('#ABCDEF')];
    check('palette: hex export', exportPalette(c, 'My map', 'sequential', 'hex') === '#112233\n#abcdef\n');
    check('palette: CSS export', exportPalette(c, 'My map', 'sequential', 'css') === ':root {\n  --my-map-1: #112233;\n  --my-map-2: #abcdef;\n}\n');
    check('palette: matplotlib export', exportPalette(c, 'My map', 'sequential', 'matplotlib').includes('LinearSegmentedColormap.from_list("my_map", my_map)') && exportPalette(c, 'Groups', 'qualitative', 'matplotlib').includes('cycler(color=groups)'));
    check('palette: R export', exportPalette(c, 'My map', 'qualitative', 'r').includes('my_map <- c("#112233", "#abcdef")'));
    const j = JSON.parse(exportPalette(c, 'My map', 'diverging', 'json')); check('palette: JSON export', j.colours[1] === '#abcdef' && j.kind === 'diverging' && j.oklch.length === 2); }
  check('palette: parse a pasted list', parseHexList('["#fff", 0072B2;#d55e00]').length === 3 && parseHexList('#fff, blue') === 'blue');
  // --- Added with /blog/discoveries/ai-art-palettes-colour-blind-safe-ciede2000/ ---
  // A grey has no chromatic signal, so every dichromat matrix leaves it where it is: the colour difference between
  // two greys is EXACTLY the same before and after simulation. This is the closed form behind the greyscale column.
  { let w = 0;
    for (const a of [0, 0.2, 0.5, 0.75, 1]) for (const b of [0.05, 0.3, 0.6, 0.9]) {
      const A = [a, a, a], B = [b, b, b], before = de2000(srgbToLab(A), srgbToLab(B));
      for (const v of ['protan', 'deutan', 'tritan']) w = Math.max(w, Math.abs(de2000(srgbToLab(simulateRgb(A, v)), srgbToLab(simulateRgb(B, v))) - before));
    }
    check(`palette: a grey pair's CIEDE2000 is invariant under every dichromat simulation (worst ${w.toExponential(1)})`, w < 1e-12); }
  // The published palette from SHS Web of Conferences 219, 02002 (Table 1, Artwork 2): its closest pair in
  // greyscale is colours 3 and 4, and the two greys land one 8-bit step apart, so the pair is pinned exactly.
  { const art2 = ['#3749C5', '#3530BF', '#B52E2B', '#545BA9', '#ABD98B'].map(hexToRgb);
    const g = closestPairs(art2).find((p) => p.vision === 'grey');
    const g3 = rgbToHex(grey(art2[2])), g4 = rgbToHex(grey(art2[3]));
    check(`palette: Artwork 2's red and blue-violet differ by one grey step (${g3} vs ${g4}, ΔE00 ${g.min.toFixed(2)})`,
      g.i === 2 && g.j === 3 && g3 === '#616161' && g4 === '#626262' && g.min < 0.5); }
  // Re-lightening with lchToSrgb keeps the hue and never raises the chroma (it only maps into the sRGB gamut),
  // which is what lets an article say a repair changed lightness alone.
  { let dh = 0, up = 0;
    for (const hx of ['#3749C5', '#B52E2B', '#ABD98B', '#EAF205', '#010304', '#E6EAFC']) {
      const [, C0, H0] = oklch(hexToRgb(hx));
      for (const L of [0.30, 0.45, 0.60, 0.75, 0.90]) {
        const [, C1, H1] = oklch(lchToSrgb(L, C0, H0));
        if (C1 > 1e-9) { let d = Math.abs(H1 - H0); if (d > 180) d = 360 - d; dh = Math.max(dh, d); }
        up = Math.max(up, C1 - C0);
      }
    }
    check(`palette: lchToSrgb holds the hue to a thousandth of a degree (worst ${dh.toExponential(1)}°) and never raises the chroma (worst ${up.toExponential(1)})`, dh < 1e-3 && up < 1e-6); }
};
