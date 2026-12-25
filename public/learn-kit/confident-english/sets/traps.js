// Lesson 5.1: word-for-word traps.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('tra');
export default { title: "Say it the English way", accent: 'en-IN', items: [
  pick("It is very dark in the room. You ask:", "Can you turn on the light?", ["Can you open the light?", "Can you put the light?"], "Lights, fans and TVs: <b>turn on, turn off</b> (or switch on)."),
  pick("The doctor gives you tablets. You ______ them.", "take", ["eat", "drink"], "We <b>take</b> medicine."),
  pick("Your birthday is over. You say: I ______ a party.", "had", ["put", "kept"], "<b>have</b> a party."),
  pick("You have a cold. You say:", "I have a cold.", ["Cold is there for me.", "I am having cold."], "<b>I have</b> a cold."),
  pick("You want to know the reason for the shouting. You ask:", "What's the matter?", ["What is the matter there for you?", "What matter?"], "<b>What's the matter?</b> or What's wrong?"),
  pick("You ______ a photo with your phone.", "take", ["pull", "catch"], "<b>take</b> a photo."),
  pick("I ______ a dream last night.", "had", ["saw", "watched"], "<b>have</b> a dream."),
  pick("She ______ a mistake.", "made", ["did", "put"], "<b>make</b> a mistake, a noise, a plan. <b>Do</b> homework, work."),
  pick("The test was ______ easy.", "very", ["so much", "too much"], "<b>very</b> + describing word."),
  best("I'm very thirsty.", ["Water thirst is there for me.", "I'm water thirsty."], "I am + thirsty."),
  best("My head hurts.", ["My head is paining.", "Head pain is coming."], "My head <b>hurts</b>, or I have a headache."),
  best("How old are you?", ["How much age do you have?", "What is your age, how much?"], "<b>How old</b> are you?"),
  best("It's raining.", ["Rain is coming.", "The rain is raining."], "The weather takes <b>it</b>."),
  best("There are thirty students in my class.", ["In my class thirty students are there.", "In my class have thirty students."], "Start with <b>There are</b>."),
  best("I'm in Class 9.", ["I'm studying in 9th.", "I'm reading 9th standard."], "I'm <b>in Class 9</b> is clear everywhere."),
  best("Please turn off the fan.", ["Please close the fan.", "Please stop off the fan."], "<b>turn off</b> the fan."),
  best("I got wet in the rain.", ["I wetted in the rain.", "I became rain."], "<b>get</b> wet."),
  best("I like it very much.", ["I very like it.", "I like very much it."], "Verb + thing + <b>very much</b>."),
  best("What is this called in English?", ["How is this called in English?", "What this is telling in English?"], "<b>What</b> is it called?"),
  type("Don't ______ a noise. The baby is sleeping. (make / do)", ["make"], "<b>make</b> a noise."),
  type("I ______ my homework in the evening. (make / do)", ["do"], "<b>do</b> homework."),
  order("There is a temple near my house.", "There is + thing + place.", ["near my house there is a temple"]),
] };
