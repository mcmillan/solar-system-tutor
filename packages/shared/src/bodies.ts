/**
 * Reference data for the Sun and the eight planets.
 *
 * This is the single source of truth for the visualization, the lesson text,
 * the tutor's fact sheet and the quiz explanations. Figures are rounded values
 * from NASA's planetary fact sheets. Moon counts are confirmed moons as of
 * 2025 and rise as new discoveries are confirmed.
 */

export const PLANET_IDS = [
	"mercury",
	"venus",
	"earth",
	"mars",
	"jupiter",
	"saturn",
	"uranus",
	"neptune",
] as const;

export const BODY_IDS = ["sun", ...PLANET_IDS] as const;

export type PlanetId = (typeof PLANET_IDS)[number];
export type BodyId = (typeof BODY_IDS)[number];

export type BodyKind = "star" | "terrestrial" | "gas-giant" | "ice-giant";

export const BODY_KIND_LABELS: Record<BodyKind, string> = {
	star: "Star",
	terrestrial: "Rocky planet",
	"gas-giant": "Gas giant",
	"ice-giant": "Ice giant",
};

export type Body = {
	id: BodyId;
	name: string;
	kind: BodyKind;
	/** Mean radius in kilometres. */
	radiusKm: number;
	/** Mean distance from the Sun in millions of kilometres (0 for the Sun). */
	distanceMillionKm: number;
	/** Mass relative to Earth. */
	massEarths: number;
	/** What the body is mostly made of. */
	composition: string;
	atmosphere: string;
	/** Mean temperature in °C: at the surface, or at the cloud tops for the giants. */
	meanTempC: number;
	/** Time to spin once on its axis, in hours. */
	dayLengthHours: number;
	/** True if it spins in the opposite direction to most planets. */
	retrograde: boolean;
	/** Time to orbit the Sun once, in Earth days (0 for the Sun). */
	yearLengthDays: number;
	/** Tilt of the spin axis in degrees. */
	axialTiltDeg: number;
	moons: number;
	rings: "none" | "faint" | "prominent";
	/** Short, memorable facts used in lesson text and tooltips. */
	facts: string[];
};

export const EARTH_RADIUS_KM = 6371;

