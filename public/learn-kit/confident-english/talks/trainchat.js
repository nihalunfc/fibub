export default { title: "a chat on the train", me: "B", lines: [
  { who: "A", name: "Passenger", text: "*Hot* today, *isn't* it?", cue: "Start with the weather. Add a tag." },
  { who: "B", name: "Student", text: "*Yes*, it *is*. The *fan* isn't *working*, *is* it?", cue: "Agree. Mention the fan. Add a tag." },
  { who: "A", name: "Passenger", text: "*No*, it *isn't*. You're a *student*, *aren't* you?", cue: "Say no. Guess that they are a student." },
  { who: "B", name: "Student", text: "*Yes*, I *am*. I'm in *Class* *ten*.", cue: "Say yes and give your class." },
  { who: "A", name: "Passenger", text: "You don't *live* in *Kottayam*, *do* you?", cue: "Guess that they do not live in Kottayam." },
  { who: "B", name: "Student", text: "*No*, I *don't*. I'm *visiting* my *grandparents*.", cue: "Say no. Explain your trip." },
  { who: "A", name: "Passenger", text: "They'll be *happy* to *see* you, *won't* they?", cue: "Say they will be happy. Add a tag." },
  { who: "B", name: "Student", text: "I *hope* so! This is *Ettumanoor*, *isn't* it?", cue: "You hope so. Check the name of the station." },
  { who: "A", name: "Passenger", text: "*Yes*, it *is*. *Kottayam* is *next*.", cue: "Say yes. Tell them the next stop." },
] };
