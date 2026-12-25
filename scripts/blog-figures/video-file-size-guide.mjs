// Figure for src/blog/guides/video-file-size.md, made with the tool's own maths (src/lib/everyday/video-file-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/video-file-size-guide.mjs
import fs from 'node:fs';
import { sizeBytes, videoKbpsFor, secondsFor, fmtBytes, MB } from '../../src/lib/everyday/video-file-size.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/video-file-size.md', import.meta.url);
console.log(fmtBytes(sizeBytes(8000, 128, 600, 0)), fmtBytes(sizeBytes(8000, 128, 600, 0.02)), (sizeBytes(8000, 128, 600, 0.02) / 1048576).toFixed(0) + ' MiB');
console.log('kbps', videoKbpsFor(25 * MB, 128, 120, 0.02).toFixed(1), 'total', (videoKbpsFor(25 * MB, 128, 120, 0.02) + 128).toFixed(0), 'seconds', secondsFor(25 * MB, 2000, 128, 0.02).toFixed(1));
const L = [10, 20, 30, 45, 60, 90, 120, 180, 240, 300, 420, 600];
const mbps = (lim) => L.map((s) => +(Math.max(0, videoKbpsFor(lim * MB, 128, s, 0.02)) / 1000).toFixed(2));
const a = mbps(25), b = mbps(100);
console.log(a.join(','), '\n', b.join(','));
const fig = chart({
  title: 'Highest video bitrate that fits, by clip length', xLabel: 'Clip length (seconds)', yLabel: 'Video bitrate (Mbps)',
  series: [{ name: '25 MB limit', kind: 'line', x: L, y: a }, { name: '100 MB limit', kind: 'line', x: L, y: b, dash: '5 4' }],
  xDomain: [0, 600], yDomain: [0, 20], hlines: [{ y: 8, text: 'a typical 1080p bitrate, 8 Mbps' }], height: 290,
  desc: `For a 2 minute clip the video bitrate must be at most ${a[L.indexOf(120)]} Mbps to fit 25 MB and ${b[L.indexOf(120)]} Mbps to fit 100 MB, with 128 kbps audio and 2 % overhead. At 10 minutes the figures fall to ${a[11]} and ${b[11]} Mbps.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'limit', figure(fig, 'Highest video bitrate that still fits a 25 MB and a 100 MB limit as the clip gets longer, from videoKbpsFor() with 128 kbps audio and 2 percent overhead. The curve is steep for short clips and flat for long ones: a 10 minute video in 25 MB can only afford about 0.2 Mbps.'));
fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
