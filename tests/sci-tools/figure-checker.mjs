// #805 figure checker: maths checks. The fixtures were made with Pillow (files and the DPI Pillow reads back) and
// DaltonLens-Python 0.1.5 (Viénot 1999 simulator, Smith-Pokorny LMS on sRGB), embedded so the test runs offline.
import { readMeta, setPngDpi, setJpegDpi, checkTargets, parseTargets, dpiAt, printMm, pxFor, dichromatMatrix, simulate, simulateHex, greyscale, svgLengthMm, toLinear, XYZ_FROM_RGB } from '../../src/lib/sci/figcheck.ts';
const REF = {"files":{"png300":"iVBORw0KGgoAAAANSUhEUgAAAAUAAAADCAIAAADUVFKvAAAACXBIWXMAAC4jAAAuIwF4pT92AAAAO0lEQVR4nAEwAM//AItK5fGpQQaglWomr7zNrwRaGBQZ6x5Q/zHYAaQZ3sMCwtdMR6OvQx8RCg29JZ2qELMU3pVQPMAAAAAASUVORK5CYII=","pngnone":"iVBORw0KGgoAAAANSUhEUgAAAAUAAAADCAIAAADUVFKvAAAAO0lEQVR4nAEwAM//AItK5fGpQQaglWomr7zNrwRaGBQZ6x5Q/zHYAaQZ3sMCwtdMR6OvQx8RCg29JZ2qELMU3pVQPMAAAAAASUVORK5CYII=","jpg600":"/9j/4AAQSkZJRgABAQECWAJYAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAADAAUDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwBvhPULpWeZZ3WSa3TeRxnbPcKvHbCgD6CiiivawWEoVqEKlWClJrdpN/eff5ZhKEsMnKCbvLov5mf/2Q==","jpgexifcm":"/9j/4AAQSkZJRgABAQAAAQABAAD/4QBKRXhpZgAATU0AKgAAAAgAAwEaAAUAAAABAAAAMgEbAAUAAAABAAAAOgEoAAMAAAABAAMAAAAAAAAAAC4jAAAAZAAALiMAAABk/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko/9sAQwEHBwcKCAoTCgoTKBoWGigoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgo/8AAEQgAAwAFAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/aAAwDAQACEQMRAD8Ab4T1C6VnmWd1kmt03kcZ2z3Crx2woA+gooor2sFhKFahCpVgpSa3aTf3n3+WYShLDJygm7y6L+Zn/9k=","tif_cm":"SUkqAAgAAAANAAABBAABAAAABQAAAAEBBAABAAAAAwAAAAIBAwADAAAAqgAAAAMBAwABAAAAAQAAAAYBAwABAAAAAgAAABEBBAABAAAAwAAAABUBAwABAAAAAwAAABYBBAABAAAAAwAAABcBBAABAAAALQAAABoBBQABAAAAsAAAABsBBQABAAAAuAAAABwBAwABAAAAAQAAACgBAwABAAAAAwAAAAAAAAAIAAgACACdBAAAGQAAAJ0EAAAZAAAAi0rl8alBBqCVaiavvM2v5WL5CpRfVpPGQidq1astpzlFUTcOmbLXTDQn+kjX","tif_lzw_in":"SUkqAD4AAACAIslOV4qkggZQJU1CZXrxmq9ymJ8gpKF8rJNjEITmpqqsWqcckUojcHJlZNcmDQTvokNeAgANAAABAwABAAAABQAAAAEBAwABAAAAAwAAAAIBAwADAAAA8AAAAAMBAwABAAAABQAAAAYBAwABAAAAAgAAABEBBAABAAAACAAAABUBAwABAAAAAwAAABYBAwABAAAAAwAAABcBBAABAAAANQAAABoBBQABAAAA4AAAABsBBQABAAAA6AAAABwBAwABAAAAAQAAACgBAwABAAAAAgAAAAAAAADCAQAAAQAAAMIBAAABAAAACAAIAAgA","pnggrey72":"iVBORw0KGgoAAAANSUhEUgAAAAUAAAADCAAAAAB+XZokAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAGklEQVR4nGPo/siWtYfhKVeY01WmQ+7OXKoAQycGgjA1RQcAAAAASUVORK5CYII="},"ref":{"png300":{"w":5,"h":3,"dpi":[299.9994,299.9994],"mode":"RGB"},"pngnone":{"w":5,"h":3,"dpi":null,"mode":"RGB"},"jpg600":{"w":5,"h":3,"dpi":[600.0,600.0],"mode":"RGB"},"jpgexifcm":{"w":5,"h":3,"dpi":[299.9994,299.9994],"mode":"RGB"},"tif_cm":{"w":5,"h":3,"dpi":[119.98960000000001,119.98960000000001],"mode":"RGB"},"tif_lzw_in":{"w":5,"h":3,"dpi":[450.0,450.0],"mode":"RGB"},"pnggrey72":{"w":5,"h":3,"dpi":[72.009,72.009],"mode":"L"}},"cols":[[112,172,161],[233,38,17],[89,1,221],[6,242,127],[143,6,60],[210,94,25],[166,33,249],[189,12,204],[33,57,124],[30,199,149],[202,119,72],[220,3,209],[122,136,147],[77,133,82],[115,87,162],[230,70,71],[240,62,47],[184,31,34],[63,65,146],[197,142,253],[81,133,240],[113,30,247],[103,122,31],[19,42,129],[255,0,0],[0,255,0],[0,0,255],[255,255,255],[0,0,0],[128,128,128]],"cvd":{"protan1.0":[[167,167,161],[92,92,24],[27,27,221],[230,230,126],[50,50,61],[115,115,29],[66,66,249],[69,69,204],[55,55,124],[189,189,148],[131,131,73],[79,79,209],[135,135,147],[128,128,82],[91,91,162],[105,105,73],[104,104,50],[72,72,37],[65,65,146],[149,149,253],[129,129,240],[48,48,247],[120,120,31],[40,40,129],[93,93,14],[242,242,0],[0,0,255],[255,255,255],[0,0,0],[128,128,128]],"protan0.6":[[148,169,161],[168,76,21],[61,20,221],[183,235,126],[101,38,60],[162,107,27],[119,56,249],[134,54,204],[47,56,124],[151,193,149],[164,127,73],[156,62,209],[130,135,147],[111,130,82],[101,89,162],[170,93,72],[175,90,49],[132,59,36],[64,65,146],[170,146,253],[113,130,240],[82,42,247],[114,121,31],[33,41,129],[182,72,9],[193,248,0],[0,0,255],[255,255,255],[0,0,0],[128,128,128]],"deutan1.0":[[158,158,162],[137,137,0],[48,48,221],[208,208,132],[80,80,56],[141,141,0],[98,98,248],[108,108,202],[51,51,124],[171,171,152],[149,149,67],[126,126,207],[132,132,147],[120,120,84],[96,96,162],[143,143,61],[146,146,26],[108,108,17],[64,64,146],[161,161,252],[121,121,240],[68,68,247],[117,117,33],[37,37,129],[147,147,0],[219,219,41],[0,0,255],[255,255,255],[0,0,0],[128,128,128]],"deutan0.6":[[142,164,162],[183,111,0],[68,36,221],[166,222,130],[111,63,57],[173,125,9],[131,79,248],[147,85,203],[45,54,124],[137,183,151],[173,138,69],[172,99,208],[128,134,147],[105,125,83],[104,93,162],[184,120,65],[191,121,36],[145,87,25],[64,65,146],[176,153,253],[107,126,240],[89,56,247],[112,119,32],[31,39,129],[199,116,0],[174,234,30],[0,0,255],[255,255,255],[0,0,0],[128,128,128]],"tritan1.0":[[115,171,171],[233,36,36],[0,87,87],[91,231,231],[141,21,21],[212,88,88],[134,104,104],[173,82,82],[0,71,71],[66,193,193],[205,114,114],[206,83,83],[120,138,138],[88,128,128],[101,101,101],[230,70,70],[240,60,60],[184,31,31],[31,82,82],[179,163,163],[0,153,153],[44,103,103],[112,115,115],[0,63,63],[255,0,0],[109,239,239],[0,102,102],[255,255,255],[0,0,0],[128,128,128]],"tritan0.6":[[114,171,167],[233,37,30],[52,68,159],[71,235,198],[142,16,41],[211,91,71],[148,84,181],[180,64,147],[2,66,96],[55,196,177],[204,116,100],[212,64,150],[121,137,141],[84,130,112],[107,96,130],[230,70,70],[240,61,55],[184,31,32],[47,76,113],[186,155,205],[43,146,194],[81,83,179],[109,118,92],[0,55,96],[255,0,0],[85,246,191],[0,80,184],[255,255,255],[0,0,0],[128,128,128]]},"mats":{"protan":[[0.10888931102535536,0.8911106889746446,3.09351935705475e-17],[0.10888931102535536,0.8911106889746446,3.790880234822294e-18],[0.004471314172181988,-0.004471314172181949,1.0]],"deutan":[[0.290305321265553,0.7096946787344472,6.912413159925759e-17],[0.29030532126555286,0.7096946787344469,-5.981176783914497e-18],[-0.02197353944733135,0.021973539447331363,0.9999999999999999]],"tritan":[[1.0,0.15236200921102336,-0.15236200921102347],[2.4969661987476572e-17,0.8671732245209784,0.13282677547902166],[-5.175636580719323e-19,0.8671732245209786,0.1328267754790217]]}};
const bytes = (k) => new Uint8Array(Buffer.from(REF.files[k], 'base64'));
const close = (a, b, t) => Math.abs(a - b) <= t;
export default async (check, h) => {
  // Every fixture: size and DPI as Pillow reads them.
  for (const [k, r] of Object.entries(REF.ref)) {
    const m = readMeta(bytes(k));
    const dpiOk = r.dpi ? close(m.dpiX, r.dpi[0], 0.05) && close(m.dpiY, r.dpi[1], 0.05) : m.dpiX === undefined;
    check(`figcheck: ${k} is ${r.w}×${r.h} at ${r.dpi ? r.dpi[0].toFixed(1) : 'no'} dpi (Pillow)`, m.width === r.w && m.height === r.h && dpiOk);
  }
  check('figcheck: formats and colour', readMeta(bytes('png300')).format === 'PNG' && readMeta(bytes('jpg600')).format === 'JPEG' && readMeta(bytes('tif_cm')).format === 'TIFF' && readMeta(bytes('pnggrey72')).colour === 'Greyscale' && readMeta(bytes('jpg600')).colour.startsWith('RGB'));
  check('figcheck: TIFF unit and compression notes', readMeta(bytes('tif_cm')).dpiFrom.includes('per cm') && readMeta(bytes('tif_lzw_in')).notes.some((n) => n.includes('LZW')));
  check('figcheck: EXIF-only JPEG resolution in cm', readMeta(bytes('jpgexifcm')).dpiFrom.startsWith('EXIF'));
  // Rewriting the DPI keeps the file readable and sets the new value (and drops the old pHYs).
  { const p = setPngDpi(bytes('png300'), 600), m = readMeta(p); const n = (Buffer.from(p).toString('latin1').match(/pHYs/g) || []).length;
    check('figcheck: PNG DPI rewritten to 600, one pHYs', close(m.dpiX, 600, 0.05) && n === 1 && p.length === bytes('png300').length); }
  { const p = setPngDpi(bytes('pngnone'), 300); check('figcheck: PNG pHYs added', close(readMeta(p).dpiX, 300, 0.05) && p.length === bytes('pngnone').length + 21); }
  { const j = setJpegDpi(bytes('jpg600'), 300); check('figcheck: JPEG JFIF DPI rewritten', readMeta(j).dpiX === 300 && j.length === bytes('jpg600').length); }
  { const j = setJpegDpi(bytes('jpgexifcm'), 450), m = readMeta(j); check('figcheck: JPEG EXIF resolution rewritten too', m.dpiX === 450 && !m.notes.some((n) => n.includes('disagrees'))); }
  // Print size arithmetic: 2480 px at 300 dpi is 210 mm (A4 width).
  check('figcheck: 2480 px at 300 dpi = 209.97 mm', close(printMm(2480, 300), 209.973, 0.001));
  check('figcheck: 1000 px across 85 mm = 298.8 dpi', close(dpiAt(1000, 85), 298.82, 0.01));
  check('figcheck: pixels for 85 mm at 300 dpi = 1004', pxFor(85, 300) === 1004 && pxFor(25.4, 300) === 300);
  { const r = checkTargets(2000, 1500, [{ name: 'Single', widthMm: 85, maxHeightMm: 50 }, { name: 'Double', widthMm: 175 }], 300);
    check('figcheck: targets', r[0].ok && close(r[0].dpi, 597.6, 0.1) && close(r[0].heightMm, 63.75, 1e-9) && r[0].tooTall && !r[1].ok && r[1].needPx === 2067 && !r[1].tooTall); }
  { const t = parseTargets('Single column, 85\n# comment\nFull, 175, 230'); check('figcheck: parse targets', Array.isArray(t) && t.length === 2 && t[1].maxHeightMm === 230 && t[0].name === 'Single column'); }
  check('figcheck: bad target line message', String(parseTargets('Oops, wide')).startsWith('Line 1 (Oops)'));
  // SVG and PDF
  { const s = readMeta(new TextEncoder().encode('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="85mm" height="2in"><image href="x.png"/></svg>'));
    check('figcheck: SVG size in mm and image note', s.vector && close(s.widthMm, 85, 1e-9) && close(s.heightMm, 50.8, 1e-9) && s.notes.some((n) => n.includes('<image>'))); }
  { const s = readMeta(new TextEncoder().encode('<svg viewBox="0 0 960 480">')); check('figcheck: SVG viewBox at 96/in', close(s.widthMm, 254, 1e-9) && close(s.heightMm, 127, 1e-9)); }
  check('figcheck: SVG lengths', close(svgLengthMm('72pt'), 25.4, 1e-9) && close(svgLengthMm('96'), 25.4, 1e-9) && svgLengthMm('50%') === undefined);
  { const p = readMeta(new TextEncoder().encode('%PDF-1.4\n1 0 obj <</Type /Page /MediaBox [0 0 595.28 841.89]>>')); check('figcheck: PDF page size (A4)', p.vector && close(p.widthMm, 210, 0.01) && close(p.heightMm, 297, 0.01)); }
  { let msg = ''; try { readMeta(new TextEncoder().encode('hello world')); } catch (e) { msg = e.message; } check('figcheck: unknown file message', msg.startsWith('This file is not')); }
  // Colour vision: the matrices and the pixels against DaltonLens.
  for (const t of ['protan', 'deutan', 'tritan']) {
    const m = dichromatMatrix(t), r = REF.mats[t];
    check(`figcheck: ${t} matrix matches DaltonLens Viénot 1999`, m.every((row, i) => row.every((v, j) => close(v, r[i][j], 2e-5))));
    for (const sev of ['1', '0.6']) {
      const px = new Uint8ClampedArray(REF.cols.flatMap((c) => [...c, 255]));
      const o = simulate(px, t, Number(sev)), e = REF.cvd[t + (sev === '1' ? '1.0' : sev)];
      let worst = 0; e.forEach((c, i) => c.forEach((v, k) => { worst = Math.max(worst, Math.abs(o[4 * i + k] - v)); }));
      check(`figcheck: ${t} at severity ${sev}, ${e.length} colours within 1 level of DaltonLens (worst ${worst})`, worst <= 1);
    }
  }
  check('figcheck: white, black and grey stay put', ['protan', 'deutan', 'tritan'].every((t) => simulateHex('#ffffff', t) === '#ffffff' && simulateHex('#000000', t) === '#000000' && simulateHex('#808080', t) === '#808080'));
  check('figcheck: severity 0 changes nothing', simulateHex('#d55e00', 'deutan', 0) === '#d55e00');
  { const g = greyscale(new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255])); check('figcheck: greyscale is relative luminance (red 127, green 220, blue 76)', g[0] === 127 && g[4] === 220 && g[8] === 76 && g[3] === 255); }

  // ---- Rainbow colour map, for src/blog/discoveries/rainbow-colour-maps-geoscience-survey-colour-check.md ----
  // "jet" in its usual piecewise-linear form, and CIE L*a*b* built on the module's own sRGB matrix.
  {
    const cl = (v) => Math.max(0, Math.min(1, v));
    const jet = (x) => [cl(1.5 - Math.abs(4 * x - 3)), cl(1.5 - Math.abs(4 * x - 2)), cl(1.5 - Math.abs(4 * x - 1))];
    const toPx = (c) => new Uint8ClampedArray([Math.round(255 * c[0]), Math.round(255 * c[1]), Math.round(255 * c[2]), 255]);
    const hexPx = (s2) => { const q = s2.replace('#', ''); return new Uint8ClampedArray([parseInt(q.slice(0, 2), 16), parseInt(q.slice(2, 4), 16), parseInt(q.slice(4, 6), 16), 255]); };
    const Xn = 0.9504559, Zn = 1.0890578;
    const lab = (p2) => {
      const r = toLinear(p2[0] / 255), g2 = toLinear(p2[1] / 255), b2 = toLinear(p2[2] / 255), M = XYZ_FROM_RGB;
      const X = M[0][0] * r + M[0][1] * g2 + M[0][2] * b2, Y = M[1][0] * r + M[1][1] * g2 + M[1][2] * b2, Z = M[2][0] * r + M[2][1] * g2 + M[2][2] * b2;
      const f = (t2) => (t2 > 216 / 24389 ? Math.cbrt(t2) : (841 / 108) * t2 + 4 / 29);
      const fx = f(X / Xn), fy = f(Y), fz = f(Z / Zn);
      return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
    };
    const dE = (a, b2) => Math.hypot(a[0] - b2[0], a[1] - b2[1], a[2] - b2[2]);
    const N = 101, xs = Array.from({ length: N }, (_, i) => i / (N - 1));
    const greys = xs.map((x) => greyscale(toPx(jet(x)))[0]);
    let turns = 0;
    for (let i = 1; i < N - 1; i++) if ((greys[i] - greys[i - 1]) * (greys[i + 1] - greys[i]) < 0) turns++;
    check('figcheck: rainbow map lightness turns twice, not monotone (33 up to 246, down to 60)', turns === 2 && greys[0] === 33 && Math.max(...greys) === 246 && greys[N - 1] === 60);
    let same = 0;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (greys[i] === greys[j]) same++;
    check('figcheck: 31 of the 5050 rainbow level pairs print as the same grey, including 0.11 and 0.98 at grey 71', same === 31 && greys[11] === 71 && greys[98] === 71);
    // Walking the whole map: the simulations shorten the apparent range.
    const path = (t2) => { const L = xs.map((x) => lab(t2 ? simulate(toPx(jet(x)), t2, 1) : toPx(jet(x)))); let s2 = 0; for (let i = 1; i < N; i++) s2 += dE(L[i], L[i - 1]); return s2; };
    h.rel('figcheck: rainbow ΔE path, normal vision', path(null), 518.4, 2e-3);
    h.rel('figcheck: rainbow ΔE path, deuteranopia', path('deutan'), 390.9, 2e-3);
    h.rel('figcheck: rainbow ΔE path, tritanopia', path('tritan'), 301.2, 2e-3);
    check('figcheck: every simulation shortens the rainbow map', ['protan', 'deutan', 'tritan'].every((t2) => path(t2) < path(null)));
    // The standard red/green plotting pair.
    const pair = (t2) => dE(lab(simulate(hexPx('#d62728'), t2, 1)), lab(simulate(hexPx('#2ca02c'), t2, 1)));
    h.rel('figcheck: red and green plotting pair, normal vision ΔE 119.77', dE(lab(hexPx('#d62728')), lab(hexPx('#2ca02c'))), 119.77, 1e-3);
    h.near('figcheck: red/green pair collapses to ΔE 7.79 under deuteranopia', pair('deutan'), 7.79, 0.01);
    h.near('figcheck: red/green pair keeps ΔE 39.93 under protanopia', pair('protan'), 39.93, 0.01);
    h.near('figcheck: red/green pair keeps ΔE 102.85 under tritanopia', pair('tritan'), 102.85, 0.01);
    check('figcheck: deuteranopia red/green simulated hexes', simulateHex('#d62728', 'deutan') === '#7e7e14' && simulateHex('#2ca02c', 'deutan') === '#8b8b32');
  }
};
