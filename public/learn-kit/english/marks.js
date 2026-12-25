// Practice lines mark the strong words with stars: "I'd *like* a *tea*, please." plain() is what the voice reads,
// marked() is what the page shows (strong words in bold). No page code, so tests/english.mjs can check it.
const safe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const plain = (s) => String(s).replace(/\*/g, '');
export const marked = (s) => safe(s).replace(/\*([^*]+)\*/g, '<b>$1</b>');
export const balanced = (s) => (String(s).match(/\*/g) || []).length % 2 === 0;
/** "a|b|c" → ['a', 'b', 'c'] */
export const list = (s) => String(s || '').split('|').map((x) => x.trim()).filter(Boolean);
/** "zoo:Sue|zip:sip" → [['zoo', 'Sue'], ['zip', 'sip']] */
export const pairs = (s) => list(s).map((p) => p.split(':').map((x) => x.trim()));
