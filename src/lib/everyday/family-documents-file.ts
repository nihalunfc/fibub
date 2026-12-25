// Pure logic for the family documents file (#T2382). No DOM.
export const KINDS = ['Will and power of attorney', 'Birth, marriage and citizenship papers', 'Bank and savings', 'Pension and retirement', 'Insurance', 'Home, mortgage or lease', 'Vehicle', 'Tax records', 'Loans and cards', 'Phone, internet and power', 'Online accounts', 'Pets', 'Other'] as const;
export const CORE = KINDS.slice(0, 9);
export type Item = { kind: string; what: string; where: string; contact: string };
/** Finds things that do not belong on a sheet others may read: passwords, PINs and full account or card numbers. */
export function risky(text: string): string | null {
  // "The password is in the safe" is fine; "PIN: 1234" and "password: hunter" are not.
  if (/\b(pass(word|code|phrase)|pin)\b\s*(is\s+|[:=]\s*)(?=\S*\d)\S/i.test(text) || /\b(pass(word|code|phrase)|pin)\b\s*[:=]\s*\S+\s*(;|$)/i.test(text)) return 'a password or PIN';
  if (/(?:\d[ -]?){9,}/.test(text)) return 'a long number (an account, card or ID number)';
  return null;
}
export function familyFile(items: Item[]) {
  const list = items.filter((i) => i.what || i.where);
  return { list, groups: KINDS.map((k) => [k, list.filter((i) => i.kind === k)] as [string, Item[]]).filter(([, l]) => l.length), missing: CORE.filter((k) => !list.some((i) => i.kind === k)), noPlace: list.filter((i) => !i.where).length, risks: list.map((i) => ({ i, why: risky([i.what, i.where, i.contact].join(' ; ')) })).filter((x) => x.why) as { i: Item; why: string }[] };
}
