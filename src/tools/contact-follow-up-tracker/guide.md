---
name: Follow-up tracker
num: 3259
shelf: money
code: T1240
section: small-business
title: "Contact follow-up tracker: a simple free CRM for small business"
summary: "Keep a list of customers and leads with the stage, last contact and next follow-up date, see who is due today, and import or export CSV. Stays in your tab unless you opt in."
seoTitle: "Follow-up tracker: simple free CRM for small business"
status: live
ads: false
order: 3259
icon: table
works: offline
updated: 2026-12-05
related: [invoice-maker, planner, task-board, kpi-dashboard, swot-analysis-maker]
sources:
  - "fibub's own tool; no outside rules or rates. The stages (Lead, Contacted, Meeting, Proposal, Won, Lost) are a common simple sales pipeline."
flow:
  - { icon: pencil, label: "Add" }
  - { icon: calendar, label: "Set date" }
  - { icon: check, label: "Due today" }
  - { icon: download, label: "CSV" }
---

## What it does

Most small businesses lose sales because nobody followed up. This is a simple contact list for that: name, company, stage, last contact, next follow-up date and notes. The "Due now" list at the top shows everyone whose follow-up is today or overdue, oldest first, so you know whom to call this morning.

It is not a cloud CRM, and that is the point. Your contacts are people's names and phone numbers, so they stay in this tab. Close it and they are gone, unless you tick "Keep on this device", which saves them in this browser only (never sent anywhere) and has a Clear button. Export CSV any time to back up or open in a spreadsheet. When a lead says yes, send the bill with the [[invoice-maker]] and plan the delivery in the [[planner]].

## How to use it

1. Type a name (and company), pick a stage and a next follow-up date, then press Add.
2. Check "Due now" each day. Press "Done: +7 days" to log a contact today and push the next date a week on, or edit the dates yourself.
3. Change the stage as the deal moves. Won and Lost contacts leave the due list.
4. Use Import CSV for a list you already have (columns: Name, Company, Stage, Last contact, Next follow-up, Notes; dates as 2026-12-31), and Export CSV to save.

## What each setting does

- **Stage**: Lead, Contacted, Meeting, Proposal, Won, Lost. Unknown stages in an import become Lead.
- **Done: +7 days**: sets Last contact to today and Next follow-up to seven days from today.
- **Keep on this device**: off by default. When ticked, the list is stored in this browser only. Clear removes it.
- **Dates**: written year-month-day. Anything else on import is dropped and counted in a message.

## Worked example

Today is 2026-12-05. Asha (Lead, next 2026-12-03) is 2 days overdue, Ben (Meeting, next 2026-12-05) is due today, Chen (Proposal, next 2026-12-09) is in 4 days and Dev (Won) is never listed. The due list shows Asha then Ben. Press "Done: +7 days" on Ben and his next date becomes 2026-12-12.

## FAQs

**Where is my list stored?** Only in this tab's memory, unless you tick the box, and then only in this browser. Nothing is uploaded.

**Can I use it on my phone?** Yes. Export the CSV and import it on the other device.

**Does it send reminders?** No. It only shows the list when you open it.
