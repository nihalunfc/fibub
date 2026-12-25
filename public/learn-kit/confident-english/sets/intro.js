// Lesson 1.3: introducing yourself.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('intro');
export default { title: 'Introducing yourself', accent: 'en-IN', items: [
  best('I am in Class 9.', ['I am studying in Class 9th standard.', 'I am in 9th class standard.'], 'Say <b>I am in Class 9</b> or <b>I am in the ninth standard</b>. Not both together.'),
  best('I am from Kozhikode.', ['I am coming from Kozhikode.', 'My native is Kozhikode.'], 'For your home place: <b>I am from</b>...', '"I am coming from Kozhikode" means you are on the way from there right now.'),
  best('There are four people in my family.', ['We are four members in my family.', 'My family is having four members.'], 'Use <b>There are</b> + number + <b>in my family</b>. "We are a family of four" is also right.'),
  best('I have one brother and one sister.', ['I am having one brother and one sister.', 'I have one brother and one sister are there.'], 'Use <b>I have</b>, not "I am having", for family.'),
  best('My father is a driver.', ['My father is driver.', 'My father is doing driver.'], 'Jobs need <b>a</b> or <b>an</b>: a driver, a nurse, an engineer.'),
  best('My mother works in a bank.', ['My mother is work in a bank.', 'My mother working in a bank.'], 'Usual facts: she <b>works</b>.'),
  best('I like drawing.', ['I am liking drawing.', 'I like to drawing.'], '<b>I like</b> + -ing. "I am liking" is not used here.'),
  best('I am fifteen years old.', ['I have fifteen years.', 'My age is fifteen years old.'], '<b>I am</b> fifteen, or <b>I am fifteen years old</b>.'),
  best('Nice to meet you.', ['Nice to meeting you.', 'Happy to meet with you nice.'], '<b>Nice to meet you</b> is what we say the first time.'),
  pick('Someone says "How are you?" What is a natural answer?', 'I\'m fine, thanks. How are you?', ['I am a student.', 'Yes, I am.'], 'Answer, say thanks, and ask back.'),
  pick('Someone says "What do you do?" to a college student. They are asking about...', 'work or study', ['what the student is doing this minute', 'the student\'s hobbies'], '<b>What do you do?</b> asks about your job or studies. "What are you doing?" asks about now.'),
  pick('Which is best to say to a new classmate?', 'Hi, I\'m Anu. What\'s your name?', ['Myself Anu. Your good name please?', 'I am called by the name of Anu. Tell your name.'], '<b>I\'m Anu</b> is short, natural and always right.', '"Myself Anu" is very common in India, but "myself" cannot start a sentence like this.'),
  pick('Which question keeps the talk going?', 'What do you like doing after school?', ['OK.', 'You are fine?'], 'A question that starts with <b>what</b>, <b>where</b> or <b>why</b> needs more than yes or no.'),
  order('I live near the railway station.', 'I + live + where.'),
  order('What do you do in your free time?', 'What + do you + do.'),
  order('My sister is a nurse.', 'Who + is + a + job.'),
  order('I want to become a pilot.', 'want <b>to</b> + verb.'),
  order('We have a small dog at home.', 'We have + what + where.', ['at home we have a small dog']),
  type('My name is Fathima, ______ my friends call me Fathi.', ['but'], '<b>but</b> joins two different things.'),
  type('I am good ______ maths.', ['at'], 'good <b>at</b> a subject or skill.', 'Many people say "good in maths". The usual word is <b>at</b>.'),
  type('I have been learning music ______ three years.', ['for'], '<b>for</b> + how long. (You will meet this again in Module 3.)'),
  type('I want to be ______ engineer.', ['an'], '<b>an</b> before a vowel sound: an engineer.'),
] };
