// The vivarium below the tank: caves with ledges sticking out of their walls,
// one lower than the next. Words stand on the ledges, and so does whoever lives
// that deep. They walk up and down beside the words, and bolt from a pointer.

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "./media";
import { SpecimenLink } from "./SpecimenLink";
import { LEVELS, byId, type Level, type Specimen } from "./specimens";
import { FACES_LEFT, FROM_ABOVE, Plate, artworkRatio } from "./vivarium/artwork";

const FLEE_PX = 130;
const FLEE_PACE = 5; // times its own
const TURN_PAD = 6;

// How big, in px on a wide window, and how quick, in px per second. Whoever
// is not listed is a cocoon, and lies still.
const WALKERS: Record<string, { pace: number; size: number }> = {
	"leafcutter-ant": { pace: 46, size: 150 },
	"fishhook-ant": { pace: 34, size: 140 },
	"burying-beetle": { pace: 18, size: 130 },
	"rove-beetle": { pace: 58, size: 170 },
	termite: { pace: 26, size: 58 },
};
const COCOON_SIZE = 78;

type Body = { x: number; dir: 1 | -1; until: number; moving: boolean; gait: number };

/** Where the residents of one ledge walk. */
function Lane({ ids, className, onMeet }: { ids: string[]; className: string; onMeet: (s: Specimen) => void }) {
	const reduced = usePrefersReducedMotion();
	const lane = useRef<HTMLDivElement>(null);
	const els = useRef<(HTMLElement | null)[]>([]);
	const bodies = useRef<Body[]>([]);
	const pointer = useRef<{ x: number; y: number } | null>(null);
	const key = ids.join();

	useLayoutEffect(() => {
		const el = lane.current;
		if (!el) return;
		let was = 0;
		const place = () => {
			const w = el.clientWidth;
			ids.forEach((_, i) => {
				const b = bodies.current[i];
				if (b && was) b.x = (b.x / was) * w;
				else bodies.current[i] = { x: ((i + 0.5) / ids.length) * w, dir: i % 2 ? -1 : 1, until: 0, moving: false, gait: 0 };
				draw(ids[i], els.current[i], bodies.current[i]);
			});
			was = w;
			el.dataset.placed = "";
		};
		place();
		const watch = new ResizeObserver(place);
		watch.observe(el);
		return () => watch.disconnect();
	}, [key]);

	useEffect(() => {
		const el = lane.current;
		if (reduced || !el) return;
		let raf = 0;
		let last = 0;
		const step = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const w = el.clientWidth;
			const box = pointer.current && el.getBoundingClientRect();
			const scare =
				box && pointer.current && pointer.current.y > box.top - 30 && pointer.current.y < box.bottom + 30
					? pointer.current.x - box.left
					: null;
			ids.forEach((id, i) => {
				const b = bodies.current[i];
				const a = els.current[i];
				const walker = WALKERS[id];
				// Held still for the keyboard, or it would leave from under it.
				if (!walker || !a || !b || a.matches(":focus-visible")) return;
				const near = scare !== null && Math.abs(scare - b.x) < FLEE_PX;
				if (near) b.dir = b.x < scare ? -1 : 1;
				else if (now > b.until) {
					b.moving = !b.moving;
					b.until = now + (b.moving ? 1200 + Math.random() * 3200 : 500 + Math.random() * 1600);
					if (b.moving && Math.random() < 0.3) b.dir = b.dir === 1 ? -1 : 1;
				}
				if (!near && !b.moving) return;
				const px = walker.pace * (near ? FLEE_PACE : 1) * dt;
				const half = a.offsetWidth / 2 + TURN_PAD;
				b.x += b.dir * px;
				b.gait += px * 0.16;
				if (b.x < half || b.x > w - half) {
					b.x = Math.max(half, Math.min(w - half, b.x));
					// At the end of the ledge with the pointer on it: caught.
					if (!near) b.dir = b.x <= half ? 1 : -1;
				}
				draw(id, a, b);
			});
			raf = requestAnimationFrame(step);
		};
		const onMove = (e: globalThis.PointerEvent) => {
			pointer.current = e.pointerType === "touch" ? null : { x: e.clientX, y: e.clientY };
		};
		// Nobody walks while nobody is looking.
		const watch = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(raf);
			window.removeEventListener("pointermove", onMove);
			if (!entry.isIntersecting) return;
			last = performance.now();
			window.addEventListener("pointermove", onMove, { passive: true });
			raf = requestAnimationFrame(step);
		});
		watch.observe(el);
		return () => {
			watch.disconnect();
			window.removeEventListener("pointermove", onMove);
			cancelAnimationFrame(raf);
		};
	}, [key, reduced]);

	return (
		<div ref={lane} className={"lane " + className}>
			{ids.map((id, i) => {
				const s = byId(id);
				if (!s) return null;
				const size = WALKERS[id]?.size ?? COCOON_SIZE;
				return (
					<SpecimenLink
						key={id}
						ref={(el) => {
							els.current[i] = el;
						}}
						specimen={s}
						onOpen={onMeet}
						draggable={false}
						data-still={!WALKERS[id] || undefined}
						aria-label={`${s.name}: ${s.tagline}`}
						className="resident pointer-events-auto absolute bottom-0 left-0"
						style={{ width: `clamp(${size * 0.62}px, ${size / 12}vw, ${size}px)`, aspectRatio: artworkRatio(s.art) }}
					>
						<span aria-hidden="true" className="absolute -inset-2" />
						<Plate artwork={s.art} className="h-full w-full" />
					</SpecimenLink>
				);
			})}
		</div>
	);
}

