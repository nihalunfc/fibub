import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/email-signature-maker.ts';
const d = { name: 'Asha <Rao>', role: 'Designer', company: 'Acme', phone: '+1 (555) 010-2000', email: 'asha@acme.com', website: 'acme.com', address: '1 Main St', image: 'https://acme.com/logo.png', accent: '#0a7' };
eq(L.safeColour('#0a7'), '#1a56db', 'short hex falls back'); eq(L.safeColour('#00AAff'), '#00AAff', 'valid hex kept');
eq(L.safeUrl('javascript:alert(1)'), '', 'no js url'); eq(L.safeUrl('acme.com'), 'https://acme.com', 'adds https');
for (const l of ['classic', 'compact', 'banner']) {
  const h = L.buildSignature(d, l);
  ok(h.startsWith('<table') && h.includes('Asha &lt;Rao&gt;') && !h.includes('<Rao>'), l + ' escapes name');
  ok(h.includes('href="tel:+15550102000"') && h.includes('href="mailto:asha@acme.com"'), l + ' links');
}
ok(L.buildSignature(d, 'classic').includes('<img src="https://acme.com/logo.png"'), 'img tag in output');
ok(!L.buildSignature(d, 'classic', true).includes('<img'), 'placeholder has no img');
ok(!L.buildSignature({ ...d, image: '' }, 'classic').includes('<img'), 'no image no img');
eq(L.plainText(d).split('\n').length, 6, 'plain text lines');
