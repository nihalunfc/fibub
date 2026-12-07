import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/text-extractor.ts';

const text = `Contact Ann at Ann.Lee@Example.com or ann.lee@example.com, call +1 (416) 555-0100 or 416-555-0100.
Visit https://example.com/path?q=1, or (www.example.org/a_(b)). Server 192.168.1.10 and 10.0.0.256.
Meeting 2026-12-07, again on 7/12/2026 and 31.02.2026 (13/13/2026 is no date). Bill: 1,250.50 for 3 items, -4 refund.
Follow @fibub_tools and #FreeTools #freetools #2026 but not me@x.org.`;
const f = L.findAll(text);
eq(f.emails, ['Ann.Lee@Example.com', 'ann.lee@example.com', 'me@x.org'], 'emails');
eq(f.urls, ['https://example.com/path?q=1', 'www.example.org/a_(b)'], 'urls trim trailing punctuation, keep balanced bracket');
eq(f.phones, ['+1 (416) 555-0100', '416-555-0100'], 'phones, not dates or IPs');
eq(f.ips, ['192.168.1.10'], 'ip, 256 rejected');
eq(f.dates, ['2026-12-07', '7/12/2026', '31.02.2026'], 'dates (shape check only) and 13/13 rejected');
eq(f.hashtags, ['#FreeTools', '#freetools'], 'hashtags need a letter');
eq(f.mentions, ['@fibub_tools'], 'mentions skip emails');
ok(f.numbers.includes('1,250.50') && f.numbers.includes('-4') && f.numbers.includes('3') && !f.numbers.includes('2026'.concat('x')), 'numbers');
ok(!f.numbers.includes('416') && !f.numbers.includes('192'), 'numbers skip parts of phones and IPs');
const u = L.extract(text, { unique: true, sort: 'none' });
eq(u.emails.items, ['Ann.Lee@Example.com', 'me@x.org'], 'unique emails ignore case');
eq(u.emails.counts, [2, 1], 'counts');
eq(u.phones.items, ['+1 (416) 555-0100'], 'phones deduped by last 10 digits');
eq(L.extract(text, { unique: true, sort: 'az' }).hashtags.items, ['#FreeTools'], 'unique hashtags case-insensitive');
eq(L.extract('9 100 20', { unique: false, sort: 'az' }).numbers.items, ['9', '20', '100'], 'numbers sort numerically');
eq(L.extract('a@x.io b@y.io b@y.io', { unique: true, sort: 'count' }).emails.items, ['b@y.io', 'a@x.io'], 'sort by count');
