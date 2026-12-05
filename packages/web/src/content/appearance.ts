import type { BodyId } from "@solar-system-tutor/shared";

/**
 * Colour bands for each body, from its north pole to its south pole. They
 * are drawn as a vertical gradient under a shared shading overlay.
 */
export const BANDS: Record<BodyId, string[]> = {
	sun: ["#fff6c4", "#ffd451", "#ff9f2f"],
	mercury: ["#a39c93", "#857e76", "#958e85", "#77716a"],
	venus: ["#efd9a6", "#dcbb7a", "#e7cc90", "#d3b06c"],
	earth: ["#eaf3fc", "#4489e0", "#2e72cd", "#3d937d", "#2e72cd", "#e3eefa"],
	mars: ["#efe6da", "#cf7044", "#b85832", "#c96a3f", "#a94d2b"],
	jupiter: [
		"#c7a17a",
		"#ead8b9",
		"#b98459",
		"#ecdfc7",
		"#c18f64",
		"#e3cda9",
		"#a8765a",
	],
	saturn: ["#d9c08b", "#eedcab", "#cfb27c", "#ead8a6", "#c6a86f"],
	uranus: ["#b2e8ea", "#96d8de", "#a9e3e6", "#8dd0d8"],
	neptune: ["#5a89ee", "#3c67d7", "#4b79e3", "#325ac7"],
};

export const RING_COLOUR = "#d8c79a";
