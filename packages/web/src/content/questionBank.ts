import type { Question } from "../utils/quiz/types.ts";

/**
 * The quiz question bank: six questions for each of the six topics.
 *
 * Every question can be answered from the lesson text alone (see
 * lessonSteps.ts), so nothing in the quiz comes as a surprise. If you change
 * a fact in the lesson, check the questions that depend on it.
 */
export const QUESTION_BANK: Question[] = [
	// --- Order and distance ---
	{
		id: "order-closest",
		topic: "order",
		prompt: "Which planet is closest to the Sun?",
		correct: "Mercury",
		distractors: ["Venus", "Earth", "Mars"],
		explanation:
			"Mercury is the first planet out from the Sun, followed by Venus, Earth and Mars.",
		bodies: ["sun", "mercury"],
	},
	{
		id: "order-third",
		topic: "order",
		prompt: "Which planet is third from the Sun?",
		correct: "Earth",
		distractors: ["Venus", "Mars", "Mercury"],
		explanation:
			"The order begins Mercury, Venus, Earth: we live on the third planet.",
		bodies: ["sun", "earth"],
	},
	{
		id: "order-farthest",
		topic: "order",
		prompt: "Which planet is farthest from the Sun?",
		correct: "Neptune",
		distractors: ["Uranus", "Saturn", "Jupiter"],
		explanation: "Neptune is the eighth and outermost planet, beyond Uranus.",
		bodies: ["sun", "neptune"],
	},
	{
		id: "order-asteroid-belt",
		topic: "order",
		prompt: "The asteroid belt lies between which two planets?",
		correct: "Mars and Jupiter",
		distractors: ["Earth and Mars", "Jupiter and Saturn", "Venus and Earth"],
		explanation:
			"The belt sits between Mars, the last rocky planet, and Jupiter, the first giant.",
		bodies: ["mars", "jupiter"],
	},
	{
		id: "order-neptune-distance",
		topic: "order",
		prompt: "Roughly how far is Neptune from the Sun?",
		correct: "4.5 billion km",
		distractors: ["230 million km", "450 million km", "45 billion km"],
		explanation:
			"Neptune is about 4.5 billion km from the Sun, 30 times as far as Earth.",
		bodies: ["sun", "neptune"],
	},
	{
		id: "order-sunlight-earth",
		topic: "order",
		prompt: "About how long does sunlight take to reach Earth?",
		correct: "8 minutes",
		distractors: ["8 seconds", "4 hours", "A full day"],
		explanation:
			"Sunlight reaches Earth in about 8 minutes. It needs over 4 hours to reach Neptune.",
		bodies: ["sun", "earth"],
	},

	// --- Size and scale ---
	{
		id: "size-largest",
		topic: "size",
		prompt: "Which is the largest planet?",
		correct: "Jupiter",
		distractors: ["Saturn", "Neptune", "Earth"],
		explanation:
			"Jupiter is the largest planet, with more than twice the mass of all the others combined.",
		bodies: ["jupiter"],
	},
	{
		id: "size-smallest",
		topic: "size",
		prompt: "Which is the smallest planet?",
		correct: "Mercury",
		distractors: ["Mars", "Venus", "Earth"],
		explanation: "Mercury is the smallest planet, barely bigger than our Moon.",
		bodies: ["mercury"],
	},
	{
		id: "size-jupiter-earths",
		topic: "size",
		prompt: "About how many Earths would fit across Jupiter?",
		correct: "11",
		distractors: ["2", "50", "300"],
		explanation: "Jupiter is about 11 times as wide as Earth.",
		bodies: ["jupiter", "earth"],
	},
	{
		id: "size-sun-earths",
		topic: "size",
		prompt: "About how many Earths would fit across the Sun?",
		correct: "109",
		distractors: ["11", "30", "1,000"],
		explanation:
			"About 109 Earths would fit across the Sun. Jupiter manages only 11.",
		bodies: ["sun", "earth"],
	},
	{
		id: "size-sun-mass",
		topic: "size",
		prompt: "How much of the solar system's mass is in the Sun?",
		correct: "99.8%",
		distractors: ["About 50%", "About 75%", "About 90%"],
		explanation:
			"The Sun holds 99.8% of the mass. Everything else shares the remaining 0.2%.",
		bodies: ["sun"],
	},
	{
		id: "size-mercury-moon",
		topic: "size",
		prompt: "Mercury is barely bigger than which of these?",
		correct: "Earth's Moon",
		distractors: ["Mars", "Venus", "Earth"],
		explanation:
			"Mercury is only a little larger than our Moon, and smaller than every other planet.",
		bodies: ["mercury", "earth"],
	},

	// --- Composition ---
	{
		id: "composition-gas-giants",
		topic: "composition",
		prompt: "What are Jupiter and Saturn mostly made of?",
		correct: "Hydrogen and helium",
		distractors: ["Rock and iron", "Water and ammonia ice", "Carbon dioxide"],
		explanation:
			"Jupiter and Saturn are gas giants, made mostly of hydrogen and helium.",
		bodies: ["jupiter", "saturn"],
	},
	{
		id: "composition-ice-giants",
		topic: "composition",
		prompt: "Which two planets are ice giants?",
		correct: "Uranus and Neptune",
		distractors: [
			"Jupiter and Saturn",
			"Saturn and Uranus",
			"Mars and Neptune",
		],
		explanation:
			"Uranus and Neptune are ice giants: smaller and colder than the gas giants, and richer in water, ammonia and methane.",
		bodies: ["uranus", "neptune"],
	},
	{
		id: "composition-mars-red",
		topic: "composition",
		prompt: "What makes Mars red?",
		correct: "Rusty dust",
		distractors: [
			"Molten lava",
			"A thick red atmosphere",
			"Red clouds of methane",
		],
		explanation: "Mars is a cold desert coloured red by rusty, iron-rich dust.",
		bodies: ["mars"],
	},
	{
		id: "composition-no-surface",
		topic: "composition",
		prompt: "What do the four outer planets have in common?",
		correct: "They have no solid surface",
		distractors: [
			"They are made of rock",
			"They have no moons",
			"They are smaller than Earth",
		],
		explanation:
			"The four giants have no solid surface to stand on, unlike the rocky inner planets.",
		bodies: ["jupiter", "saturn", "uranus", "neptune"],
	},
	{
		id: "composition-iron-core",
		topic: "composition",
		prompt: "What lies at the centre of each rocky planet?",
		correct: "An iron core",
		distractors: ["A core of ice", "A ball of hydrogen gas", "Liquid methane"],
		explanation: "Each rocky planet is solid ground over an iron core.",
		bodies: ["mercury", "venus", "earth", "mars"],
	},
	{
		id: "composition-families",
		topic: "composition",
		prompt: "How are the eight planets grouped?",
		correct: "Four rocky, two gas giants, two ice giants",
		distractors: [
			"Four rocky and four gas giants",
			"Two rocky, four gas giants, two ice giants",
			"Six rocky and two gas giants",
		],
		explanation:
			"Four rocky planets, then two gas giants (Jupiter and Saturn) and two ice giants (Uranus and Neptune).",
		bodies: [],
	},

	// --- Atmosphere and temperature ---
	{
		id: "atmosphere-hottest",
		topic: "atmosphere",
		prompt: "Which is the hottest planet?",
		correct: "Venus",
		distractors: ["Mercury", "Mars", "Jupiter"],
		explanation:
			"Venus is the hottest planet, even though Mercury is closer to the Sun.",
		bodies: ["venus", "mercury"],
	},
	{
		id: "atmosphere-venus-why",
		topic: "atmosphere",
		prompt: "Why is Venus so hot?",
		correct: "Its thick carbon dioxide atmosphere traps heat",
		distractors: [
			"It is the closest planet to the Sun",
			"It is covered in active volcanoes",
			"It spins faster than any other planet",
		],
		explanation:
			"Venus has a thick carbon dioxide atmosphere that traps heat, which makes it hotter than Mercury.",
		bodies: ["venus"],
	},
	{
		id: "atmosphere-none",
		topic: "atmosphere",
		prompt: "Which planet has almost no atmosphere?",
		correct: "Mercury",
		distractors: ["Venus", "Earth", "Neptune"],
		explanation: "Mercury, the smallest planet, has almost no atmosphere.",
		bodies: ["mercury"],
	},
	{
		id: "atmosphere-blue",
		topic: "atmosphere",
		prompt: "What makes Uranus and Neptune blue?",
		correct: "Methane",
		distractors: ["Oceans of liquid water", "Oxygen", "Carbon dioxide"],
		explanation: "Methane gives the two ice giants their blue colour.",
		bodies: ["uranus", "neptune"],
	},
	{
		id: "atmosphere-venus-temperature",
		topic: "atmosphere",
		prompt: "About how hot is Venus?",
		correct: "464 °C",
		distractors: ["15 °C", "100 °C", "5,500 °C"],
		explanation: "Venus is about 464 °C, hot enough to melt lead.",
		bodies: ["venus"],
	},
	{
		id: "atmosphere-cold-desert",
		topic: "atmosphere",
		prompt: "Which planet is a cold desert?",
		correct: "Mars",
		distractors: ["Mercury", "Venus", "Neptune"],
		explanation:
			"Mars is a cold desert. Earth is the planet with liquid water and life.",
		bodies: ["mars"],
	},

	// --- Days, years and orbits ---
	{
		id: "motion-mercury-year",
		topic: "motion",
		prompt: "How long is a year on Mercury?",
		correct: "88 days",
		distractors: ["24 hours", "365 days", "12 years"],
		explanation:
			"Mercury, the closest planet to the Sun, goes round it in just 88 days.",
		bodies: ["sun", "mercury"],
	},
	{
		id: "motion-year-rule",
		topic: "motion",
		prompt: "How does a planet's distance from the Sun affect its year?",
		correct: "The farther away, the longer the year",
		distractors: [
			"The farther away, the shorter the year",
			"Every planet's year is the same length",
			"Only the planet's size matters",
		],
		explanation:
			"The farther a planet is from the Sun, the longer its year: 88 days for Mercury, 165 years for Neptune.",
		bodies: [],
	},
	{
		id: "motion-day-longer-than-year",
		topic: "motion",
		prompt: "On which planet does a day last longer than a year?",
		correct: "Venus",
		distractors: ["Mercury", "Jupiter", "Neptune"],
		explanation:
			"Venus turns so slowly that one spin takes longer than one trip round the Sun.",
		bodies: ["venus"],
	},
	{
		id: "motion-jupiter-day",
		topic: "motion",
		prompt: "How long does Jupiter take to spin once?",
		correct: "Under 10 hours",
		distractors: ["About 24 hours", "About a week", "88 days"],
		explanation:
			"Jupiter spins in under 10 hours, despite being the largest planet.",
		bodies: ["jupiter"],
	},
	{
		id: "motion-neptune-year",
		topic: "motion",
		prompt: "How long is a year on Neptune?",
		correct: "165 years",
		distractors: ["12 years", "30 years", "84 years"],
		explanation:
			"Neptune, the farthest planet, takes 165 Earth years to go round the Sun once.",
		bodies: ["sun", "neptune"],
	},
	{
		id: "motion-venus-spin",
		topic: "motion",
		prompt: "What is unusual about the way Venus spins?",
		correct: "It spins backwards, and very slowly",
		distractors: [
			"It spins faster than any other planet",
			"It does not spin at all",
			"It spins in under 10 hours",
		],
		explanation: "Venus turns slowly and backwards compared with most planets.",
		bodies: ["venus"],
	},

	// --- Moons and rings ---
	{
		id: "moons-most",
		topic: "moons",
		prompt: "Which planet has the most known moons?",
		correct: "Saturn",
		distractors: ["Jupiter", "Earth", "Neptune"],
		explanation: "Saturn has more known moons than any other planet.",
		bodies: ["saturn"],
	},
	{
		id: "moons-none-pair",
		topic: "moons",
		prompt: "Which two planets have no moons?",
		correct: "Mercury and Venus",
		distractors: ["Venus and Mars", "Mercury and Mars", "Earth and Mars"],
		explanation:
			"Mercury and Venus, the two planets closest to the Sun, have no moons.",
		bodies: ["mercury", "venus"],
	},
	{
		id: "moons-brightest-rings",
		topic: "moons",
		prompt: "Which planet has the brightest rings?",
		correct: "Saturn",
		distractors: ["Jupiter", "Uranus", "Neptune"],
		explanation:
			"Saturn's rings are by far the brightest, though the other giants have rings too.",
		bodies: ["saturn"],
	},
	{
		id: "moons-ring-count",
		topic: "moons",
		prompt: "How many of the eight planets have rings?",
		correct: "Four",
		distractors: ["One", "Two", "All eight"],
		explanation:
			"All four giant planets have rings. Saturn's are simply the easiest to see.",
		bodies: ["jupiter", "saturn", "uranus", "neptune"],
	},
	{
		id: "moons-ring-group",
		topic: "moons",
		prompt: "Which planets have rings?",
		correct: "All four giant planets",
		distractors: [
			"Only Saturn",
			"The four rocky planets",
			"Only the two ice giants",
		],
		explanation: "Jupiter, Saturn, Uranus and Neptune all have rings.",
		bodies: ["jupiter", "saturn", "uranus", "neptune"],
	},
	{
		id: "moons-none-single",
		topic: "moons",
		prompt: "Which of these planets has no moon?",
		correct: "Venus",
		distractors: ["Mars", "Jupiter", "Neptune"],
		explanation: "Venus has no moon, and neither does Mercury.",
		bodies: ["venus"],
	},
];

export const QUESTIONS_BY_ID: ReadonlyMap<string, Question> = new Map(
	QUESTION_BANK.map((question) => [question.id, question]),
);
