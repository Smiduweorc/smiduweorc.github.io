import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { Plate } from "../vivarium/artwork";
import type { ArtworkKey } from "../vivarium/artwork";

// What happens around Baggie while he introduces the place, one beat per
// INTRO line. Decoration only: aria-hidden, and never rendered without motion.
//
//   0  house   scraps fly in from off-screen and stick to his can
//   1  name    the name is stamped behind him, sparks off the can
//   2  animals a few of the collection scuttle past along the floor
//   3  tools   a spanner floats up, he looks at it, it fades from mind
//   4  welcome the scraps pack back into the can on the way in

type Vars = CSSProperties & Record<`--${string}`, string>;

// Where each scrap comes from (vw/vh off the stage) and where it lands
// around the can (% of the worm's box).
const SCRAPS: { kind: "leaf" | "twig" | "pebble"; from: [number, number]; at: [number, number]; rot: number }[] = [
	{ kind: "leaf", from: [-60, -40], at: [-18, 62], rot: -30 },
	{ kind: "twig", from: [60, -30], at: [78, 70], rot: 24 },
	{ kind: "pebble", from: [-50, 30], at: [4, 88], rot: 0 },
	{ kind: "leaf", from: [55, 40], at: [70, 40], rot: 50 },
	{ kind: "twig", from: [-40, -60], at: [-10, 30], rot: -60 },
	{ kind: "pebble", from: [45, 55], at: [62, 92], rot: 0 },
	{ kind: "leaf", from: [0, -70], at: [30, 96], rot: 100 },
];

const PARADE: ArtworkKey[] = ["lacewing", "cephalote", "firefly", "aphid"];

function Scrap({ kind }: { kind: "leaf" | "twig" | "pebble" }) {
	if (kind === "leaf")
		return (
			<svg viewBox="0 0 40 24" className="w-9 text-theme-accent">
				<path d="M2 12 C 10 0, 30 0, 38 12 C 30 24, 10 24, 2 12 Z" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.5" />
				<path d="M2 12 H 36" stroke="currentColor" strokeWidth="1" />
			</svg>
		);
	if (kind === "twig")
		return (
			<svg viewBox="0 0 44 14" className="w-10 text-theme-text-secondary">
				<path d="M2 9 L 42 5 M 26 7 L 34 1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
			</svg>
		);
	return <span className="block h-3 w-4 rounded-[45%] bg-theme-comment/70" />;
}

function Spanner() {
	return (
		<svg viewBox="0 0 48 48" className="w-10 text-theme-text-secondary">
			<path
				d="M30 6 a10 10 0 0 0 -8 14 L 6 36 a4 4 0 0 0 6 6 L 28 26 a10 10 0 0 0 14 -8 l -6 6 -6 -2 -2 -6 Z"
				fill="currentColor"
				fillOpacity="0.2"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function GateStage({ step, packing }: { step: number | null; packing: boolean }) {
	if (step === null) return null;
	return (
		<div aria-hidden="true" className="pointer-events-none absolute inset-0">
			{step >= 1 && (
				<span
					className={
						"bw-stamp absolute left-1/2 top-[10%] -z-10 whitespace-nowrap font-display text-[clamp(3rem,14vw,7rem)] font-semibold leading-none text-theme-accent/15 " +
						(packing ? "bw-fade-out" : "")
					}
				>
					smiþ·weorc
				</span>
			)}

			{SCRAPS.map((s, i) => (
				<span
					key={i}
					className={"absolute " + (packing ? "bw-pack" : "bw-fly-in")}
					style={
						{
							left: `${s.at[0]}%`,
							top: `${s.at[1]}%`,
							"--from": `translate(${s.from[0]}vw, ${s.from[1]}vh)`,
							"--home": `translate(${50 - s.at[0]}%, ${85 - s.at[1]}%)`,
							"--rot": `${s.rot}deg`,
							animationDelay: `${packing ? i * 50 : i * 180}ms`,
						} as Vars
					}
				>
					<Scrap kind={s.kind} />
				</span>
			))}

			{step === 1 &&
				Array.from({ length: 10 }, (_, i) => {
					const a = (i / 10) * Math.PI * 2;
					return (
						<span
							key={i}
							className="bw-spark absolute left-1/2 top-[70%] h-1.5 w-1.5 rounded-full bg-theme-accent"
							style={
								{
									"--to": `translate(${Math.cos(a) * 90}px, ${Math.sin(a) * 70 - 20}px)`,
									animationDelay: `${(i % 3) * 40}ms`,
								} as Vars
							}
						/>
					);
				})}

			{step === 2 &&
				PARADE.map((art, i) => (
					<span
						key={art}
						className="bw-scuttle absolute bottom-0 left-1/2 text-theme-text-secondary"
						style={{ animationDelay: `${i * 650}ms` } as Vars}
					>
						<Plate artwork={art} className="bw-wiggle h-8 w-14" />
					</span>
				))}

			{step === 3 && (
				<span className="bw-forget absolute -top-2 right-[-30%]">
					<Spanner />
				</span>
			)}
		</div>
	);
}

// A stage light on Baggie. The room is dark until he pops out of the can,
// then the pool of light follows the intro: wide for the name, sweeping
// after the parade, tight on the spanner, and thrown open on the way in.
const SPOT: Record<number, { r: string; x: string; y: string }> = {
	0: { r: "150px", x: "0px", y: "0px" },
	1: { r: "min(300px, 60vw)", x: "0px", y: "-30px" },
	2: { r: "130px", x: "0px", y: "20px" },
	3: { r: "70px", x: "70px", y: "-60px" },
	4: { r: "170px", x: "0px", y: "-20px" },
};

export function Spotlight({
	anchor,
	lit,
	step,
	open,
}: {
	anchor: RefObject<HTMLElement | null>;
	lit: boolean;
	step: number | null;
	open: boolean;
}) {
	const [centre, setCentre] = useState({ x: "50%", y: "60%" });
	useEffect(() => {
		const measure = () => {
			const box = anchor.current?.getBoundingClientRect();
			if (box) setCentre({ x: `${box.left + box.width / 2}px`, y: `${box.top + box.height * 0.75}px` });
		};
		measure();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, [anchor]);

	const spot = open
		? { r: "150vmax", x: "0px", y: "0px" }
		: lit
			? (SPOT[step ?? 0] ?? SPOT[0])
			: { r: "0px", x: "0px", y: "0px" };

	return (
		<div
			aria-hidden="true"
			className={
				"bw-spotlight pointer-events-none absolute inset-0 z-10 " +
				(step === 1 && !open ? "bw-spot-flicker " : "") +
				(step === 2 && !open ? "bw-spot-sweep " : "") +
				(open ? "bw-spot-open" : "")
			}
			style={
				{
					"--cx": centre.x,
					"--cy": centre.y,
					"--r": spot.r,
					"--sx": spot.x,
					"--sy": spot.y,
				} as Vars
			}
		>
			{/* The beam itself, from the rig down to the pool. */}
			<div className={"bw-beam " + (lit && !open ? "opacity-100" : "opacity-0")} />
		</div>
	);
}
