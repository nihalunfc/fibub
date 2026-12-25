// Where to start: the first step (1, 2, 3) with fewer than 5 of its 6 questions right; 4 = all three steps are fine.
export function startAt(right) { for (const s of [1, 2, 3]) if ((right[s] || 0) < 5) return s; return 4; }
