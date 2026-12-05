import type { SortKey, ViewMode } from "@solar-system-tutor/shared";

export const MODE_LABELS: Record<ViewMode, string> = {
	orbit: "Orbits",
	sizes: "Sizes",
	distance: "Distances",
};

export const SORT_LABELS: Record<SortKey, string> = {
	distance: "Distance from the Sun",
	size: "Size, largest first",
	mass: "Mass, heaviest first",
	moons: "Moons, most first",
	temperature: "Temperature, hottest first",
};

/** States plainly what is and is not to scale in each view. */
export const SCALE_CAPTIONS: Record<ViewMode, string> = {
	orbit: "Stylised view: neither sizes nor distances are to scale.",
	sizes: "Sizes are to scale. Distances are not.",
	distance: "Distances are to scale. Sizes are not.",
};
