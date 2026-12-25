export default { title: "calling a football academy", me: "B", lines: [
  { who: "A", name: "Receptionist", text: "*Good* *afternoon*, *Green* *Field* Academy.", cue: "Answer the phone at the academy." },
  { who: "B", name: "Nandana", text: "*Good* *afternoon*. *This* is *Nandana* *speaking*. I'm *calling* about the *summer* camp.", cue: "Greet, say your name and why you are calling." },
  { who: "A", name: "Receptionist", text: "*Certainly*. *How* can I *help*?", cue: "Offer help." },
  { who: "B", name: "Nandana", text: "*When* does it *start*?", cue: "Ask for the starting date." },
  { who: "A", name: "Receptionist", text: "On the *fifteenth* of *April*, at *seven* in the *morning*.", cue: "15 April, 7 a.m." },
  { who: "B", name: "Nandana", text: "*Sorry*, the *line* isn't *clear*. Did you say *fifteenth* or *fiftieth*?", cue: "You did not hear well. Check the number." },
  { who: "A", name: "Receptionist", text: "*Fifteenth*. One *five*.", cue: "Say it again, digit by digit." },
  { who: "B", name: "Nandana", text: "*Thank* you. Could you *send* me the *details*?", cue: "Say thanks. Ask for the details." },
  { who: "A", name: "Receptionist", text: "*Sure*. *What's* your *number*?", cue: "Say yes. Ask for the number." },
  { who: "B", name: "Nandana", text: "It's *nine*, double *four*, *seven*, *zero*, double *one*, double *two*, *three*.", cue: "Give this number: 94470 11223." },
  { who: "A", name: "Receptionist", text: "*Got* it. *Thanks* for *calling*.", cue: "Say you have it. End politely." },
  { who: "B", name: "Nandana", text: "*Thank* you. *Bye*!", cue: "Say thanks and goodbye." },
] };
