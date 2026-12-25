// Short builders for the practice sets. Each set numbers its own items: <prefix>-01, <prefix>-02, ...
export function maker(prefix) {
  let n = 0;
  const id = () => `${prefix}-${String(++n).padStart(2, '0')}`;
  const base = (type, q, options, answer, sol, trap) => ({ id: id(), type, q, ...(options ? { options } : {}), answer, sol, ...(trap ? { trap } : {}) });
  return {
    /** Choose: the right option first, then the wrong ones (the drill shuffles them). */
    pick: (q, right, wrong, sol, trap) => base('mcq', q, [right, ...wrong], 0, sol, trap),
    /** Which sentence is right? */
    best: (right, wrong, sol, trap) => base('mcq', 'Which sentence is right?', [right, ...wrong], 0, sol, trap),
    /** Type the missing word. */
    type: (q, answers, sol, trap) => ({ ...base('text', q, null, [].concat(answers), sol, trap) }),
    /** Put the words in order. alt = other correct orders. */
    order: (sentence, sol, alt = []) => base('order', 'Tap the words to make a sentence.', sentence.replace(/[.?!]$/, '').split(' '), [sentence.replace(/[.?!]$/, ''), ...alt], sol),
  };
}
