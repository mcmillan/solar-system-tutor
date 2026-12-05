import {
	BODIES,
	BODY_IDS,
	type BodyId,
	EARTH_RADIUS_KM,
	PLANET_IDS,
	type PlanetId,
	type SortKey,
	type ViewMode,
} from "@solar-system-tutor/shared";

/**
 * Pure layout maths: where each body sits, in world units, for each view.
 * The camera (see camera.ts) maps world units to screen pixels.
 */

export type Placement = {
	x: number;
	y: number;
	/** Radius in world units, which grows as the camera zooms in. */
	rWorld: number;
	/** Extra radius in screen pixels, which does not change with zoom. */
	rPx: number;
};

/** Where a body's name is drawn relative to its disc. */
export type LabelSpec = {
	side: "above" | "below" | "inside";
	/** Rows away from the disc, used to stagger labels that would collide. */
	level: number;
};

/** Height in pixels of one row of staggered labels. */
export const LABEL_ROW_PX = 15;

export type Rect = { x: number; y: number; width: number; height: number };

export type Layout = {
	bodies: Record<BodyId, Placement>;
	labels: Record<BodyId, LabelSpec>;
	/** The region the camera frames when nothing is focused. */
	bounds: Rect;
};

export function mapBodies<T>(fn: (id: BodyId) => T): Record<BodyId, T> {
	return Object.fromEntries(BODY_IDS.map((id) => [id, fn(id)])) as Record<
		BodyId,
		T
	>;
}

// --- Orbit view: stylised, nothing to scale -------------------------------

export const ORBIT_RADIUS: Record<PlanetId, number> = {
	mercury: 70,
	venus: 100,
	earth: 132,
	mars: 165,
	jupiter: 235,
	saturn: 310,
	uranus: 380,
	neptune: 440,
};

const ORBIT_SUN_RADIUS = 34;

/** Where each planet starts on its orbit, in degrees, spread out for legibility. */
const START_ANGLE_DEG: Record<PlanetId, number> = {
	mercury: 35,
	venus: 150,
	earth: 255,
	mars: 320,
	jupiter: 20,
	saturn: 205,
	uranus: 115,
	neptune: 290,
};

/** Seconds Mercury takes to go round once on screen. */
const MERCURY_ORBIT_SECONDS = 24;

/**
 * Planet radius in the stylised views: compressed so that Mercury stays
 * visible next to Jupiter while their order by size is preserved.
 */
export function stylisedRadius(id: PlanetId): number {
	return 6 * (BODIES[id].radiusKm / EARTH_RADIUS_KM) ** 0.4;
}

/**
 * Angle of a planet on its orbit after `t` seconds. Outer planets move more
 * slowly, as in reality, but the difference is compressed (square root of the
 * true ratio) so that Neptune still visibly moves.
 */
export function orbitAngle(id: PlanetId, t: number): number {
	const slowdown = Math.sqrt(
		BODIES[id].yearLengthDays / BODIES.mercury.yearLengthDays,
	);
	const period = MERCURY_ORBIT_SECONDS * slowdown;
	return (START_ANGLE_DEG[id] * Math.PI) / 180 + (2 * Math.PI * t) / period;
}

function orbitLayout(t: number): Layout {
	const bodies = mapBodies<Placement>((id) => {
		if (id === "sun") return { x: 0, y: 0, rWorld: ORBIT_SUN_RADIUS, rPx: 0 };
		const angle = orbitAngle(id, t);
		const radius = ORBIT_RADIUS[id];
		return {
			x: radius * Math.cos(angle),
			// Screen y points down, so negate to orbit anticlockwise.
			y: -radius * Math.sin(angle),
			rWorld: stylisedRadius(id),
			rPx: 0,
		};
	});
	const extent = ORBIT_RADIUS.neptune + 30;
	return {
		bodies,
		labels: mapBodies(() => ({ side: "below", level: 0 })),
		bounds: { x: -extent, y: -extent, width: 2 * extent, height: 2 * extent },
	};
}

// --- Size line-up: radii to scale, distances not --------------------------

