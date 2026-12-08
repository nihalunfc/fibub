---
name: Key pair generator
num: 3541
shelf: everyday
code: T1441
section: passwords
title: "Key pair generator: RSA, ECDSA and Ed25519 keys with SSH public key"
summary: "Make an RSA, ECDSA or Ed25519 key pair in your browser. Get PEM private and public keys, the OpenSSH public key line and the SHA-256 fingerprint. Nothing leaves your device."
status: live
ads: false
order: 3541
icon: lock
works: offline
updated: 2026-12-07
related: [hash-checker, text-encryption, password-generator]
sources:
  - "Key generation: W3C Web Cryptography API (w3.org/TR/WebCryptoAPI, checked 2026-12-07), run by your browser. Ed25519 support depends on the browser."
  - "Formats: PKCS#8 private keys (RFC 5208), SubjectPublicKeyInfo (RFC 5280), OpenSSH public keys (RFC 4253, RFC 5656, RFC 8709), fingerprints as printed by ssh-keygen -l. Check the official source and your organisation's rules for key sizes."
flow:
  - { icon: sliders, label: "Type" }
  - { icon: lock, label: "Generate" }
  - { icon: copy, label: "Copy" }
  - { icon: download, label: "Save" }
---

## What it does

A key pair is two linked files: a public key you can hand out, and a private key you keep. Servers use the public half to recognise you, for example when you log in with SSH or add a deploy key to GitHub. This key pair generator makes RSA (2048, 3072 or 4096 bit), ECDSA (P-256 or P-384) and, where your browser supports it, Ed25519 pairs.

You get the private key as PEM (PKCS#8), the public key as PEM, a ready-to-paste OpenSSH public key line, and the SHA-256 fingerprint to check it against what a server shows. The keys are made by your browser's own cryptography and are never uploaded or saved. Treat the private key like a password: see [[password-generator]] for strong passwords, [[hash-checker]] for checking file hashes, and [[text-encryption]] for protecting text.

## How to use it

1. Choose a key type. RSA 2048 works almost everywhere; Ed25519 is short and modern.
2. Optionally add a comment such as you@laptop, which is added to the end of the public key line.
3. Press Generate key pair. RSA 4096 can take several seconds.
4. Copy or download the public key and put it where it is needed. Download the private key, store it safely and restrict it with chmod 600.

## What each setting does

- **RSA bit size**: bigger is stronger and slower. 2048 is the usual minimum today; 3072 and 4096 give more margin.
- **ECDSA P-256 and P-384**: elliptic curve keys that are much shorter than RSA for similar strength.
- **Ed25519**: a modern short key, supported by recent OpenSSH, GitHub and most services. If your browser lacks it, the option is greyed out.
- **Comment**: only a label on the public key line. It does not affect the key.
- **Fingerprint**: SHA-256 of the public key, in the same form as ssh-keygen -l, so you can compare it with a server's list.

## Worked example

The Ed25519 public key from the RFC 8032 test vector, d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a, becomes the OpenSSH line ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAINdamAGCsQq31Uv+08lkBzoO4XLz2qYjJa8CGmj3B1Ea with the fingerprint SHA256:bbXpuKG6zhzdmnxq256TlqzFBzRl2f6OOg722cYNbU8. This tool's checks use that exact key, plus a fixed RSA and ECDSA key, to make sure the encoding matches OpenSSH.

## FAQs

**Is it safe to make a key in a web page?** The page runs your browser's cryptography and sends nothing out. Even so, for important systems many people make keys on the machine that will use them, with ssh-keygen. Never reuse a key you made for testing.

**Where do I put the private key?** In a protected place such as ~/.ssh with permissions 600. Anyone who gets it can act as you. If it leaks, replace the key everywhere.

**Why does my SSH program not read the private PEM?** Some older tools want the OpenSSH private format. The page shows the ssh-keygen command that converts it.

**Can I protect the private key with a passphrase?** Not here. Add one afterwards with ssh-keygen -p.

**Is the private key stored?** No. Closing or reloading the page removes it.
