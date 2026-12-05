---
name: Subnet calculator
num: 3108
shelf: everyday
code: T1089
section: web-servers
title: "IP subnet calculator: CIDR to network, broadcast, hosts and mask"
summary: "Enter an IPv4 address with a CIDR prefix or mask to get the network, broadcast, host range, mask, wildcard and binary, split it into subnets, or read an IPv6 prefix."
status: live
ads: false
order: 3108
icon: calculator
works: offline
updated: 2026-12-05
related: [cron-explainer, url-encoder, base64-converter, regex-tester]
sources:
  - "CIDR notation from RFC 4632; private ranges from RFC 1918; /31 point-to-point links from RFC 3021; IPv6 addressing from RFC 4291 and documentation range from RFC 3849. fibub's own working."
flow:
  - { icon: pencil, label: "Address" }
  - { icon: calculator, label: "Work out" }
  - { icon: table, label: "Split" }
  - { icon: copy, label: "Copy" }
---

## What it does

A subnet is a block of IP addresses that share the same first part. The prefix after the slash (`/26`) says how many of the 32 bits are the shared network part; the rest identify the hosts inside it. This calculator takes any address with a prefix or a subnet mask and gives you the network address, the broadcast address, the first and last usable host, how many hosts fit, the mask and the wildcard mask, and the whole thing in binary so you can see where the line falls.

It can then split the block into smaller equal subnets and list each one, and it reads IPv6 prefixes too: full and short forms, first and last address and how many /64 networks fit inside. Nothing leaves your browser. For the other side of networking jobs see [[cron-explainer]] for schedules, [[url-encoder]] for web addresses and [[base64-converter]] for encoded data.

## How to use it

1. Type an address with a prefix (`192.168.1.130/26`) or with a mask (`192.168.1.130 255.255.255.192`). Tap a sample to try one.
2. Read the headline sentence, then the table. **Copy result** copies it as text.
3. In **Split into smaller subnets**, pick a longer prefix. The table lists every subnet with its network, first host, last host and broadcast. **Download CSV** saves it.
4. Type an IPv6 address such as `2001:db8:abcd::1/48` to see its range and /64 count.

## What each result means

- **Network address**: the first address of the block; it names the subnet and is not given to a host.
- **Broadcast address**: the last address, used to reach every host at once. A /31 and a /32 have none.
- **Usable hosts**: total addresses minus the network and broadcast ones. A /31 (two addresses) is allowed on point-to-point links, and a /32 is a single host.
- **Subnet mask / Wildcard**: the mask has 1 bits for the network part; the wildcard is its opposite, used in access lists.
- **Kind**: whether the address is private (RFC 1918), loopback, link-local, multicast or public.

## Worked example

`192.168.1.130/26` has a mask of 255.255.255.192 (26 one-bits). Its network is 192.168.1.128 and its broadcast 192.168.1.191. The usable hosts run from 192.168.1.129 to 192.168.1.190, which is 62 hosts out of 64 addresses. The wildcard is 0.0.0.63. Splitting `192.168.1.0/24` into /26 gives 4 subnets of 64 addresses: .0, .64, .128 and .192. For `2001:db8:abcd::1/48` the range runs from 2001:db8:abcd:: to 2001:db8:abcd:ffff:ffff:ffff:ffff:ffff and holds 65,536 networks of /64.

## FAQs

**Why are two addresses lost in every subnet?** One is the network name and one is the broadcast, so a /24 has 256 addresses but 254 usable hosts.

**Is a private address safe to type here?** Yes. Nothing is sent anywhere; the sums happen on your device.

**What about VLSM, supernets or overlapping checks?** Splitting gives equal-sized subnets. For unequal sizes, split first, then split one of the results again.

**Why is 2001:db8 shown as "Documentation range"?** It is reserved for examples (RFC 3849) and never used on the real internet.
