import type { ViewCommand } from "@solar-system-tutor/shared";
import type { AppStore } from "./index.ts";

/**
 * Runs view commands that arrived as data (from a scripted lesson step or a
 * tutor tool call) by calling the matching store actions, in order.
 */
export function runViewCommands(
	store: AppStore,
	commands: readonly ViewCommand[],
): void {
	for (const command of commands) {
		const actions = store.getState();
		switch (command.type) {
			case "set_view":
				actions.setMode(command.mode, command.sortBy);
				break;
			case "focus_body":
				actions.focusOn(command.body);
				break;
			case "highlight_bodies":
				actions.highlight(command.bodies);
				break;
			case "show_tooltip":
				actions.showTooltip(command.body, command.text);
				break;
			case "hide_tooltip":
				actions.hideTooltip();
				break;
			case "reset_view":
				actions.resetView();
				break;
		}
	}
}
