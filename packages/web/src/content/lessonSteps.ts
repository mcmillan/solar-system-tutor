import type { TopicId, ViewCommand } from "@solar-system-tutor/shared";

/**
 * The scripted lesson. Each step is a short tutor message that also sets up
 * the visualization and offers questions the learner might ask next.
 *
 * `text` may mark key terms with **double asterisks**; blank lines separate
 * paragraphs. Keep each step to two to four sentences.
 */
export type LessonStep = {
	id: string;
	title: string;
	text: string;
	/** Run in order when the step is shown, and again if it is replayed. */
	commands: ViewCommand[];
	/** Quiz topics this step teaches, used to point the learner back here. */
	topics: TopicId[];
	suggestions: string[];
};

export const LESSON_STEPS: LessonStep[] = [
	{
		id: "welcome",
		title: "Welcome, and meet the Sun",
		text: "Our solar system is one star, the **Sun**, and everything its gravity holds in orbit, including **eight planets**. The Sun is enormous: it holds **99.8% of the solar system's mass**, and about 109 Earths would fit across it.\n\nThe planets are circling it on the left. Drag to pan, scroll to zoom, or select a planet to take a closer look.",
		commands: [{ type: "reset_view" }],
		topics: ["size"],
		suggestions: [
			"What is the Sun made of?",
			"Why do the planets orbit the Sun?",
		],
	},
	{
		id: "order",
		title: "The order of the planets",
		text: 'Outwards from the Sun: **Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune**. One way to remember it: "My Very Educated Mother Just Served Us Noodles".\n\nThe first four are small and rocky, and the last four are giants. Between Mars and Jupiter lies the asteroid belt.',
		commands: [
			{ type: "reset_view" },
			{
				type: "show_tooltip",
				body: "earth",
				text: "Earth is the third planet from the Sun.",
			},
		],
		topics: ["order"],
		suggestions: ["Why isn't Pluto a planet?", "What is the asteroid belt?"],
	},
	{
		id: "rocky",
		title: "The rocky planets",
		text: "The four inner planets are **rocky**: solid ground over an iron core. **Mercury** is the smallest planet and has almost no atmosphere. **Venus** is the hottest, at about 464 °C, because its thick carbon dioxide atmosphere traps heat.\n\n**Earth** has liquid water and life, and **Mars** is a cold desert coloured red by rusty dust.",
		commands: [
			{ type: "reset_view" },
			{
				type: "highlight_bodies",
				bodies: ["mercury", "venus", "earth", "mars"],
			},
			{
				type: "show_tooltip",
				body: "venus",
				text: "The hottest planet, even though Mercury is closer to the Sun.",
			},
		],
		topics: ["composition", "atmosphere"],
		suggestions: [
			"Why is Venus hotter than Mercury?",
			"Could people live on Mars?",
		],
	},
	{
		id: "giants",
		title: "The giant planets",
		text: "The four outer planets have **no solid surface**. **Jupiter** and **Saturn** are **gas giants**, made mostly of hydrogen and helium.\n\n**Uranus** and **Neptune** are **ice giants**: smaller, colder, and richer in water, ammonia and methane. The methane is what makes them blue.",
		commands: [
			{ type: "reset_view" },
			{
				type: "highlight_bodies",
				bodies: ["jupiter", "saturn", "uranus", "neptune"],
			},
			{
				type: "show_tooltip",
				body: "jupiter",
				text: "More than twice the mass of all the other planets combined.",
			},
		],
		topics: ["composition", "atmosphere"],
		suggestions: [
			"What is Jupiter's Great Red Spot?",
			"Why are Uranus and Neptune called ice giants?",
		],
	},
	{
		id: "sizes",
		title: "Sizes compared",
		text: "Here the planets are drawn **to scale**, largest first. **Jupiter** is about 11 times as wide as Earth, while **Mercury** is barely bigger than our Moon. The Sun dwarfs them all: only its edge fits on the left.\n\nUse the Order by menu to rank the planets by mass, moons or temperature instead.",
		commands: [
			{ type: "set_view", mode: "sizes", sortBy: "size" },
			{
				type: "show_tooltip",
				body: "jupiter",
				text: "About 11 Earths would fit across Jupiter.",
			},
		],
		topics: ["size"],
		suggestions: [
			"How many Earths would fit inside Jupiter?",
			"Show me the planets from hottest to coldest",
		],
	},
	{
		id: "distances",
		title: "How far apart they really are",
		text: "Now the distances are to scale instead. The four rocky planets huddle within **230 million km** of the Sun, while **Neptune** is **4.5 billion km** away: 30 times as far as Earth.\n\nSunlight reaches Earth in about 8 minutes, but takes over 4 hours to reach Neptune. The solar system is mostly empty space.",
		commands: [
			{ type: "set_view", mode: "distance" },
			{
				type: "show_tooltip",
				body: "neptune",
				text: "4.5 billion km from the Sun: 30 times as far as Earth.",
			},
		],
		topics: ["order"],
		suggestions: [
			"How long would it take to fly to Mars?",
			"How far is Jupiter from the Sun?",
		],
	},
	{
		id: "motion-and-moons",
		title: "Days, years, moons and rings",
		text: "The farther a planet is from the Sun, the longer its **year**: Mercury takes 88 days, Neptune 165 years. **Days** vary too. Jupiter spins in under 10 hours, while Venus turns so slowly, and backwards, that its day outlasts its year.\n\nMercury and Venus have **no moons**. **Saturn** has the most, and the brightest **rings**, though all four giants have rings.",
		commands: [
			{ type: "set_view", mode: "sizes", sortBy: "moons" },
			{
				type: "show_tooltip",
				body: "saturn",
				text: "The most known moons, and the brightest rings.",
			},
		],
		topics: ["motion", "moons"],
		suggestions: [
			"Why is Uranus tipped on its side?",
			"Which moons might have oceans?",
		],
	},
	{
		id: "recap",
		title: "Recap",
		text: "That is the tour: **four rocky planets, two gas giants and two ice giants**, all orbiting one star that outweighs them, combined, about 750 times over.\n\nAsk me about anything you would like to go over, or take the quiz to see what has stuck.",
		commands: [{ type: "reset_view" }],
		topics: [],
		suggestions: [
			"Which planet has the longest day?",
			"Summarise the rocky planets for me",
		],
	},
];
