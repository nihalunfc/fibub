// Pure DAX measure builder for the Power BI helper. No DOM. Output is checked against src/lib/dax/engine.ts in tests.
export type Kind = 'base' | 'yoy' | 'sply' | 'running' | 'pct' | 'moving' | 'rank';
export type DaxIn = {
  kind: Kind; fact: string; col: string; agg: string; base: string; dateTable: string; dateCol: string;
  catTable: string; catCol: string; n: number; unit: string; desc: boolean; selected: boolean; withBase: boolean; name: string;
};
export type DaxOut = { code: string; steps: { part: string; meaning: string }[]; plain: string; problems: string[] };

export const KINDS: { id: Kind; label: string; blurb: string; needs: ('date' | 'cat' | 'win' | 'rank' | 'sel')[] }[] = [
  { id: 'base', label: 'Total (base measure)', blurb: 'Adds up (or averages or counts) a column. Every other measure builds on this one.', needs: [] },
  { id: 'sply', label: 'Same period last year', blurb: 'The same measure for the same dates one year earlier.', needs: ['date'] },
  { id: 'yoy', label: 'Year over year %', blurb: 'How much bigger or smaller than the same period last year, as a percentage.', needs: ['date'] },
  { id: 'running', label: 'Running total', blurb: 'Adds up everything from the first date to the date in each row or bar.', needs: ['date'] },
  { id: 'pct', label: '% of total', blurb: 'Each row as a share of the whole.', needs: ['cat', 'sel'] },
  { id: 'moving', label: 'Moving average', blurb: 'The average over the last few days or months, ending at each date.', needs: ['date', 'win'] },
  { id: 'rank', label: 'Rank', blurb: 'Where each item stands: 1 is first.', needs: ['cat', 'rank'] },
];

const plainName = /^[A-Za-z_][A-Za-z0-9_]*$/;
const reserved = /^(date|calendar|time|year|month|day|value|table|row|quarter|week|number|text)$/i;
export const tbl = (t: string) => (plainName.test(t.trim()) && !reserved.test(t.trim()) ? t.trim() : `'${t.trim().replace(/'/g, "''")}'`);
export const colRef = (t: string, c: string) => `${tbl(t)}[${c.trim().replace(/]/g, ']]')}]`;
const mref = (n: string) => `[${n.trim().replace(/]/g, ']]')}]`;
const bad = (s: string) => /[\[\]\r\n=]/.test(s);

