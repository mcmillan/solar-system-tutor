import { describe, expect, it } from "vitest";
import { QUESTIONS_BY_ID } from "../../content/questionBank.ts";
import { formatReviewRequest, reviewRequestLabel } from "./reviewRequest.ts";

describe("formatReviewRequest", () => {
	it("names the topic, each mistake and how the lesson put it", () => {
		const request = formatReviewRequest(
			"moons",
			[
				{
					questionId: "moons-none-pair",
					topic: "moons",
					chosen: "Earth and Mars",
					correct: false,
				},
			],
			QUESTIONS_BY_ID,
			["Mercury and Venus have **no moons**.\n\n**Saturn** has the most."],
		);
		expect(request).toBe(
			[
				"<review_request>",
				"Topic: Moons and rings",
				"Quiz questions the learner just got wrong:",
				'- "Which two planets have no moons?" They answered "Earth and Mars". The right answer is "Mercury and Venus".',
				"How the lesson explained this topic:",
				"> Mercury and Venus have no moons. Saturn has the most.",
				"</review_request>",
			].join("\n"),
		);
	});

	it("skips an answer whose question is no longer in the bank", () => {
		const request = formatReviewRequest(
			"moons",
			[{ questionId: "gone", topic: "moons", chosen: "x", correct: false }],
			QUESTIONS_BY_ID,
			[],
		);
		expect(request).not.toContain("They answered");
	});
});

describe("reviewRequestLabel", () => {
	it("reads as something the learner would say", () => {
		expect(reviewRequestLabel("motion")).toBe(
			"Help me brush up on days, years and orbits",
		);
	});
});
