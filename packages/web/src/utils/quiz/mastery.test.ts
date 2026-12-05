import { describe, expect, it } from "vitest";
import {
	focusTopics,
	rankTopics,
	summariseAttempt,
	topicMastery,
} from "./mastery.ts";
import { attemptOf, firstAttempt } from "./testing.ts";

describe("topicMastery", () => {
	it("is null for a topic that has never been tested", () => {
		expect(topicMastery([], "moons")).toBeNull();
		expect(topicMastery([attemptOf({ order: "y" })], "moons")).toBeNull();
	});

	it("is the share of right answers across attempts", () => {
		const attempts = [attemptOf({ moons: "n" }), attemptOf({ moons: "yy" }, 1)];
		expect(topicMastery(attempts, "moons")).toBeCloseTo(2 / 3);
	});

	it("only counts the four most recent answers, so old mistakes fade", () => {
		const attempts = [
			attemptOf({ moons: "nn" }),
			attemptOf({ moons: "yy" }, 2),
			attemptOf({ moons: "yy" }, 4),
		];
		expect(topicMastery(attempts, "moons")).toBe(1);
	});
});

describe("rankTopics", () => {
	it("puts the weakest topics first", () => {
		const ranked = rankTopics([firstAttempt("moons", "motion")]);
		expect(ranked.slice(0, 2).sort()).toEqual(["moons", "motion"].sort());
	});

	it("breaks ties in favour of a topic missed most recently", () => {
		// Both at 50%, but size was the one missed in the latest attempt.
		const attempts = [
			attemptOf({ order: "n", size: "y" }),
			attemptOf({ order: "y", size: "n" }, 1),
		];
		expect(rankTopics(attempts).indexOf("size")).toBeLessThan(
			rankTopics(attempts).indexOf("order"),
		);
	});

	it("revisits equally strong topics least recently tested first", () => {
		const attempts = [firstAttempt(), attemptOf({ order: "y", size: "y" }, 1)];
		const ranked = rankTopics(attempts);
		expect(ranked.slice(-2).sort()).toEqual(["order", "size"]);
	});
});

describe("focusTopics", () => {
	it("is empty before the first attempt and after a perfect one", () => {
		expect(focusTopics([])).toEqual([]);
		expect(focusTopics([firstAttempt()])).toEqual([]);
	});

	it("names up to two topics that are not yet mastered", () => {
		expect(focusTopics([firstAttempt("moons")])).toEqual(["moons"]);
		expect(focusTopics([firstAttempt("moons", "motion", "size")])).toHaveLength(
			2,
		);
	});
});

describe("summariseAttempt", () => {
	const first = firstAttempt("motion", "moons", "size");
	// A focused retake: both motion questions right, one moons question right.
	const second = attemptOf(
		{ motion: "yy", moons: "yn", size: "y", order: "y" },
		0,
	);
	const attempts = [first, second];

	it("summarises a first attempt with nothing to compare against", () => {
		const summary = summariseAttempt(attempts, 0);
		expect(summary).toMatchObject({
			number: 1,
			score: 3,
			total: 6,
			previousScore: null,
			scores: [3],
			recovered: 0,
		});
		expect(summary.brushUp.map((entry) => entry.topic)).toEqual([
			"size",
			"motion",
			"moons",
		]);
		expect(summary.topics.every((t) => t.previousMastery === null)).toBe(true);
	});

	it("shows the improvement on a later attempt", () => {
		const summary = summariseAttempt(attempts, 1);
		expect(summary).toMatchObject({
			number: 2,
			score: 5,
			previousScore: 3,
			scores: [3, 5],
		});
		const motion = summary.topics.find((t) => t.topic === "motion");
		expect(motion).toMatchObject({ asked: 2, correct: 2, previousMastery: 0 });
		expect(motion?.mastery).toBeCloseTo(2 / 3);
		expect(summary.brushUp.map((entry) => entry.topic)).toEqual(["moons"]);
		expect(summary.brushUp[0]?.missed).toHaveLength(1);
	});

	it("counts questions missed before and answered correctly now", () => {
		// The retake reused each topic's first question, which was missed in the
		// first attempt for motion, moons and size.
		expect(summariseAttempt(attempts, 1).recovered).toBe(3);
	});

	it("keeps an untested topic's mastery unchanged", () => {
		const composition = summariseAttempt(attempts, 1).topics.find(
			(t) => t.topic === "composition",
		);
		expect(composition).toMatchObject({
			asked: 0,
			mastery: 1,
			previousMastery: 1,
		});
	});
});
