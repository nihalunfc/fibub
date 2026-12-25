import { near, eq, ok } from './_h.mjs'; import * as L from '../../src/lib/gaps/logo-maker.ts';
const icons = { star: '<path d="M1 1"/>' };
const base = { name: 'Green Leaf', tagline: 'Fresh & local', layout: 'icon-left', font: 'sans', weight: 700, spacing: 0.02, upper: false, mark: 'shape', shape: 'circle', icon: 'star', primary: '#1a7f37', secondary: '#555555', text: '#111111', background: null };
const r = L.buildLogo(base, icons);
ok(r.svg.startsWith('<svg') && r.svg.endsWith('</svg>'), 'svg wrapper'); ok(r.svg.includes('Green Leaf'), 'name present'); ok(r.svg.includes('Fresh &amp; local'), 'tagline escaped');
ok(r.svg.includes('<circle'), 'circle mark'); ok(!r.svg.includes('<rect width'), 'transparent: no background rect');
ok(L.buildLogo({ ...base, background: '#ffffff' }, icons).svg.includes('<rect width'), 'background rect when asked');
eq(L.initials('Green Leaf'), 'GL', 'initials of two words'); eq(L.initials('acme'), 'AC', 'initials of one word');
eq(L.contrastInk('#ffffff'), '#111111', 'dark ink on white'); eq(L.contrastInk('#000000'), '#ffffff', 'white ink on black');
near(L.contrastRatio('#000000', '#ffffff'), 21, 1e-6, 'black on white 21:1');
ok(r.width > r.height, 'icon-left is wider than tall'); const top = L.buildLogo({ ...base, layout: 'icon-top' }, icons); ok(top.height > r.height, 'icon-top is taller');
const t = L.buildLogo({ ...base, layout: 'text', tagline: '' }, icons); ok(!t.svg.includes('<circle'), 'text only has no mark'); ok(t.width < r.width, 'text only is narrower');
for (const lay of ['badge-circle', 'badge-shield']) for (const m of ['none', 'shape', 'icon', 'initials']) { const b = L.buildLogo({ ...base, layout: lay, mark: m }, icons); ok(b.width > 100 && b.svg.includes('Green Leaf'), lay + ' ' + m + ' builds'); }
ok(L.buildLogo({ ...base, upper: true }, icons).svg.includes('GREEN LEAF'), 'uppercase');
ok(L.buildLogo({ ...base, name: '<b>&' }, icons).svg.includes('&lt;b&gt;&amp;'), 'name escaped');
ok(L.buildLogo({ ...base, mark: 'icon', shape: 'none' }, icons).svg.includes('<path d="M1 1"/>'), 'icon path used');
ok(L.textWidth('abc', 10, 'mono', 400, 0) > L.textWidth('abc', 10, 'display', 400, 0), 'mono is wider than display');
