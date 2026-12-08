import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/email-header-viewer.ts';
const raw = `Received: from mail.example.org (mail.example.org [203.0.113.5])
\tby mx.google.com with ESMTPS id abc123
\tfor <me@gmail.com>; Tue, 01 Dec 2026 10:00:09 +0000 (UTC)
Received: from [10.0.0.2] (host.local) by mail.example.org with SMTP id x;
 Tue, 01 Dec 2026 10:00:02 +0000
Authentication-Results: mx.google.com;
 spf=pass smtp.mailfrom=example.org;
 dkim=pass header.d=example.org;
 dmarc=fail (p=NONE) header.from=example.org
From: =?UTF-8?B?Q2Fmw6k=?= =?UTF-8?B?IFN1cHBvcnQ=?= <help@example.org>
Reply-To: someone@other.net
Subject: =?utf-8?Q?Caf=C3=A9_menu?= for
 you
Date: Tue, 01 Dec 2026 10:00:00 +0000
Message-ID: <abc@example.org>
Return-Path: <bounce@example.org>

Body text here`;
const u = L.unfold(raw);
eq(u.length, 9, 'nine headers, body ignored');
ok(u[1].value.startsWith('from [10.0.0.2]') && u[1].value.includes('SMTP id x; Tue'), 'folded lines are joined');
eq(L.decodeWords('=?UTF-8?B?Q2Fmw6k=?= =?UTF-8?B?IFN1cHBvcnQ=?='), 'Café Support', 'two adjacent base64 words join with no space');
eq(L.decodeWords('=?utf-8?Q?Caf=C3=A9_menu?= x'), 'Café menu x', 'Q encoding');
const r = L.analyse(raw);
eq(r.subject, 'Café menu for you', 'subject decoded');
eq(r.hops.length, 2, 'two hops');
eq(r.hops[0].by, 'mail.example.org', 'oldest hop first');
eq(r.hops[1].gapSec, 7, 'seven seconds between hops');
eq(r.totalDelaySec, 7, 'total delay');
eq(L.fmtDuration(3725), '1 hour 2 minutes', 'duration text');
eq(r.auth.map((a) => a.method + '=' + a.result).join(','), 'SPF=pass,DKIM=pass,DMARC=fail', 'auth results');
ok(r.flags.some((x) => x.text.includes('different domain')), 'reply-to mismatch flagged');
ok(r.flags.some((x) => x.text.startsWith('DMARC fail')), 'failed auth flagged');
const p = L.analyse('From: "ceo@bank.com" <x@evil.test>\nSubject: hi');
ok(p.flags.some((x) => x.text.includes('display name')), 'display name address mismatch');
eq(L.baseDomain('mail.bbc.co.uk'), 'bbc.co.uk', 'base domain co.uk');
