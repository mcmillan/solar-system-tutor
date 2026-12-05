import { describe, expect, it } from "vitest";
import { BODIES } from "./bodies.ts";
import {
	formatDayLength,
	formatDiameter,
	formatDistance,
	formatTemperature,
	formatYearLength,
} from "./format.ts";

describe("formatters", () => {
	it("shows short spins in hours and long ones in Earth days", () => {
		expect(formatDayLength(BODIES.earth.dayLengthHours)).toBe("23.9 hours");
		expect(formatDayLength(BODIES.mercury.dayLengthHours)).toBe(
			"58.7 Earth days",
		);
	});

	it("shows short orbits in days and long ones in Earth years", () => {
		expect(formatYearLength(BODIES.mercury.yearLengthDays)).toBe(
			"88 Earth days",
		);
		expect(formatYearLength(BODIES.jupiter.yearLengthDays)).toBe(
			"11.9 Earth years",
		);
	});

	it("shows distances in millions or billions of kilometres", () => {
		expect(formatDistance(BODIES.earth.distanceMillionKm)).toBe(
			"150 million km",
		);
		expect(formatDistance(BODIES.neptune.distanceMillionKm)).toBe(
			"4.5 billion km",
		);
	});

	it("formats diameters and temperatures", () => {
		expect(formatDiameter(BODIES.earth)).toBe("12,742 km");
		expect(formatTemperature(BODIES.mars.meanTempC)).toBe("−65 °C");
	});
});
