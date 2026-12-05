/** Topics that lesson steps teach and quiz questions are tagged with. */
export const TOPIC_IDS = [
	"order",
	"size",
	"composition",
	"atmosphere",
	"motion",
	"moons",
] as const;

export type TopicId = (typeof TOPIC_IDS)[number];

export type Topic = {
	id: TopicId;
	label: string;
	description: string;
};

export const TOPICS: Record<TopicId, Topic> = {
	order: {
		id: "order",
		label: "Order and distance",
		description: "The order of the planets and how far they are from the Sun.",
	},
	size: {
		id: "size",
		label: "Size and scale",
		description:
			"How big the planets and the Sun are compared with each other.",
	},
	composition: {
		id: "composition",
		label: "Composition",
		description: "What the planets are made of: rocky, gas giant or ice giant.",
	},
	atmosphere: {
		id: "atmosphere",
		label: "Atmosphere and temperature",
		description: "What surrounds each planet and how hot or cold it is.",
	},
	motion: {
		id: "motion",
		label: "Days, years and orbits",
		description: "How the planets spin and travel around the Sun.",
	},
	moons: {
		id: "moons",
		label: "Moons and rings",
		description: "Which planets have moons and rings, and the notable ones.",
	},
};
