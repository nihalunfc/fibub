// Lesson 2.7: strong and weak words, linking.
import { maker } from '../../english/make.js';
const { pick, best } = maker('rhy');
export default { title: 'Strong words, small words', accent: 'en-IN', items: [
  pick('Which words are strong in "I want to go to the beach"?', 'want, go, beach', ['I, to, the', 'every word'], 'Strong words carry the message. If you send only <b>want go beach</b>, people still understand.'),
  pick('Which words are strong in "My mother is a nurse"?', 'mother, nurse', ['is, a', 'my, is'], 'The people and things are strong; <b>my, is, a</b> are small.'),
  pick('Which words are strong in "Can you help me with my homework"?', 'help, homework', ['can, with', 'you, my'], 'help and homework carry the message.'),
  pick('Which words are usually <b>small</b> (weak)?', 'to, of, and, can, a, the', ['run, eat, laugh', 'school, rain, happy'], 'Little grammar words are said quickly.'),
  pick('Which words are usually <b>strong</b>?', 'names, actions, describing words and "not" words', ['a, an, the', 'at, of, to'], 'Things, actions, describing words, question words, and words like not, never, can\'t.'),
  pick('How is <b>can</b> usually said in "I can swim"?', 'Short and quick: I c\'n SWIM', ['Long and loud: I CAN swim', 'It is silent'], 'A loud <b>can</b> sounds as if you are arguing: "I CAN swim, you know!"'),
  pick('How do you make "I can\'t swim" clear?', 'Make can\'t strong and long', ['Say can\'t quickly', 'Say swim quietly'], '<b>can</b> is weak and <b>can\'t</b> is strong. That difference helps the listener more than the t.'),
  pick('How does <b>and</b> sound in "tea and biscuits"?', 'Like n: tea \'n biscuits', ['A strong AND', 'It is left out'], 'Fish \'n chips, black \'n white.'),
  pick('What does "an apple" sound like in natural speech?', 'a-napple', ['an, stop, apple', 'a apple'], 'The n joins the next vowel. This is called <b>linking</b>.'),
  pick('What does "pick it up" sound like?', 'pi-ki-tup', ['pick, it, up with stops', 'pick-ed up'], 'The last sound of each word jumps to the next vowel.'),
  pick('In "I didn\'t say he stole it", you want to mean "somebody else said it". Which word is strongest?', 'I', ['stole', 'it'], 'The strongest word changes the meaning: <b>I</b> didn\'t say it, someone else did.'),
  pick('"Is this your RED bag?" With red strongest, what is the question really about?', 'the colour', ['the owner', 'the bag'], 'Make strong the word you are really asking about.'),
  pick('Your voice goes <b>down</b> at the end of...', 'a finished statement: I live in Palakkad.', ['a yes or no question: Are you ready?', 'the middle of a list: apples, ...'], 'Down means "I have finished".'),
  pick('Your voice usually goes <b>up</b> at the end of...', 'a yes or no question: Are you ready?', ['a finished statement', 'the last thing in a list'], 'Up means "your turn".'),
  pick('People say "Slow down, I can\'t follow you." What will help most?', 'Pause between groups of words', ['Stop after every word', 'Speak louder'], 'Speak in groups: On Sunday / we went to the beach / with my cousins.'),
  pick('Where is the best place to pause? "When I got home I had a bath."', 'after home', ['after when', 'after had'], 'Pause between ideas, not inside them.'),
  best('I\'m going to school.', ['I am going school.', 'I going to school.'], 'Small words are quiet, but they are still there. Do not drop <b>to</b>.'),
  best('She\'s from Wayanad.', ['She from Wayanad.', 'She is being from Wayanad.'], 'Short forms like <b>she\'s</b> are not lazy. They are normal spoken English.'),
  pick('What is the short spoken form of "I would like"?', 'I\'d like', ['I\'ll like', 'I\'ve like'], '<b>\'d</b> = would. Listen for it: I\'d like a tea.'),
  pick('What is the short spoken form of "they are"?', 'they\'re', ['their', 'there'], 'All three sound the same. In writing they are different words.'),
] };
