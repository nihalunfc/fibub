// Eisenhower matrix: pure helpers (no DOM).
export type Quad = 'do' | 'schedule' | 'delegate' | 'drop';
export const QUADS: { id: Quad; title: string; hint: string }[] = [
  { id: 'do', title: 'Do now', hint: 'Urgent and important' },
  { id: 'schedule', title: 'Schedule', hint: 'Important, not urgent' },
  { id: 'delegate', title: 'Delegate', hint: 'Urgent, not important' },
  { id: 'drop', title: 'Drop', hint: 'Neither urgent nor important' },
];
export const quadOf = (urgent: boolean, important: boolean): Quad =>
  urgent ? (important ? 'do' : 'delegate') : (important ? 'schedule' : 'drop');
export type Task = { text: string; q: Quad };
export const counts = (ts: Task[]) => Object.fromEntries(QUADS.map((x) => [x.id, ts.filter((t) => t.q === x.id).length])) as Record<Quad, number>;
export const asText = (ts: Task[]) => QUADS.map((x) => `${x.title.toUpperCase()} (${x.hint})\n` + (ts.filter((t) => t.q === x.id).map((t) => `- ${t.text}`).join('\n') || '- (none)')).join('\n\n');
