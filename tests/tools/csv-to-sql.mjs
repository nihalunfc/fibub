// #T1131 CSV to SQL
import { literal } from '../../src/lib/dev/csvsql.ts';
export const path = '/everyday/csv-to-sql/';
export default async ({ page, check, BASE }) => {
  check(literal('', 'real', 'postgres', false) === 'NULL' && literal('', 'date', 'postgres', false) === 'NULL' && literal('', 'bool', 'mysql', false) === 'NULL' && literal('', 'text', 'postgres', false) === "''", 'csv-to-sql: with empty text kept, empty number, date and true/false cells are still NULL (valid SQL)');
  await page.goto(`${BASE}/everyday/csv-to-sql/`); await page.waitForTimeout(400);
  const out = async () => (await page.textContent('.cs .out'));
  const say = async () => (await page.textContent('.cs .say'));
  let o = await out();
  check(o.includes('"id" INTEGER') && o.includes('"price" REAL') && o.includes('"joined" TEXT') && o.includes("(2, 'O''Neil', 5, '2026-02-14', 0)") && (await say()).startsWith('3 rows in 1 INSERT'), 'csv-to-sql: SQLite example, apostrophe doubled, one INSERT');
  await page.selectOption('.cs .dia', 'postgres'); o = await out();
  check(o.length === 318 && o.includes('"price" DOUBLE PRECISION') && o.includes('"joined" DATE') && o.includes('"active" BOOLEAN') && o.includes('TRUE),'), 'csv-to-sql: PostgreSQL types and 318 characters');
  await page.selectOption('.cs .dia', 'mysql'); o = await out();
  check(o.includes('`name` VARCHAR(10)') && o.includes('INSERT INTO `people`'), 'csv-to-sql: MySQL backticks and VARCHAR');
  await page.selectOption('.cs .dia', 'sqlserver'); o = await out();
  check(o.includes('[active] BIT') && o.includes("N'Zoë'") && o.includes('[joined] DATE'), 'csv-to-sql: SQL Server brackets, BIT and N-strings');
  await page.fill('.cs .bat', '2');
  check((await say()).startsWith('3 rows in 2 INSERT'), 'csv-to-sql: batch of 2 gives 2 INSERT statements');
  await page.fill('.cs .in', 'zip;qty\n00123;1\n04567;2'); 
  o = await out();
  check(o.includes('[zip] NVARCHAR(10)') && o.includes("N'00123'") === false && o.includes("'00123'") && (await say()).includes('semicolons'), 'csv-to-sql: leading zeros stay text, semicolons found');
  await page.fill('.cs .in', 'a,b\n1,"x, ""y""\nz"\n,');
  o = await out();
  check(o.includes("'x, \"y\"\nz'") && o.includes('NULL'), 'csv-to-sql: quoted cell with comma, quote and line break; empty is NULL');
  await page.uncheck('.cs .hdr'); check((await say()).startsWith('3 rows'), 'csv-to-sql: no-header mode counts the first row as data');
  await page.fill('.cs .in', ''); check((await say()).includes('Paste CSV') && !(await page.textContent('.cs')).includes('NaN'), 'csv-to-sql: blank gives a friendly message');
};
