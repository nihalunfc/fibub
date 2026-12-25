// #T1451 phone-number-formatter (uses libphonenumber-js, MIT, in node too)
import { eq, ok } from './_h.mjs';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import * as L from '../../src/lib/gaps/phone-number-formatter.ts';

const a = (n, c) => L.analyse(parsePhoneNumberFromString, n, c);
let r = a('098765 43210', 'IN');
eq([r.valid, r.type, r.country, r.e164, r.international, r.national, r.rfc3966], [true, 'Mobile', 'IN', '+919876543210', '+91 98765 43210', '098765 43210', 'tel:+919876543210'], 'Indian mobile');
r = a('(650) 253-0000', 'US');
eq([r.valid, r.e164, r.national, r.international], [true, '+16502530000', '(650) 253-0000', '+1 650 253 0000'], 'US number');
eq(r.type, 'Fixed line or mobile (cannot tell apart)', 'US numbers cannot be told apart');
r = a('07400 123456', 'GB');
eq([r.valid, r.type, r.e164], [true, 'Mobile', '+447400123456'], 'UK mobile');
r = a('050 123 4567', 'AE');
eq([r.valid, r.callingCode, r.e164], [true, '+971', '+971501234567'], 'UAE mobile');
r = a('+44 20 7946 0958', 'US');
eq([r.country, r.type, r.national], ['GB', 'Fixed line (landline)', '020 7946 0958'], 'a + code beats the default country');
r = a('12345', 'CA');
eq([r.valid, r.possible, r.type], [false, false, ''], 'too short is not valid');
ok(r.note.length > 0, 'a note explains why');
r = a('hello', 'CA');
eq([r.ok, r.valid], [false, false], 'text is not a number');
eq(a('', 'CA').ok, false, 'empty input');
const rows = L.bulk(parsePhoneNumberFromString, '098765 43210\n\n+1 416 967 1111\nnope', 'IN');
eq(rows.length, 3, 'bulk skips blank lines');
eq(rows.map((x) => x.country), ['IN', 'CA', ''], 'bulk countries');
const csv = L.toCsv(rows.slice(0, 1), (c) => (c === 'IN' ? 'India' : c));
eq(csv.split('\n')[1], '098765 43210,yes,yes,Mobile,India,+919876543210,+91 98765 43210,098765 43210,tel:+919876543210,', 'csv row');
