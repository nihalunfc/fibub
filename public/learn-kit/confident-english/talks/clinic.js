export default { title: "at the clinic", me: "B", lines: [
  { who: "A", name: "Doctor", text: "*Come* in. *What's* the *problem*?", cue: "You are the doctor. Ask what is wrong." },
  { who: "B", name: "Patient", text: "I've had a *sore* *throat* for *three* *days*.", cue: "Say the problem and how long." },
  { who: "A", name: "Doctor", text: "Do you have a *fever*?", cue: "Ask about fever." },
  { who: "B", name: "Patient", text: "*Yes*, I *had* a *fever* last *night*, but not *now*.", cue: "Last night yes, now no." },
  { who: "A", name: "Doctor", text: "Does it *hurt* when you *swallow*?", cue: "Ask about swallowing." },
  { who: "B", name: "Patient", text: "*Yes*, *especially* on the *left* side.", cue: "Say yes, and which side is worse." },
  { who: "A", name: "Doctor", text: "Are you *allergic* to any *medicine*?", cue: "Ask about allergies." },
  { who: "B", name: "Patient", text: "*No*, I *don't* *think* so.", cue: "Say no, as far as you know." },
  { who: "A", name: "Doctor", text: "*Take* this *after* *food*, and *drink* plenty of *water*.", cue: "Tell them when to take the medicine, and to drink water." },
  { who: "B", name: "Patient", text: "*How* *often* should I *take* it?", cue: "Ask how many times a day." },
  { who: "A", name: "Doctor", text: "*Twice* a *day*, for *five* *days*.", cue: "Give the answer: two times, five days." },
  { who: "B", name: "Patient", text: "*Twice* a day for *five* days. *Thank* you, doctor.", cue: "Repeat it to be sure. Say thanks." },
] };
