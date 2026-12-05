import { BODY_IDS, TOPIC_IDS } from "@solar-system-tutor/shared";
import { describe, expect, it } from "vitest";
import { LESSON_STEPS } from "./lessonSteps.ts";
import { QUESTION_BANK } from "./questionBank.ts";

describe("question bank", () => {
	it("has six questions for every topic", () => {
		for (const topic of TOPIC_IDS) {
			expect(QUESTION_BANK.filter((q) => q.topic === topic)).toHaveLength(6);
		}
		expect(QUESTION_BANK).toHaveLength(36);
	});

	it("gives every question a unique id and a unique prompt", () => {
		expect(new Set(QUESTION_BANK.map((q) => q.id)).size).toBe(36);
		expect(new Set(QUESTION_BANK.map((q) => q.prompt)).size).toBe(36);
	});

	it("gives every question four distinct options and an explanation", () => {
		for (const question of QUESTION_BANK) {
			const options = [question.correct, ...question.distractors];
			expect(new Set(options).size, question.id).toBe(4);
			expect(question.explanation.length, question.id).toBeGreaterThan(20);
			expect(question.prompt.endsWith("?"), question.id).toBe(true);
		}
	});

	it("only highlights bodies that exist", () => {
		for (const question of QUESTION_BANK) {
			for (const body of question.bodies) expect(BODY_IDS).toContain(body);
		}
	});

	it("only asks about topics that a lesson step teaches", () => {
		const taught = new Set(LESSON_STEPS.flatMap((step) => step.topics));
		for (const question of QUESTION_BANK) {
			expect(taught, question.id).toContain(question.topic);
		}
	});
});
