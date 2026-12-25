export default { title: "a lost bag at the bus stand", me: "B", lines: [
  { who: "A", name: "Clerk", text: "*Good* *morning*. How can I *help* you?", cue: "You work at the desk. Greet and offer help." },
  { who: "B", name: "Diya", text: "I've *lost* a *bag*. I *left* it on the *bus* from *Palakkad*.", cue: "Say what you lost and where you left it." },
  { who: "A", name: "Clerk", text: "*What* does the *bag* *look* like?", cue: "Ask what it looks like." },
  { who: "B", name: "Diya", text: "It's a *blue* *bag* with an *orange* *strap*.", cue: "Say the colour. Give one more detail." },
  { who: "A", name: "Clerk", text: "What was *in* the bag?", cue: "Ask what was inside." },
  { who: "B", name: "Diya", text: "There was an *umbrella*, a *lunch* box and a *library* book.", cue: "Name three things. Use a or an." },
  { who: "A", name: "Clerk", text: "Is there a *name* on the *book*?", cue: "Ask if the book has a name on it." },
  { who: "B", name: "Diya", text: "*Yes*. The *name* on the book is *mine*. It's *Diya* *Thomas*.", cue: "Say yes. The name is yours." },
  { who: "A", name: "Clerk", text: "*Here* it is! The *driver* *found* it an *hour* ago.", cue: "Good news: the driver found it." },
  { who: "B", name: "Diya", text: "Thank you *so* much! Please *thank* the *driver* too.", cue: "Thank them, and the driver." },
] };
