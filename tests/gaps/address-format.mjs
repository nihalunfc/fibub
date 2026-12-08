import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/address-format.ts';
const g = (c) => L.byCode(c);
ok(L.COUNTRIES.length >= 60, 'at least 60 countries');
ok(new Set(L.COUNTRIES.map((c) => c.code)).size === L.COUNTRIES.length, 'country codes unique');
let ex = true; for (const c of L.COUNTRIES) if (c.postcode && !new RegExp(c.postcode).test(c.example.toUpperCase())) { ex = false; console.log('bad example', c.code, c.example); }
ok(ex, 'every example postcode matches its own regex');
eq(L.formatAddress(g('US'), { name: 'Jane Doe', number: '1600', street: 'Pennsylvania Ave NW', city: 'Washington', region: 'DC', postcode: '20500' }),
  ['Jane Doe', '1600 Pennsylvania Ave NW', 'Washington DC 20500', 'UNITED STATES'], 'US order');
eq(L.formatAddress(g('DE'), { name: 'Anna Schmidt', street: 'Hauptstrasse', number: '12', city: 'Berlin', postcode: '10115' }),
  ['Anna Schmidt', 'Hauptstrasse 12', '10115 Berlin', 'GERMANY'], 'Germany: street before number, postcode before city');
eq(L.formatAddress(g('GB'), { name: 'A Person', number: '10', street: 'Downing Street', city: 'London', postcode: 'sw1a 2aa' }, false),
  ['A Person', '10 Downing Street', 'LONDON', 'SW1A 2AA'], 'UK: caps town, postcode alone, no country at home');
eq(L.formatAddress(g('AE'), { name: 'Omar', street: 'Sheikh Zayed Rd', city: 'Dubai', region: 'Dubai' }),
  ['Omar', 'Sheikh Zayed Rd', 'Dubai', 'Dubai', 'UNITED ARAB EMIRATES'], 'UAE: no postcode, no empty PO Box line');
eq(L.formatAddress(g('AE'), { name: 'Omar', pobox: '123', city: 'Dubai' }).includes('P.O. Box 123'), true, 'PO Box line appears when filled');
eq(L.formatAddress(g('BR'), { street: 'Av. Paulista', number: '1000', city: 'Sao Paulo', region: 'SP', postcode: '01310-100' }),
  ['Av. Paulista, 1000', 'Sao Paulo - SP', '01310-100', 'BRAZIL'], 'Brazil: comma and dash style');
eq(L.formatAddress(g('ES'), { street: 'Calle Mayor', city: 'Madrid', postcode: '28013' }), ['Calle Mayor', '28013 Madrid', 'SPAIN'], 'empty number leaves no stray comma');
eq(L.checkPostcode(g('IN'), '110001').ok, true, 'India PIN valid');
eq(L.checkPostcode(g('IN'), '010001').ok, false, 'India PIN cannot start with 0');
eq(L.checkPostcode(g('CA'), 'k1a 0b1').ok, true, 'Canada postal code, lower case ok');
eq(L.checkPostcode(g('GB'), 'SW1A 1AA').ok, true, 'UK postcode valid');
eq(L.checkPostcode(g('NL'), '1012AB').ok, true, 'Dutch postcode without space');
eq(L.checkPostcode(g('PL'), '00950').ok, false, 'Polish postcode needs hyphen');
eq(L.checkPostcode(g('AE'), '').ok, true, 'UAE has no postcode');
eq(L.fieldsUsed(g('HK')).includes('postcode'), false, 'Hong Kong has no postcode field');
