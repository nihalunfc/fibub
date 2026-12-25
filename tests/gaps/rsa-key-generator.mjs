import { eq, ok, state } from './_h.mjs';
import * as L from '../../src/lib/gaps/rsa-key-generator.ts';

// Reference values made with Python cryptography (OpenSSH encoder), independent of this code.
const rsa = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDBgCzToUE5BswkH5NJmgtIYygizRsyjKR9SYLEBlTMZUZUHNnb2/xTK5HdqibcSOnfYfl802ei5XVUZzH2350OvC6yYVd1juMANRH4vhMLHgAD3O1cU2Dt4OjLGeN2oSEVRte4g9EKlhT6zRk8R+vKncNIINvbJeBud99ROlEiqwIDAQAB';
const ed = 'MCowBQYDK2VwAyEA11qYAYKxCrfVS/7TyWQHOg7hcvPapiMlrwIaaPcHURo=';
const ec = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEbcfIzvKVMTyLPxuRE5Qk/yTH/tPrTs5DL6mGUMNiiBP4luVJuwlq5Tgn7Znu8VUnsuZSPoVZLdk7g2YKt7PZDA==';
const R = L.fromBase64(rsa), E = L.fromBase64(ed), C = L.fromBase64(ec);

eq(L.opensshLine(E), 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAINdamAGCsQq31Uv+08lkBzoO4XLz2qYjJa8CGmj3B1Ea', 'Ed25519 (RFC 8032 test key) OpenSSH line');
eq(await L.fingerprint(E), 'SHA256:bbXpuKG6zhzdmnxq256TlqzFBzRl2f6OOg722cYNbU8', 'Ed25519 fingerprint');
eq(L.opensshLine(R, 'me@pc'), 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAAAgQDBgCzToUE5BswkH5NJmgtIYygizRsyjKR9SYLEBlTMZUZUHNnb2/xTK5HdqibcSOnfYfl802ei5XVUZzH2350OvC6yYVd1juMANRH4vhMLHgAD3O1cU2Dt4OjLGeN2oSEVRte4g9EKlhT6zRk8R+vKncNIINvbJeBud99ROlEiqw== me@pc', 'RSA OpenSSH line with comment (leading zero byte on n handled)');
eq(await L.fingerprint(R), 'SHA256:F9hzbcZJSm2Mkm+jx+J+VQkkDopZNtC4SWAJlxW7bVE', 'RSA fingerprint');
eq(L.opensshLine(C).split(' ')[1], 'AAAAE2VjZHNhLXNoYTItbmlzdHAyNTYAAAAIbmlzdHAyNTYAAABBBG3HyM7ylTE8iz8bkROUJP8kx/7T607OQy+phlDDYogT+JblSbsJauU4J+2Z7vFVJ7LmUj6FWS3ZO4NmCrez2Qw=', 'ECDSA P-256 OpenSSH blob');
eq(await L.fingerprint(C), 'SHA256:EbGcQ6wOXn7lYAuuaTumEPew85wSeuAcO4nHKo386rg', 'ECDSA fingerprint');
eq([L.keyBits(R), L.keyBits(E), L.keyBits(C)], ['RSA 1024 bit', 'Ed25519', 'ECDSA P-256'], 'key labels');
const pem = L.pemWrap('PUBLIC KEY', R);
eq(pem, '-----BEGIN PUBLIC KEY-----\n' + rsa.match(/.{1,64}/g).join('\n') + '\n-----END PUBLIC KEY-----\n', 'PEM wraps at 64 characters');
ok(pem.split('\n').slice(1, -2).every((l) => l.length <= 64), 'no PEM line over 64');
eq(Array.from(L.fromBase64(L.toBase64(new Uint8Array([0, 1, 254, 255])))), [0, 1, 254, 255], 'base64 round trip');
