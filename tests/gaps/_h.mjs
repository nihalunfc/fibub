// Shared helpers for the pure-logic checks of the competitor-gap tools (tests/gaps/<id>.mjs).
export const state = { bad: 0, n: 0 };
export const near = (a, b, tol, msg) => { state.n++; if (!(Math.abs(a - b) <= tol)) { state.bad++; console.log('FAIL', msg, a, 'expected', b); } };
export const eq = (a, b, msg) => { state.n++; if (JSON.stringify(a) !== JSON.stringify(b)) { state.bad++; console.log('FAIL', msg, JSON.stringify(a), 'expected', JSON.stringify(b)); } };
export const ok = (c, msg) => { state.n++; if (!c) { state.bad++; console.log('FAIL', msg); } };
