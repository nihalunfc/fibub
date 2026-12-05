---
name: Exam countdown
num: 3265
shelf: everyday
code: T1246
section: classroom
title: "Exam countdown and revision planner: days left and a study timetable"
summary: "Add your exams with dates, subjects and topics to see the days left, then get a revision timetable spread over the days you can study, with rest days and hours per day. Print it or add it to your calendar as an .ics file."
status: live
ads: false
order: 3265
icon: calendar
works: offline
updated: 2026-12-05
related: [study-timer, planner, classroom-timer, date-calculator, flashcards]
flow:
  - { icon: calendar, label: "Add exams" }
  - { icon: sliders, label: "Set hours" }
  - { icon: table, label: "Timetable" }
  - { icon: download, label: "Print, .ics" }
---

## What it does

Add each exam with its date and the topics you must cover. The page shows how many days are left for each one, then builds a revision timetable that spreads every topic over the days between today and the exam. You choose how many one-hour sessions you can do each day and which weekdays are rest days, such as Sunday.

The planner gives the next session to the exam that is most behind: the one with the most topics still to place for each study day it has left. That way a close exam is not forgotten while a far one is being revised, and nothing is crammed into the last night if there is room earlier. If the days do not hold all your topics, it says how many are left over so you can add hours or drop a rest day. Use the [[study-timer]] to focus on each session and [[flashcards]] to revise the facts, or put the sessions into the [[planner]].

## How to use it

1. Check today's date, then type each exam's name, its date and, if you like, its topics (separated by commas or new lines).
2. Set how many sessions you can do per day and tick the rest days.
3. Read the timetable. Every line is one session.
4. Press Print, or Download .ics to add the exam dates and sessions to a calendar app.

## What each setting does

- **Sessions per day**: how many study slots you can fit in one day. A session is one block of the length you pick.
- **Rest days**: weekdays when nothing is planned.
- **Session length**: used only for the calendar file, so each session shows with a time.
- **First session at**: the time the day's first session starts in the calendar file.
- **Remember my exams**: off to start with. When ticked, your exams are kept in this browser only, never sent anywhere. Press Clear to remove them.

## Worked example

Today is Monday 7 December. Maths is on 14 December with four topics and Science on 16 December with three. You pick one session a day and Sunday off. The planner finds seven sessions to place and seven study days (7 to 12 December and the 14th, before Science). Maths gets Monday, Tuesday, Wednesday and Friday; Science gets Thursday, Saturday and Monday 14th, so every topic is covered and Maths is finished before its paper.

## FAQs

**What if an exam has no topics?** It gets four general revision sessions, which you can rename by typing topics.

**Does it count the exam day?** No. Revision stops the day before each exam. The exam date itself is shown as an exam in the calendar file.

**Are my exams stored anywhere?** Only if you tick the box to remember them, and then only in your own browser.