function draw(id: string, el: HTMLElement | null, b: Body) {
	if (!el) return;
	const above = FROM_ABOVE.has(id);
	const flip = above || b.dir === (FACES_LEFT.has(id) ? -1 : 1) ? 1 : -1;
	// Drawn from above and head up, so that one is laid along the ledge.
	const turn = above ? b.dir * 90 + Math.sin(b.gait) * 5 : Math.sin(b.gait) * 1.6;
	const bob = Math.abs(Math.sin(b.gait)) * 3;
	// Lying down it is as tall as it was wide, about its own middle.
	const lay = above ? (el.offsetHeight - el.offsetWidth) / 2 : 0;
	if (above) el.style.transformOrigin = "50% 50%";
	el.style.transform = `translate3d(${b.x - el.offsetWidth / 2}px, ${lay - bob}px, 0) rotate(${turn}deg) scaleX(${flip})`;
}

/** A shelf of rock out of one wall, with its words standing on it. */
export function Ledge({
	from,
	reach,
	lives = [],
	hangs,
	onMeet,
	className = "",
	children,
}: {
	from: "left" | "right";
	/** Tailwind widths for how far across the cave it comes. */
	reach: string;
	lives?: string[];
	/** Hangs from the underside. */
	hangs?: string;
	onMeet: (s: Specimen) => void;
	className?: string;
	children: ReactNode;
}) {
	const right = from === "right";
	const roof = hangs ? byId(hangs) : null;
	return (
		<div className={"relative " + reach + (right ? " ml-auto " : " ") + className}>
			<div className={"relative flex flex-col gap-x-10 lg:items-end " + (right ? "pr-[6vw] pl-5 lg:flex-row-reverse lg:pr-[11vw]" : "pl-[6vw] pr-5 lg:flex-row")}>
				<div className="relative shrink-0">{children}</div>
				{lives.length > 0 && (
					<Lane
						ids={lives}
						onMeet={onMeet}
						className="relative h-24 shrink-0 max-lg:mt-2 lg:h-32 lg:min-w-0 lg:flex-1"
					/>
				)}
			</div>
			<div aria-hidden="true" className="ledge" data-from={from} />
			{roof && (
				<SpecimenLink
					specimen={roof}
					onOpen={onMeet}
					aria-label={`${roof.name}: ${roof.tagline}`}
					className={"resident absolute top-[calc(100%-1.6rem)] z-[1] w-[clamp(11rem,24vw,22rem)] " + (right ? "right-[16%]" : "left-[22%]")}
					data-still
					style={{ aspectRatio: artworkRatio(roof.art) }}
				>
					<Plate artwork={roof.art} hanging className="h-full w-full" />
				</SpecimenLink>
			)}
		</div>
	);
}

/** The name of a part of the page, standing on a ledge of its own. */
export function Heading({ id, children }: { id: string; children: string }) {
	return (
		<div className="-ml-[6vw] mb-6 w-[min(40rem,86vw)]">
			<h2 id={id} className="stratum-title pl-[6vw]">
				{children}
			</h2>
			<div aria-hidden="true" className="ledge ledge-thin" data-from="left" />
		</div>
	);
}

/** One line of the story of a level. */
export function Told({ children }: { children: ReactNode }) {
	return (
		<p className="max-w-[21ch] pb-1 font-display text-[clamp(1.45rem,2.4vw,2.3rem)] font-semibold leading-[1.12] text-theme-text-primary">
			{children}
		</p>
	);
}

/** A stretch of the cave with somebody living in it. It has no edges of its
 *  own: the cave is one, from the tank's floor to the bottom of the page. */
export function Cave({ level, children }: { level: Exclude<Level, "tank">; children: ReactNode }) {
	return (
		<section id={`level-${level}`} aria-label={`Living ${LEVELS.find((l) => l.id === level)?.where}`} className="relative">
			{children}
		</section>
	);
}
