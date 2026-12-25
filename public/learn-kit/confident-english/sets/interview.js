// Lesson 7.4: interviews.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('itv');
export default { title: "College and job interviews", accent: 'en-IN', items: [
  pick("\"Tell me about yourself.\" The best answer is:", "one minute: who you are, one thing you did, why you are here", ["your whole life from birth", "your full address and marks"], "Present, past, future in one minute."),
  pick("You enter the room. Say:", "Good morning. May I come in?", ["Hi.", "I am here for interview."], "Greet and ask."),
  pick("\"What is your weakness?\" A good answer:", "I used to be shy, so I joined the debate club.", ["I have no weakness.", "I am lazy."], "A real one, and <b>what you do about it</b>."),
  pick("\"Why do you want this job?\" A good answer:", "I like helping people, and your team works with patients every day.", ["I need money.", "My uncle told me to come."], "Join <b>you</b> and <b>them</b>."),
  pick("You don't know the answer. Say:", "I'm afraid I don't know, but I'd like to learn.", ["(silence)", "That is out of syllabus."], "Honest and willing."),
  pick("You need a few seconds. Say:", "That's a good question. Let me think.", ["Wait.", "Ask another."], "Ready chunks buy time."),
  pick("\"Do you have any questions for us?\" Say:", "Yes. What would my first month look like?", ["No, nothing.", "How many holidays only?"], "Ask one question about the work."),
  pick("A story answer has four steps. After the situation and the task comes:", "what YOU did", ["what your friend did", "your marks"], "Situation, task, <b>action</b>, result."),
  pick("\"I am a hard worker.\" How do you make it strong?", "Give a short true example", ["Say it three times", "Say very, very hard"], "Proof beats describing words."),
  pick("On a video call the sound stops. Say:", "Sorry, I lost you for a moment. Could you repeat that?", ["Your net is bad.", "Hello hello hello."], "Calm, and nobody is blamed."),
  best("I completed my degree in 2025.", ["I have completed my degree in 2025.", "I am completed my degree in 2025."], "A finished year: simple past."),
  best("I'm good at working in a team.", ["I'm good in work in a team.", "I'm good at work in team."], "good at + -ing."),
  best("I have been learning Python for a year.", ["I am learning Python since one year.", "I learn Python for one year."], "have been + -ing + <b>for</b>."),
  best("I'm interested in design.", ["I'm interesting in design.", "I'm interest for design."], "interest<b>ed</b> in."),
  best("My strength is that I listen well.", ["My strength is I am listen well.", "My strengths is listening good."], "strength is <b>that</b> + sentence."),
  best("Thank you for your time.", ["Thank you for giving your time to me only.", "Thanks to your time."], "The right last line."),
  type("I am ______ in biology. (interest)", ["interested"], "The person is interest<b>ed</b>."),
  type("I worked ______ a volunteer at a camp.", ["as"], "work <b>as</b> a + job."),
  type("I am looking forward to ______ from you. (hear)", ["hearing"], "looking forward to + <b>-ing</b>."),
  order("I would like to work with children.", "I would like to + verb."),
  order("Could you tell me more about the course?", "A polite question to ask a college."),
] };