/** World units per kilometre: Jupiter's radius is 100 units. */
const SIZE_SCALE = 100 / BODIES.jupiter.radiusKm;
const SIZE_GAP = 30;
/** How much of the Sun's limb is kept in frame at the left edge. */
const SUN_SLIVER = 60;
/** How far Saturn's rings reach, as a multiple of its radius. */
export const SATURN_RING_REACH = 1.9;

const SORT_VALUE: Record<SortKey, (id: PlanetId) => number> = {
	distance: (id) => BODIES[id].distanceMillionKm,
	size: (id) => -BODIES[id].radiusKm,
	mass: (id) => -BODIES[id].massEarths,
	moons: (id) => -BODIES[id].moons,
	temperature: (id) => -BODIES[id].meanTempC,
};

/**
 * The planets in line-up order. `distance` runs outwards from the Sun; every
 * other key runs from the largest value to the smallest. Ties keep their
 * order from the Sun.
 */
export function sortPlanets(sortBy: SortKey): PlanetId[] {
	const value = SORT_VALUE[sortBy];
	return [...PLANET_IDS].sort((a, b) => value(a) - value(b));
}

function sizesLayout(sortBy: SortKey): Layout {
	const order = sortPlanets(sortBy);
	const radius = (id: BodyId) => BODIES[id].radiusKm * SIZE_SCALE;
	// Half the width a planet takes up in the line: Saturn needs room for rings.
	const reach = (id: BodyId) =>
		radius(id) * (id === "saturn" ? SATURN_RING_REACH : 1);
	const total =
		order.reduce((sum, id) => sum + 2 * reach(id), 0) +
		SIZE_GAP * (order.length - 1);

	const placed = new Map<BodyId, Placement>();
	let cursor = -total / 2;
	for (const id of order) {
		placed.set(id, {
			x: cursor + reach(id),
			y: 0,
			rWorld: radius(id),
			rPx: 0,
		});
		cursor += 2 * reach(id) + SIZE_GAP;
	}
	// The Sun is far too big to fit, so only its edge shows at the left.
	const sunLimb = -total / 2 - SIZE_GAP;
	const sunR = radius("sun");
	placed.set("sun", { x: sunLimb - sunR, y: 0, rWorld: sunR, rPx: 0 });

	const left = sunLimb - SUN_SLIVER;
	return {
		bodies: mapBodies((id) => placed.get(id) as Placement),
		labels: mapBodies((id) => {
			if (id === "sun") return { side: "inside", level: 0 };
			// Alternate rows so the names of small neighbours do not overlap.
			return { side: "below", level: order.indexOf(id) % 2 };
		}),
		// A margin on the right balances the Sun's sliver on the left.
		bounds: {
			x: left,
			y: -115,
			width: total / 2 + SIZE_GAP - left,
			height: 260,
		},
	};
}

// --- Distance strip: distances to scale, sizes not -------------------------

/** World units per million kilometres. */
export const DISTANCE_SCALE = 2 / 3;

const DISTANCE_LABELS: Record<BodyId, LabelSpec> = {
	sun: { side: "below", level: 0 },
	mercury: { side: "above", level: 0 },
	venus: { side: "below", level: 1 },
	earth: { side: "above", level: 1 },
	mars: { side: "above", level: 2 },
	jupiter: { side: "above", level: 0 },
	saturn: { side: "above", level: 0 },
	uranus: { side: "above", level: 0 },
	neptune: { side: "above", level: 0 },
};

function distanceLayout(): Layout {
	const bodies = mapBodies<Placement>((id) => ({
		x: BODIES[id].distanceMillionKm * DISTANCE_SCALE,
		y: 0,
		rWorld: 0,
		// True sizes would be far less than a pixel, so use fixed dots.
		rPx: id === "sun" ? 9 : 2 + stylisedRadius(id) * 0.45,
	}));
	const width = BODIES.neptune.distanceMillionKm * DISTANCE_SCALE;
	return {
		bodies,
		labels: DISTANCE_LABELS,
		bounds: { x: -60, y: -160, width: width + 120, height: 320 },
	};
}

/** The layout for a view. `t` is the orbit clock in seconds. */
export function computeLayout(
	mode: ViewMode,
	sortBy: SortKey,
	t: number,
): Layout {
	switch (mode) {
		case "orbit":
			return orbitLayout(t);
		case "sizes":
			return sizesLayout(sortBy);
		case "distance":
			return distanceLayout();
	}
}
