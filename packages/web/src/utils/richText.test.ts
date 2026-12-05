import { describe, expect, it } from "vitest";
import { parseRichText } from "./richText.ts";

describe("parseRichText", () => {
	it("splits paragraphs on blank lines", () => {
		expect(parseRichText("One.\n\nTwo.\n \nThree.")).toEqual([
			[{ text: "One.", bold: false }],
			[{ text: "Two.", bold: false }],
			[{ text: "Three.", bold: false }],
		]);
	});

	it("marks text between double asterisks as bold", () => {
		expect(parseRichText("The **Sun** is a **star**.")).toEqual([
			[
				{ text: "The ", bold: false },
				{ text: "Sun", bold: true },
				{ text: " is a ", bold: false },
				{ text: "star", bold: true },
				{ text: ".", bold: false },
			],
		]);
	});

	it("leaves unpaired asterisks alone", () => {
		expect(parseRichText("2 ** 3 is 8")).toEqual([
			[{ text: "2 ** 3 is 8", bold: false }],
		]);
	});

	it("returns nothing for empty text", () => {
		expect(parseRichText("  \n\n ")).toEqual([]);
	});
});
