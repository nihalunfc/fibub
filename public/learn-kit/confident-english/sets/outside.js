// Lesson 6.3: shop, bus, hospital.
import { maker } from '../../english/make.js';
const { pick, best, order, type } = maker('out');
export default { title: "Out and about", accent: 'en-IN', items: [
  pick("In a shop you want to know the price. Say:", "How much is this?", ["How many is this?", "What rate it is?"], "Price: <b>how much</b>."),
  pick("The shirt is small. Say:", "Do you have this in a bigger size?", ["Give big.", "Is there bigness?"], "Do you have this in + size or colour."),
  pick("You are only looking. Say:", "I'm just looking, thanks.", ["I'm simply seeing.", "Nothing."], "A ready chunk for shops."),
  pick("You bought a broken lamp. Say:", "This lamp doesn't work. Could I change it?", ["You cheated me!", "This lamp is not working since I bought, no?"], "Say the fact, then ask politely."),
  pick("You want to know if the bus goes to Alappuzha:", "Does this bus go to Alappuzha?", ["Is this bus go to Alappuzha?", "This bus Alappuzha?"], "<b>Does</b> this bus <b>go</b> ...?"),
  pick("You don't know where to get off. Say:", "Could you tell me when we get there?", ["Inform the stop.", "Tell me when will we get there the place."], "The driver or conductor will understand at once."),
  pick("The seat next to someone is empty. Say:", "Is anyone sitting here?", ["Move, please.", "Is this chair is free?"], "Or: Is this seat free?"),
  pick("The doctor asks: \"What's the problem?\" Say:", "I've had a cough for three days.", ["I am having cough from three days.", "Cough came three days."], "I've had + problem + <b>for</b> how long."),
  pick("The doctor asks: \"Where does it hurt?\" Say:", "It hurts here, on the left side.", ["It is paining in left.", "Hurt is here itself."], "<b>It hurts here</b>, and point."),
  pick("You want to know how to use the tablets. Say:", "How often should I take these?", ["How much times to eat these?", "When I will eat these?"], "<b>How often</b> = how many times a day."),
  pick("After the talk with a shopkeeper you decide to buy. Say:", "I'll take it.", ["I'm taking away.", "I buy it now only."], "Decided now: <b>I'll take it</b>."),
  best("Two tickets to Kozhikode, please.", ["Two ticket to Kozhikode, please.", "Give two Kozhikode."], "ticket<b>s</b>, and please."),
  best("What time does the next bus leave?", ["What time the next bus leaves?", "What time does the next bus leaves?"], "does + plain verb."),
  best("I'm allergic to peanuts.", ["I'm allergy to peanuts.", "I have allergic for peanuts."], "Or: I have an <b>allergy</b> to peanuts."),
  best("I feel dizzy.", ["I am feeling head round.", "My head is going round me."], "<b>dizzy</b> = everything seems to turn."),
  best("Can I pay by card?", ["Can I pay with the card swipe it?", "Can I give by card pay?"], "pay <b>by</b> card, <b>in</b> cash."),
  type("How ______ is this bag? (price)", ["much"], "how <b>much</b>."),
  type("I've had a fever ______ Monday.", ["since"], "Starting point: <b>since</b>."),
  order("Where can I find the medicine counter?", "Where + can I + find + thing."),
  order("Can you give me a smaller one?", "Can you + give me + one."),
] };
