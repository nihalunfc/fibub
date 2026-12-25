---
name: Blur faces video
num: 4619
shelf: everyday
code: T2319
section: ai-photo
title: "Blur faces in a video: hide faces and number plates, free"
seoTitle: "Blur faces in video, free and private"
summary: "Find the faces in a video, then blur, pixelate or cover them in every frame. Untick the people you want to keep visible. It all runs on your own device."
status: live
ads: false
order: 4619
icon: image
works: offline
updated: 2026-12-19
related: [video-background-remover, blur-faces, video-trimmer, crop-video]
sources:
  - "Face finder: MediaPipe BlazeFace (short range) by Google (Apache-2.0), served by fibub and run on your device with MediaPipe Tasks Vision 1.5.0 (Apache-2.0). Credited in NOTICE."
  - "Tracking (joining the same face from frame to frame by overlap and distance) is fibub's own code; there is no cloud service."
  - "Reading and writing video with Mediabunny (MPL-2.0, credited in NOTICE) and the browser's own WebCodecs encoder (W3C). Nothing is uploaded."
flow:
  - { icon: file, label: "Open video" }
  - { icon: search, label: "Find faces" }
  - { icon: check, label: "Pick whom" }
  - { icon: download, label: "Download" }
---

## What it does

Blurring a face in a video by hand means keyframing a mask on every frame, or paying for an editor with "face tracking". This tool does it for you. An open AI model looks through the video, finds the faces, and follows each person from frame to frame, even when they turn away for a moment. You then see a list of the faces it found, each with a small picture and the seconds it appears. Tick the ones to hide and untick the ones you want to leave visible, such as yourself.

People use it for videos of children, crowds, street footage, a bystander who asked not to appear, or a customer who has not agreed to be filmed. You can also **draw a box by hand** for anything the finder cannot know about, such as a number plate, a screen, a letter or a name badge, and say from which second to which second it should stay hidden. Everything happens on your phone or computer; the video is never uploaded. Afterwards, trim with [[video-trimmer]], use [[blur-faces]] for single photos, or [[video-background-remover]] to hide the whole background instead.

## How to use it

1. Press **Download the AI model** (only the first time; it is small).
2. Open your video and press **Find the faces**. A 30-second clip takes a few seconds to a minute.
3. Check the list. Untick any face you do not want hidden.
4. Pick **Blur**, **Pixelate** or **Solid colour** and move the preview slider to check a few moments.
5. Optional: press **Draw a box on the picture** and drag over a plate or screen. Set its start and end second.
6. Press **Make the video**, watch it, then **Download**.

## What each setting does

- **Hide with**: blur softens, pixelate makes big squares, solid colour covers fully. Solid is the safest when you must be sure nobody can recover the face.
- **Strength**: how strong the blur or how big the squares are. Higher is harder to undo.
- **Extra room around the face**: grows the hidden area so ears, hairline and chin are covered even when the face moves between checks. 0.3 is a good start.
- **Shape**: oval follows a face better; rectangle hides more.
- **Keep hiding after a miss**: if the finder loses a face for a moment (a turn of the head, a hand in front), the last known position stays hidden for this many seconds.
- **Quality**: 720p is faster; 1080p keeps more detail.

## Worked example

A 20-second street clip with three people. The tool checks the video about 20 times a second of footage it can afford (here 200 checks), finds three faces and lists them as Face 1 (0.0 to 20.0 s), Face 2 (2.4 to 14.8 s) and Face 3 (9.0 to 20.0 s). You untick Face 1, because that is you. With **Blur**, strength 6 and 0.3 extra room, the other two faces are hidden for as long as they appear. A number plate at the edge is covered by a drawn box from 5 s to 12 s.

## FAQs

**Is my video uploaded?** No. The finder is a small file that fibub serves to your browser once. After that the work is done on your own device, and the video never leaves it.

**Can it miss a face?** Yes. Faces that are tiny, turned away, in strong shadow or partly covered can be missed, and no tool is perfect. Always play the result before posting, and add a hand-drawn box for any gap.

**Can someone undo the blur?** Not from the video you download: the original pixels are replaced. Use **Solid colour** for the most certain result.

**Does it add a watermark?** No. The sound is kept as it was, and no mark is added.

**Do I need a legal reason to blur?** No. Blurring is your choice; this tool only helps you do it. Rules about filming people differ by country, so check the local rules for what you may publish.