export const BODIES: Record<BodyId, Body> = {
	sun: {
		id: "sun",
		name: "Sun",
		kind: "star",
		radiusKm: 695_700,
		distanceMillionKm: 0,
		massEarths: 333_000,
		composition: "Hot plasma: about 73% hydrogen and 25% helium by mass",
		atmosphere:
			"Photosphere, chromosphere and corona, all made of glowing plasma",
		meanTempC: 5500,
		dayLengthHours: 609,
		retrograde: false,
		yearLengthDays: 0,
		axialTiltDeg: 7.25,
		moons: 0,
		rings: "none",
		facts: [
			"Holds 99.8% of all the mass in the solar system.",
			"About 109 Earths would fit across its diameter.",
			"Its light takes about 8 minutes to reach Earth.",
		],
	},
	mercury: {
		id: "mercury",
		name: "Mercury",
		kind: "terrestrial",
		radiusKm: 2439.7,
		distanceMillionKm: 57.9,
		massEarths: 0.055,
		composition: "Rock with a very large iron core",
		atmosphere: "Almost none: a very thin exosphere",
		meanTempC: 167,
		dayLengthHours: 1407.6,
		retrograde: false,
		yearLengthDays: 88,
		axialTiltDeg: 0.03,
		moons: 0,
		rings: "none",
		facts: [
			"The smallest planet, only a little larger than Earth's Moon.",
			"The fastest planet: one orbit takes just 88 days.",
			"With no air to hold heat, it swings from about 430 °C by day to −180 °C at night.",
		],
	},
	venus: {
		id: "venus",
		name: "Venus",
		kind: "terrestrial",
		radiusKm: 6051.8,
		distanceMillionKm: 108.2,
		massEarths: 0.815,
		composition: "Rock with an iron core, very similar to Earth",
		atmosphere: "Very thick carbon dioxide with clouds of sulphuric acid",
		meanTempC: 464,
		dayLengthHours: 5832.5,
		retrograde: true,
		yearLengthDays: 224.7,
		axialTiltDeg: 177.4,
		moons: 0,
		rings: "none",
		facts: [
			"The hottest planet, even though Mercury is closer to the Sun.",
			"Its thick carbon dioxide atmosphere traps heat in a runaway greenhouse effect.",
			"It spins backwards, and so slowly that its day is longer than its year.",
		],
	},
	earth: {
		id: "earth",
		name: "Earth",
		kind: "terrestrial",
		radiusKm: 6371,
		distanceMillionKm: 149.6,
		massEarths: 1,
		composition: "Rock with an iron core; 71% of the surface is liquid water",
		atmosphere: "78% nitrogen and 21% oxygen",
		meanTempC: 15,
		dayLengthHours: 23.9,
		retrograde: false,
		yearLengthDays: 365.25,
		axialTiltDeg: 23.4,
		moons: 1,
		rings: "none",
		facts: [
			"The only world known to have liquid water on its surface and life.",
			"The largest of the four rocky planets.",
			"Its 23.4° tilt is what gives us seasons.",
		],
	},
	mars: {
		id: "mars",
		name: "Mars",
		kind: "terrestrial",
		radiusKm: 3389.5,
		distanceMillionKm: 228,
		massEarths: 0.107,
		composition: "Rock with an iron core; iron oxide dust colours it red",
		atmosphere: "Thin carbon dioxide, about 1% of Earth's surface pressure",
		meanTempC: -65,
		dayLengthHours: 24.6,
		retrograde: false,
		yearLengthDays: 687,
		axialTiltDeg: 25.2,
		moons: 2,
		rings: "none",
		facts: [
			"Called the Red Planet because of rusty iron oxide dust.",
			"Home to Olympus Mons, the tallest volcano in the solar system.",
			"Its day is only about 40 minutes longer than Earth's.",
		],
	},
	jupiter: {
		id: "jupiter",
		name: "Jupiter",
		kind: "gas-giant",
		radiusKm: 69_911,
		distanceMillionKm: 778.5,
		massEarths: 317.8,
		composition: "Mostly hydrogen and helium, with no solid surface",
		atmosphere: "Hydrogen and helium with bands of ammonia cloud",
		meanTempC: -110,
		dayLengthHours: 9.9,
		retrograde: false,
		yearLengthDays: 4333,
		axialTiltDeg: 3.1,
		moons: 95,
		rings: "faint",
		facts: [
			"The largest planet: about 11 Earths wide, with more than twice the mass of all the other planets combined.",
			"The Great Red Spot is a storm wider than Earth that has raged for centuries.",
			"It has the shortest day of any planet, under 10 hours.",
		],
	},
	saturn: {
		id: "saturn",
		name: "Saturn",
		kind: "gas-giant",
		radiusKm: 58_232,
		distanceMillionKm: 1432,
		massEarths: 95.2,
		composition: "Mostly hydrogen and helium, with no solid surface",
		atmosphere: "Hydrogen and helium with pale ammonia clouds",
		meanTempC: -140,
		dayLengthHours: 10.7,
		retrograde: false,
		yearLengthDays: 10_759,
		axialTiltDeg: 26.7,
		moons: 274,
		rings: "prominent",
		facts: [
			"Its bright rings are made of countless pieces of ice and rock.",
			"The least dense planet: on average it is less dense than water.",
			"It has more known moons than any other planet, including Titan, which has a thick atmosphere.",
		],
	},
	uranus: {
		id: "uranus",
		name: "Uranus",
		kind: "ice-giant",
		radiusKm: 25_362,
		distanceMillionKm: 2867,
		massEarths: 14.5,
		composition:
			"Water, ammonia and methane 'ices' around a rocky core, under hydrogen and helium",
		atmosphere:
			"Hydrogen, helium and methane, which gives it a blue-green tint",
		meanTempC: -195,
		dayLengthHours: 17.2,
		retrograde: true,
		yearLengthDays: 30_687,
		axialTiltDeg: 97.8,
		moons: 29,
		rings: "faint",
		facts: [
			"It is tipped on its side, with a tilt of about 98°.",
			"Methane in its atmosphere gives it a blue-green colour.",
			"One orbit of the Sun takes 84 Earth years.",
		],
	},
	neptune: {
		id: "neptune",
		name: "Neptune",
		kind: "ice-giant",
		radiusKm: 24_622,
		distanceMillionKm: 4515,
		massEarths: 17.1,
		composition:
			"Water, ammonia and methane 'ices' around a rocky core, under hydrogen and helium",
		atmosphere:
			"Hydrogen, helium and methane, with the fastest winds of any planet",
		meanTempC: -200,
		dayLengthHours: 16.1,
		retrograde: false,
		yearLengthDays: 60_190,
		axialTiltDeg: 28.3,
		moons: 16,
		rings: "faint",
		facts: [
			"The most distant planet, about 30 times farther from the Sun than Earth.",
			"Its winds are the fastest in the solar system, over 2,000 km/h.",
			"One orbit takes about 165 Earth years.",
		],
	},
};

export const PLANETS: Body[] = PLANET_IDS.map((id) => BODIES[id]);
