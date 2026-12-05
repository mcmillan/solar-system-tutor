import type { HealthResponse } from "@inkling-exercise/shared";
import { useEffect, useState } from "react";

type ServerStatus = "checking" | "unreachable" | HealthResponse;

function describe(status: ServerStatus): string {
	if (status === "checking") return "Checking server…";
	if (status === "unreachable") return "Server unreachable";
	return status.tutorAvailable
		? "Server connected, tutor available"
		: "Server connected, no API key set";
}

export function App() {
	const [status, setStatus] = useState<ServerStatus>("checking");

	useEffect(() => {
		const controller = new AbortController();
		fetch("/api/health", { signal: controller.signal })
			.then((res) => {
				if (!res.ok) throw new Error(`Unexpected status ${res.status}`);
				return res.json() as Promise<HealthResponse>;
			})
			.then(setStatus)
			.catch(() => {
				if (!controller.signal.aborted) setStatus("unreachable");
			});
		return () => controller.abort();
	}, []);

	return (
		<main className="grid h-full grid-cols-1 md:grid-cols-[3fr_2fr]">
			<section className="flex items-center justify-center border-slate-800 border-b md:border-r md:border-b-0">
				<p className="text-slate-400">Solar system view</p>
			</section>
			<section className="flex flex-col items-center justify-center gap-2">
				<p className="text-slate-400">Lesson and chat</p>
				<p className="text-slate-500 text-sm">{describe(status)}</p>
			</section>
		</main>
	);
}
