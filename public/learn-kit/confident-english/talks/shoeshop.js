export default { title: "buying shoes", me: "B", lines: [
  { who: "A", name: "Shopkeeper", text: "*Hello*. *Can* I *help* you?", cue: "You work in the shop. Offer help." },
  { who: "B", name: "Student", text: "*Yes*, please. I'm *looking* for *running* shoes.", cue: "Say yes. Say what you want." },
  { who: "A", name: "Shopkeeper", text: "*What* *size* do you *take*?", cue: "Ask the size." },
  { who: "B", name: "Student", text: "Size *eight*. *How* *much* are these *black* ones?", cue: "Say your size. Ask the price of the black ones." },
  { who: "A", name: "Shopkeeper", text: "They're *eighteen* *hundred* rupees.", cue: "Give the price: 1800." },
  { who: "B", name: "Student", text: "Can I *try* them *on*?", cue: "Ask to wear them first." },
  { who: "A", name: "Shopkeeper", text: "*Sure*. The *mirror* is *over* there.", cue: "Say yes. Show the mirror." },
  { who: "B", name: "Student", text: "They're a *bit* *tight*. Do you *have* a *bigger* size?", cue: "There is a problem. Ask for another size." },
  { who: "A", name: "Shopkeeper", text: "*Yes*, here's a *nine*.", cue: "Give a nine." },
  { who: "B", name: "Student", text: "*Perfect*. I'll *take* them. *Can* I *pay* by *card*?", cue: "Decide to buy. Ask how to pay." },
] };
