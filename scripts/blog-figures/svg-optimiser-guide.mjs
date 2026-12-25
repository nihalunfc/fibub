// Chart for src/blog/guides/svg-optimiser.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/svg-optimiser-guide.mjs
import { optimize } from 'svgo/browser';
import { bytes, saved, svgoConfig } from '../../src/lib/everyday/svg-optimiser.ts';
import { range, writeChart } from './list-r.mjs';
// A leaf-like outline of 60 points on a 100 by 100 grid, saved with nine decimals the way drawing programs do.
const pt = (i) => { const t = (i / 60) * 2 * Math.PI, r = 30 + 9 * Math.sin(5 * t); return `${(50 + r * Math.cos(t)).toFixed(9)},${(50 + r * Math.sin(t)).toFixed(9)}`; };
const src = `<?xml version="1.0"?>\n<!-- Made in a drawing program -->\n<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">\n  <title>Flower</title>\n  <metadata>layer data</metadata>\n  <g id="layer1">\n    <path id="path1" style="fill:#2f6f4f;stroke:none" d="M ${range(0, 59).map(pt).join(' L ')} Z"/>\n  </g>\n</svg>`;
const size = (precision) => bytes(optimize(src, svgoConfig({ precision, keepIds: false, keepText: true, dropSize: false })).data);
const X = range(0, 6), y = X.map(size); console.log(bytes(src), y, y.map((v) => saved(bytes(src), v).toFixed(1)));
writeChart('svg-optimiser', 'decimals', { title: 'Decimal places decide most of the size', xLabel: 'Decimal places', yLabel: 'Size (bytes)', xDomain: [0, 6], yDomain: [0, 2000], series: [{ name: 'After', x: X, y }, { name: 'Before', x: [0, 6], y: [bytes(src), bytes(src)], dash: '5 4' }], desc: `The original is ${bytes(src)} bytes. Optimised sizes for 0 to 6 decimals: ${y.join(', ')}.` }, 'SVGO 4.1.0 with svgoConfig() from src/lib/everyday/svg-optimiser.ts on the 60-point flower in this guide.');
