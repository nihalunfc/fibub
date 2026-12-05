---
name: Referral wait tracker
num: 3104
shelf: science
code: T1085
section: referrals-admin
title: "Referral wait tracker: follow up on a specialist referral"
seoTitle: "Specialist referral wait tracker and follow-up script"
summary: "Track your specialist referrals: days waited, when to call if the clinic has not confirmed, a polite call script, and calendar reminders. Kept only on your device, and only if you choose."
status: live
ads: false
order: 3104
icon: calendar
works: offline
updated: 2026-12-05
related: [referral-checker, visit-prep]
sources:
  - "Follow-up timings are settings you choose (defaults: chase after 2 weeks without confirmation, and after 2 months without news). They are not official targets."
flow:
  - { icon: pencil, label: "Add referral" }
  - { icon: clock, label: "Days waited" }
  - { icon: phone, label: "Call script" }
  - { icon: calendar, label: "Reminders" }
---

## What it does

In Canada and many other places, the wait for a specialist starts when your family doctor sends the referral. Referrals sometimes go missing, sit unconfirmed or get sent back for more information, and patients often only find out weeks later. This tracker keeps each referral in one place with the date it was sent and where it stands: sent, received by the clinic, booked or seen. It shows the days waited and tells you when it is time to call. It also gives you a short, polite script with your details and the referral date.

Reminders go into your own calendar as an .ics file. Nothing is sent anywhere. Your list is kept in this browser only if you tick the box, and the Clear button removes it.

Before the referral goes out, your doctor can check it with the [[referral-checker]]; before the appointment, get ready with [[visit-prep]].

## How to use it

1. Add a referral: specialty, clinic, clinic phone and the date it was sent.
2. Update the status when the clinic confirms it or books you, and add the appointment date.
3. Read **What to do next**. When it says **Call now**, open the call script.
4. After you call, put in the date of the call. The next chase date then moves forward.
5. Press **Add reminders to my calendar** to get the next step and appointment for each referral.

## What each setting does

- **Chase if not confirmed after**: how long to wait for a clinic to confirm before calling (1 to 3 weeks).
- **Chase again after no news for**: how often to check on a referral the clinic already has (1 to 3 months).
- **Region**: guessed from your device. It names your health number in the script (health card, NHS number, ABHA or insurance ID).
- **Remember my referrals**: keeps the list in this browser only. Off by default.

## Worked example

An orthopaedics referral sent on 1 November is still "Sent, not confirmed" on 5 December. That is 34 days, past the 2-week setting, so the page says **Call now** and gives a script. You call on 5 December and the clinic confirms it has the referral. Set the status to "Clinic has it, no date" and the last call to 5 December. The next follow-up moves to 3 February.

## FAQs

**Does calling make the wait longer?** No. Calling to check the clinic received the referral is normal. Ask too about cancellation lists.

**What if things get worse while I wait?** See your family doctor. They can send an update or ask for the referral to be made urgent. In an emergency, call your local emergency number.

**Is my list sent anywhere?** No. It stays in this tab, or in this browser if you choose to keep it.
