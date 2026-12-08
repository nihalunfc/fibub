// Checks for the ?eq= links the equation atlas writes (toolUrl / eqFor) and for src/lib/eq-param.ts.
import assert from 'node:assert/strict';
import * as EA from '../../src/lib/sci/equation-atlas.ts';
import { parseEq, eqLink } from '../../src/lib/eq-param.ts';
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const u = (id, e) => EA.toolUrl(id, e);
const back = (url) => parseEq(new URL(url, 'https://x.test').search);
assert.equal(u('pde-explorer', 'u_t = u_xx'), '/science/pde-explorer/'); ok('a tool that takes no ?eq= keeps its plain address');
assert.equal(u('function-grapher'), '/science/function-grapher/'); ok('no equation, no query');
assert.deepEqual(back(u('function-grapher', 'y = sin(x) / x')), ['y = sin(x) / x']); ok('y = sin(x)/x opens the grapher with the same text');
assert.deepEqual(back(u('function-grapher', 'x^2 - 5x + 6 = 0')), ['y = x^2 - 5x + 6']); ok('an equation in x alone is drawn as y = left side, so the roots are the crossings');
assert.deepEqual(back(u('function-grapher', 'e^x = 3x')), ['y = e^x', 'y = 3x']); ok('e^x = 3x is drawn as two curves');
assert.deepEqual(back(u('function-grapher', 'x^2+y^2=4; y = x^2-1')), ['x^2+y^2=4', 'y = x^2-1']); ok('a system becomes two curves');
assert.deepEqual(back(u('complex-plotter', 'w = z^2 - 1')), ['z^2 - 1']); ok('w = prefix is dropped for the complex plotter');
assert.deepEqual(back(u('vector-field-plotter', 'F = (y, -x)')), ['y', '-x']); ok('F = (P, Q) becomes two formulas');
assert.deepEqual(back(u('slope-field', "y' = x - y")), ['x - y']); ok("y' = f(x, y) opens the slope field with f");
assert.equal(u('surface-plotter', 'y = x'), '/science/surface-plotter/'); ok('surface plotter only takes z = f(x, y)');
assert.equal(back(u('function-grapher', 'y = ' + 'x+'.repeat(400) + '1')).length, 0); ok('over 500 characters is not sent');
// parsing: repeated, semicolon, caps and control characters
assert.deepEqual(parseEq('?eq=y%3Dx&eq=y%3D2x%3By%3D3x'), ['y=x', 'y=2x', 'y=3x']); ok('?eq=a&eq=b;c gives three formulas');
assert.equal(parseEq('?eq=' + 'a'.repeat(900))[0].length, 500); ok('each formula is cut at 500 characters');
assert.deepEqual(parseEq('?eq=%00%01x%0A'), ['x']); ok('control characters are removed');
assert.equal(eqLink('https://fibub.com/science/function-grapher/?old=1#h', ['y = x^2', 'r = 2']), 'https://fibub.com/science/function-grapher/?eq=y+%3D+x%5E2&eq=r+%3D+2'); ok('eqLink writes a clean address');
assert.deepEqual(parseEq(new URL(eqLink('https://fibub.com/a/', ['y = x;y = 2'])).search), ['y = x', 'y = 2']); ok('a link round-trips');
console.log(`${n} checks`);
