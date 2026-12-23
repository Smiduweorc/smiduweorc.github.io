// The way around the page, and how far down it you are. A dung beetle rolls
// its ball along the top of the bar, and the ball grows on the way.

import { useEffect, useRef, useState } from "react";
import { Plate, artworkRatio } from "./vivarium/artwork";
import { Boll } from "./vivarium/Scenery";

const STOPS = [
	{ id: "surface", label: "surface" },
	{ id: "talking", label: "talking" },
	{ id: "collection", label: "collection" },
	{ id: "food-web", label: "food web" },
	{ id: "opinions", label: "opinions" },
	{ id: "elsewhere", label: "elsewhere" },
] as const;

const BALL_MIN = 14;
const BALL_MAX = 48;
const BEETLE_H = 34;
/** The beetle's part of its drawing, which is mostly ball. */
const BEETLE_CUT = 0.33;
const BEETLE_W = BEETLE_H * artworkRatio("dung-beetle") * BEETLE_CUT;
/** How far down the window a section's top has to be to count as reached. */
const READING_LINE = 0.4;

export function BeetleNav() {
	const [here, setHere] = useState(0);
	const track = useRef<HTMLDivElement>(null);
	const team = useRef<HTMLDivElement>(null);
	const ball = useRef<HTMLDivElement>(null);

	useEffect(() => {
		let raf = 0;
		const place = () => {
			raf = 0;
			const line = window.scrollY + window.innerHeight * READING_LINE;
			const tops = STOPS.map(({ id }) => {
				const el = document.getElementById(id);
				return el ? el.getBoundingClientRect().top + window.scrollY : 0;
			});
			const end = document.documentElement.scrollHeight - window.innerHeight * (1 - READING_LINE);
			let i = 0;
			while (i < STOPS.length - 1 && tops[i + 1] <= line) i++;
			// The last section can be shorter than the window, so the bottom of
			// the page counts as reaching it.
			if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
				i = STOPS.length - 1;
			}
			setHere(i);
			const next = tops[i + 1] ?? end;
			const within = Math.min(1, Math.max(0, (line - tops[i]) / Math.max(1, next - tops[i])));
			const share = Math.min(1, (i + within) / STOPS.length);
			const width = track.current?.clientWidth ?? 0;
			const d = BALL_MIN + (BALL_MAX - BALL_MIN) * share;
			const x = BEETLE_W + share * (width - d - BEETLE_W);
			if (team.current) team.current.style.transform = `translate3d(${x}px, 0, 0)`;
			if (ball.current) {
				ball.current.style.width = ball.current.style.height = `${d}px`;
				// Rolling without slipping: turned by the distance it has covered.
				ball.current.style.rotate = `${x / (d / 2)}rad`;
			}
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(place);
		};
		place();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			cancelAnimationFrame(raf);
		};
	}, []);

	return (
		<>
			{/* Outside the bar, so it can be blended with the page behind it. */}
			<div ref={track} aria-hidden="true" className="beetle-track pointer-events-none fixed inset-x-0 bottom-[calc(2.75rem+env(safe-area-inset-bottom))] z-50 h-0 origin-bottom-left max-sm:w-[200%] max-sm:scale-50">
				<div ref={team} className="absolute bottom-0 left-0">
					{/* Its hind legs reach the ball a little way up. */}
					<span className="absolute -right-1 bottom-0 block overflow-hidden" style={{ width: BEETLE_W, height: BEETLE_H }}>
						<Plate artwork="dung-beetle" className="h-full" style={{ width: BEETLE_W / BEETLE_CUT }} />
					</span>
					<div ref={ball} className="absolute bottom-0 left-0" style={{ width: BALL_MIN, height: BALL_MIN }}>
						<Boll />
					</div>
				</div>
			</div>
			<nav aria-label="Page" className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-theme-border bg-theme-bg pb-[env(safe-area-inset-bottom)]">
				<ul className="flex">
					{STOPS.map((s, i) => (
						<li key={s.id} className="flex-auto sm:flex-1">
							<a
								href={`#${s.id}`}
								aria-current={i === here ? "true" : undefined}
								className="flex h-11 items-center justify-center whitespace-nowrap text-[min(0.875rem,3.4vw)] text-theme-text-secondary transition-colors hover:text-theme-text-primary aria-[current]:font-semibold aria-[current]:text-theme-text-primary aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-4 sm:text-[min(0.875rem,2.2vw)]"
							>
								{s.label}
							</a>
						</li>
					))}
				</ul>
			</nav>
		</>
	);
}
