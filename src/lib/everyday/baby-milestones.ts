// Baby milestones by age, written in fibub's own words from the CDC 'Learn the Signs. Act Early.' lists (2022 update, with the AAP).
// Pure data and maths, no DOM. Not a diagnosis: the lists show what most children (75% or more) can do by that age.
export const CATS = {"s": "Social and emotional", "l": "Language and communication", "c": "Learning and thinking", "m": "Movement and physical"} as const;
export type Cat = keyof typeof CATS;
export type Stage = { months: number; label: string; items: Record<Cat, string[]> };
export const STAGES: Stage[] = [
 {
  "months": 2,
  "label": "2 months",
  "items": {
   "s": [
    "Settles when you talk to or pick up baby",
    "Looks at your face",
    "Seems happy to see you",
    "Smiles back when you smile or talk"
   ],
   "l": [
    "Makes sounds other than crying",
    "Reacts to loud sounds"
   ],
   "c": [
    "Follows you with their eyes as you move",
    "Looks at a toy for a few seconds"
   ],
   "m": [
    "Lifts head when on tummy",
    "Moves both arms and both legs",
    "Opens hands for a moment"
   ]
  }
 },
 {
  "months": 4,
  "label": "4 months",
  "items": {
   "s": [
    "Smiles without being prompted, to get your attention",
    "Chuckles when you try to make them laugh",
    "Looks, moves or makes sounds to keep your attention"
   ],
   "l": [
    "Coos (\"oooo\", \"aahh\")",
    "Makes sounds back when you talk",
    "Turns head toward your voice"
   ],
   "c": [
    "Opens mouth when they see the breast or bottle if hungry",
    "Looks at their own hands with interest"
   ],
   "m": [
    "Holds head steady when held upright",
    "Holds a toy placed in their hand",
    "Swings an arm at toys",
    "Brings hands to mouth",
    "Pushes up on elbows or forearms on tummy"
   ]
  }
 },
 {
  "months": 6,
  "label": "6 months",
  "items": {
   "s": [
    "Knows familiar people",
    "Likes looking at themselves in a mirror",
    "Laughs"
   ],
   "l": [
    "Takes turns making sounds with you",
    "Blows raspberries",
    "Squeals"
   ],
   "c": [
    "Puts things in their mouth to explore",
    "Reaches for a toy they want",
    "Closes lips to show they have had enough food"
   ],
   "m": [
    "Rolls from tummy to back",
    "Pushes up on straight arms on tummy",
    "Leans on hands to stay upright when sitting"
   ]
  }
 },
 {
  "months": 9,
  "label": "9 months",
  "items": {
   "s": [
    "Is shy, clingy or fearful with strangers",
    "Shows several expressions (happy, sad, angry, surprised)",
    "Looks when you say their name",
    "Reacts when you leave (looks, reaches or cries)",
    "Smiles or laughs during peek-a-boo"
   ],
   "l": [
    "Babbles in strings such as \"mamama\" or \"bababa\"",
    "Lifts arms to be picked up"
   ],
   "c": [
    "Looks for things that fell out of sight",
    "Bangs two things together"
   ],
   "m": [
    "Gets into a sitting position alone",
    "Passes things from one hand to the other",
    "Rakes food toward themselves with fingers",
    "Sits without support"
   ]
  }
 },
 {
  "months": 12,
  "label": "12 months",
  "items": {
   "s": [
    "Plays simple games such as pat-a-cake"
   ],
   "l": [
    "Waves bye-bye",
    "Calls a parent mama, dada or another special name",
    "Understands \"no\" (pauses or stops)"
   ],
   "c": [
    "Puts something in a container, like a block in a cup",
    "Looks for a toy they saw you hide"
   ],
   "m": [
    "Pulls up to stand",
    "Walks while holding on to furniture",
    "Drinks from an open cup you hold",
    "Picks up small food between thumb and finger"
   ]
  }
 },
 {
  "months": 15,
  "label": "15 months",
  "items": {
   "s": [
    "Copies other children at play",
    "Shows you something they like",
    "Claps when excited",
    "Hugs a doll or toy",
    "Shows affection (hugs, cuddles, kisses)"
   ],
   "l": [
    "Tries one or two words besides mama or dada",
    "Looks at a familiar object when you name it",
    "Follows a request given with a gesture and words",
    "Points to ask for something or for help"
   ],
   "c": [
    "Tries to use things the right way (phone, cup, book)",
    "Stacks at least two small objects"
   ],
   "m": [
    "Takes a few steps alone",
    "Feeds themselves some finger food"
   ]
  }
 },
 {
  "months": 18,
  "label": "18 months",
  "items": {
   "s": [
    "Moves away from you but checks you are near",
    "Points to show you something interesting",
    "Holds out hands to be washed",
    "Looks at a few pages of a book with you",
    "Helps dress by pushing an arm through a sleeve or lifting a foot"
   ],
   "l": [
    "Tries three or more words besides mama or dada",
    "Follows a one-step request without gestures"
   ],
   "c": [
    "Copies you doing chores, like sweeping",
    "Plays with toys in a simple way, like pushing a car"
   ],
   "m": [
    "Walks without holding on",
    "Scribbles",
    "Drinks from an open cup, sometimes spilling",
    "Feeds themselves with their fingers",
    "Tries to use a spoon",
    "Climbs on and off a couch or chair alone"
   ]
  }
 },
 {
  "months": 24,
  "label": "2 years",
  "items": {
   "s": [
    "Notices when others are hurt or upset",
    "Looks at your face to learn how to react in a new situation"
   ],
   "l": [
    "Points to things in a book when asked",
    "Says at least two words together",
    "Points to at least two body parts when asked",
    "Uses gestures beyond waving and pointing"
   ],
   "c": [
    "Holds one object while using the other hand",
    "Tries switches, knobs or buttons on a toy",
    "Plays with more than one toy at once"
   ],
   "m": [
    "Kicks a ball",
    "Runs",
    "Walks up a few stairs, with or without help",
    "Eats with a spoon"
   ]
  }
 },
 {
  "months": 30,
  "label": "2.5 years (30 months)",
  "items": {
   "s": [
    "Plays next to other children and sometimes with them",
    "Shows off a skill to get your attention",
    "Follows simple routines, such as helping tidy up"
   ],
   "l": [
    "Says about 50 words",
    "Puts two or more words together, including an action word",
    "Names pictured objects in a book when asked",
    "Uses I, me and we"
   ],
   "c": [
    "Uses objects in pretend play",
    "Solves simple problems, like standing on a stool to reach",
    "Follows two-step instructions",
    "Names at least one colour"
   ],
   "m": [
    "Twists things such as doorknobs or lids",
    "Takes off some clothes alone",
    "Jumps off the ground with both feet",
    "Turns book pages one at a time"
   ]
  }
 },
 {
  "months": 36,
  "label": "3 years",
  "items": {
   "s": [
    "Calms down within 10 minutes after you leave, like at a drop-off",
    "Notices other children and joins them to play"
   ],
   "l": [
    "Holds a back-and-forth conversation of at least two turns",
    "Asks who, what, where or why questions",
    "Says what action is happening in a picture",
    "Says their first name when asked",
    "Is understood by others most of the time"
   ],
   "c": [
    "Draws a circle after you show how",
    "Avoids touching hot things when warned"
   ],
   "m": [
    "Strings large beads or macaroni",
    "Puts on some clothes alone, like loose pants or a jacket",
    "Uses a fork"
   ]
  }
 },
 {
  "months": 48,
  "label": "4 years",
  "items": {
   "s": [
    "Pretends to be someone or something else",
    "Asks to play with other children when none are near",
    "Comforts others who are hurt or sad",
    "Avoids danger, such as high places on playground equipment",
    "Likes to help",
    "Behaves to fit the place, such as a library or playground"
   ],
   "l": [
    "Speaks in sentences of four or more words",
    "Says some words from a song, story or rhyme",
    "Describes something that happened in the day",
    "Answers simple \"what is it for\" questions"
   ],
   "c": [
    "Names a few colours",
    "Predicts what comes next in a familiar story",
    "Draws a person with three or more body parts"
   ],
   "m": [
    "Catches a large ball most of the time",
    "Serves food or pours water with an adult watching",
    "Undoes some buttons",
    "Holds a crayon or pencil with fingers and thumb, not a fist"
   ]
  }
 },
 {
  "months": 60,
  "label": "5 years",
  "items": {
   "s": [
    "Follows rules or takes turns in games with other children",
    "Sings, dances or acts for you",
    "Does simple chores, like matching socks or clearing the table"
   ],
   "l": [
    "Tells a story with at least two events",
    "Answers simple questions about a book or story",
    "Keeps a conversation going for more than three turns",
    "Uses or recognises simple rhymes"
   ],
   "c": [
    "Counts to 10",
    "Names some numbers from 1 to 5 when pointed to",
    "Uses time words such as yesterday, tomorrow, morning, night",
    "Pays attention for 5 to 10 minutes (screen time does not count)",
    "Writes some letters of their name",
    "Names some letters when pointed to"
   ],
   "m": [
    "Does up some buttons",
    "Hops on one foot"
   ]
  }
 }
];
export const total = (s: Stage) => (Object.values(s.items) as string[][]).reduce((n, a) => n + a.length, 0);
export const itemId = (months: number, cat: string, i: number) => `${months}-${cat}-${i}`;
/** The stage whose age is the largest one that is not above the child's age in months; null under 2 months. */
export function stageFor(ageMonths: number): Stage | null {
  if (!Number.isFinite(ageMonths) || ageMonths < 0) return null;
  let best: Stage | null = null;
  for (const s of STAGES) if (s.months <= ageMonths) best = s;
  return best;
}
/** The stage a check-up at this age should use: the next stage at or after the age (children are checked at the age, not before). */
export const nextStage = (ageMonths: number): Stage | null => (Number.isFinite(ageMonths) && ageMonths >= 0 ? STAGES.find((s) => s.months >= ageMonths) ?? null : null);
export const monthsFrom = (years: number, months: number) => (Number.isFinite(years) && Number.isFinite(months) && years >= 0 && months >= 0 ? years * 12 + months : NaN);
export function progress(s: Stage, done: Set<string>) { let n = 0; for (const c of Object.keys(s.items) as Cat[]) s.items[c].forEach((_, i) => { if (done.has(itemId(s.months, c, i))) n++; }); return { done: n, of: total(s), left: total(s) - n }; }
