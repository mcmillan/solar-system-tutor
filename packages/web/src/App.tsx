import { RightPane } from "./components/RightPane.tsx";
import { SolarSystem } from "./components/solar-system/SolarSystem.tsx";

export function App() {
	return (
		<main className="grid h-full grid-cols-1 grid-rows-[3fr_2fr] md:grid-cols-[3fr_2fr] md:grid-rows-1">
			<section
				aria-label="Solar system"
				className="min-h-0 border-slate-800 border-b md:border-r md:border-b-0"
			>
				<SolarSystem />
			</section>
			<section aria-label="Lesson and quiz" className="min-h-0">
				<RightPane />
			</section>
		</main>
	);
}