export function buildDax(i: DaxIn): DaxOut {
  const problems: string[] = [];
  const need = KINDS.find((k) => k.id === i.kind)!.needs;
  const chk = (v: string, label: string) => { if (!v.trim()) problems.push(`Type the ${label}.`); else if (bad(v)) problems.push(`The ${label} cannot contain [ ] or =.`); };
  chk(i.base, 'name of the base measure');
  if (i.kind === 'base') { chk(i.fact, 'table name'); if (i.agg !== 'ROWS') chk(i.col, 'column name'); }
  if (need.includes('date')) { chk(i.dateTable, 'date table name'); chk(i.dateCol, 'date column name'); }
  if (need.includes('cat')) { chk(i.catTable, 'category table name'); chk(i.catCol, 'category column name'); }
  if (i.kind !== 'base') chk(i.name, 'name for the new measure');
  if (need.includes('win') && !(Number.isInteger(i.n) && i.n >= 1 && i.n <= 3660)) problems.push('The window must be a whole number from 1 to 3660.');
  if (problems.length) return { code: '', steps: [], plain: '', problems };

  const B = mref(i.base), D = colRef(i.dateTable, i.dateCol), C = colRef(i.catTable, i.catCol);
  const lines: string[] = []; let steps: DaxOut['steps'] = []; let plain = '';
  const baseDef = (() => {
    if (i.agg === 'ROWS') return `${i.base.trim()} = COUNTROWS(${tbl(i.fact)})`;
    return `${i.base.trim()} = ${i.agg}(${colRef(i.fact, i.col)})`;
  })();
  if (i.kind === 'base') {
    lines.push(baseDef);
    steps = i.agg === 'ROWS' ? [{ part: 'COUNTROWS(table)', meaning: 'Counts the rows of the table that survive the current filters.' }] : [{ part: `${i.agg}(column)`, meaning: ({ SUM: 'Adds the column over the rows left after the report filters.', AVERAGE: 'Averages the column over the rows left after the report filters.', COUNT: 'Counts the filled-in numbers in the column.', DISTINCTCOUNT: 'Counts different values in the column.' } as Record<string, string>)[i.agg] ?? 'Aggregates the column.' }];
    plain = `Works out ${i.agg.toLowerCase()} of ${colRef(i.fact, i.col)} for whatever rows each visual shows.`;
    return { code: lines.join('\n') + '\n', steps, plain, problems };
  }
  const nm = i.name.trim();
  if (i.withBase) lines.push(baseDef, '');
  switch (i.kind) {
    case 'sply':
      lines.push(`${nm} =\nCALCULATE(${B}, SAMEPERIODLASTYEAR(${D}))`);
      steps = [{ part: 'CALCULATE', meaning: 'Re-works the first argument with a changed filter.' }, { part: B, meaning: 'Your base measure.' }, { part: `SAMEPERIODLASTYEAR(${D})`, meaning: 'Shifts the dates in the current filter back one year.' }];
      plain = `Shows ${B} for the same dates a year earlier. Needs a continuous date table marked as a date table.`; break;
    case 'yoy':
      lines.push(`${nm} =\nVAR ThisPeriod = ${B}\nVAR PriorYear = CALCULATE(${B}, SAMEPERIODLASTYEAR(${D}))\nRETURN\n    DIVIDE(ThisPeriod - PriorYear, PriorYear)`);
      steps = [{ part: 'VAR ThisPeriod', meaning: 'Stores this period\'s value once.' }, { part: 'VAR PriorYear', meaning: 'The same measure for the same dates one year earlier.' }, { part: 'DIVIDE(ThisPeriod - PriorYear, PriorYear)', meaning: 'The change as a fraction of last year; blank (not an error) when last year is zero or empty. Format the measure as a percentage.' }];
      plain = `Percentage change of ${B} against the same period last year.`; break;
    case 'running':
      lines.push(`${nm} =\nCALCULATE(${B}, FILTER(ALL(${D}), ${D} <= MAX(${D})))`);
      steps = [{ part: `MAX(${D})`, meaning: 'The last date in the current row or bar.' }, { part: `ALL(${D})`, meaning: 'Takes away the date filter so all dates are visible.' }, { part: `FILTER(... <= MAX)`, meaning: 'Keeps every date up to and including that last date.' }, { part: 'CALCULATE', meaning: `Adds ${B} over those dates.` }];
      plain = `Cumulative ${B} from the first date up to each date.`; break;
    case 'pct': {
      const all = i.selected ? `ALLSELECTED(${C})` : `ALL(${C})`;
      lines.push(`${nm} =\nDIVIDE(${B}, CALCULATE(${B}, ${all}))`);
      steps = [{ part: B, meaning: 'The value for this row.' }, { part: all, meaning: i.selected ? 'Removes the filter on the category but keeps other filters, so shares add to 100% of what the visual shows.' : 'Removes every filter on the category, so the whole is the grand total.' }, { part: 'DIVIDE', meaning: 'Divides row by whole; blank instead of an error when the whole is zero. Format as a percentage.' }];
      plain = `Each ${i.catCol.trim()} as a share of ${i.selected ? 'the total shown' : 'the grand total'}.`; break;
    }
    case 'moving': {
      const unit = i.unit === 'MONTH' ? 'MONTH' : 'DAY';
      lines.push(`${nm} =\nDIVIDE(\n    CALCULATE(${B}, DATESINPERIOD(${D}, MAX(${D}), -${i.n}, ${unit})),\n    ${i.n}\n)`);
      steps = [{ part: `DATESINPERIOD(${D}, MAX(${D}), -${i.n}, ${unit})`, meaning: `The last ${i.n} ${unit.toLowerCase()}${i.n === 1 ? '' : 's'} ending at the date in the row.` }, { part: 'CALCULATE', meaning: `Adds ${B} over that window.` }, { part: `DIVIDE(..., ${i.n})`, meaning: `Divides by ${i.n} to get the average per ${unit.toLowerCase()}. Assumes one value in every ${unit.toLowerCase()}; early dates average fewer days over the full ${i.n}.` }];
      plain = `Average of ${B} per ${unit.toLowerCase()} over the last ${i.n} ${unit.toLowerCase()}s.`; break;
    }
    case 'rank':
      lines.push(`${nm} =\nRANKX(ALL(${C}), ${B}, , ${i.desc ? 'DESC' : 'ASC'}, DENSE)`);
      steps = [{ part: `ALL(${C})`, meaning: 'The list of every category to rank against.' }, { part: B, meaning: 'The number to rank by.' }, { part: i.desc ? 'DESC' : 'ASC', meaning: i.desc ? 'Biggest value gets rank 1.' : 'Smallest value gets rank 1.' }, { part: 'DENSE', meaning: 'Ties share a rank and the next rank is not skipped.' }];
      plain = `Rank of each ${i.catCol.trim()} by ${B}, ${i.desc ? 'highest' : 'lowest'} first.`; break;
  }
  return { code: lines.join('\n') + '\n', steps, plain, problems };
}
