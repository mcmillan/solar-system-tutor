import type { ViewCommand } from "@inkling-exercise/shared";
import { SolarSystem } from "./components/solar-system/SolarSystem.tsx";
import { store } from "./store/index.ts";
import { runViewCommands } from "./store/viewCommands.ts";

/**
 * Temporary stand-ins for what lesson steps and the tutor will do: each one
 * runs a short sequence of view commands. Replaced by the chat pane.
 */
const DEMOS: { label: string; commands: ViewCommand[] }[] = [
	{
		label: "Compare Earth and Jupiter",
		commands: [
			{ type: "set_view", mode: "sizes", sortBy: "distance" },
			{ type: "highlight_bodies", bodies: ["earth", "jupiter"] },
			{
				type: "show_tooltip",
				body: "jupiter",
				text: "About 11 Earths would fit across Jupiter.",
			},
		],
	},
	{
		label: "Which planet is hottest?",
		commands: [
			{ type: "set_view", mode: "sizes", sortBy: "temperature" },
			{
				type: "show_tooltip",
				body: "venus",
				text: "Venus is hotter than Mercury: its thick atmosphere traps heat.",
			},
		],
	},
	{
		label: "Focus on Saturn",
		commands: [
			{ type: "set_view", mode: "orbit" },
			{ type: "focus_body", body: "saturn" },
			{
				type: "show_tooltip",
				body: "saturn",
				text: "The rings are ice and rock, not a solid disc.",
			},
		],
	},
	{
		label: "How far away is Neptune?",
		commands: [
			{ type: "set_view", mode: "distance" },
			{ type: "highlight_bodies", bodies: ["sun", "earth", "neptune"] },
			{
				type: "show_tooltip",
				body: "neptune",
				text: "30 times farther from the Sun than Earth is.",
			},
		],
	},
	{
		label: "The Sun's size",
		commands: [
			{ type: "set_view", mode: "sizes" },
			{
				type: "show_tooltip",
				body: "sun",
				text: "Too big to fit: 109 Earths across.",
			},
		],
	},
	{ label: "Reset", commands: [{ type: "reset_view" }] },
];

export function App() {
	return (
		<main className="grid h-full grid-cols-1 grid-rows-[3fr_2fr] md:grid-cols-[3fr_2fr] md:grid-rows-1">
			<section
				aria-label="Solar system"
				className="min-h-0 border-slate-800 border-b md:border-r md:border-b-0"
			>
				<SolarSystem />
			</section>
			<section
				aria-label="Lesson"
				className="flex min-h-0 flex-col gap-3 overflow-y-auto bg-slate-900/40 p-6"
			>
				<h1 className="font-semibold text-lg">Solar System Tutor</h1>
				<p className="text-slate-400 text-sm">
					The lesson and chat arrive in the next milestone. Until then, these
					buttons send the same view commands that lesson steps and the tutor
					will.
				</p>
				{DEMOS.map((demo) => (
					<button
						key={demo.label}
						type="button"
						onClick={() => runViewCommands(store, demo.commands)}
						className="rounded-lg border border-slate-700 px-3 py-2 text-left text-sm hover:bg-slate-800"
					>
						{demo.label}
					</button>
				))}
			</section>
		</main>
	);
}
