import { type Body, KM_PER_AU } from "./bodies.ts";

const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** A spin period, e.g. "23.9 hours" or "58.6 Earth days". */
export function formatDayLength(hours: number): string {
	if (hours < 48) return `${number.format(hours)} hours`;
	return `${number.format(hours / 24)} Earth days`;
}

/** An orbital period, e.g. "88 Earth days" or "11.9 Earth years". */
export function formatYearLength(days: number): string {
	if (days < 730) return `${number.format(days)} Earth days`;
	return `${number.format(days / 365.25)} Earth years`;
}

/** A distance from the Sun, e.g. "5.2 AU (778 million km)". */
export function formatDistance(au: number): string {
	const millionKm = (au * KM_PER_AU) / 1_000_000;
	const km =
		millionKm >= 1000
			? `${number.format(millionKm / 1000)} billion km`
			: `${integer.format(millionKm)} million km`;
	return `${number.format(au)} AU (${km})`;
}

export function formatDiameter(body: Body): string {
	return `${integer.format(body.radiusKm * 2)} km`;
}

export function formatTemperature(celsius: number): string {
	return `${integer.format(celsius).replace("-", "−")} °C`;
}
