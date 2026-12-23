// The tree in the tank goes on underground. One root runs from the foot of its
// trunk to the bottom of the page, branching as it goes, with a line of ants
// on it. It is drawn to the page's real height, so nothing on the way down
// starts or stops with a section.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./media";
import { Plate } from "./vivarium/artwork";

/** px down the page between one bend and the next. */
const BEND = 340;
const ANTS = 26;
const ANT_W = 40;
/** On a phone the root has a strip of its own, and they keep to it. */
const ANT_W_NARROW = 24;
const ANT_PACE = 34; // px per second
const NARROW_PX = 700;
/** How much slower than the page the stones at the back go past. */
const DRIFT = 0.12;

type Size = { w: number; h: number };

// Fixed, so the same page always has the same root.
const wobble = (n: number) => Math.sin(n * 2.399) * 0.6 + Math.sin(n * 0.71 + 1) * 0.4;

function rootX(i: number, w: number): number {
	// In the margin, where it is behind nothing anybody has to read.
	const middle = w < NARROW_PX ? 0.975 : 0.95;
	const swing = w < NARROW_PX ? 0.012 : 0.025;
	return w * (middle + swing * wobble(i));
}

/** The bends of the root, joined by curves that leave each one straight down. */
function rootPath({ w, h }: Size, from: number): string {
	let d = `M${from} -40`;
	let x = from;
	let y = -40;
	for (let i = 1; y < h - 60; i++) {
		const nextY = Math.min(h - 60, i * BEND);
		const nextX = rootX(i, w);
		d += ` C${x} ${y + BEND * 0.45}, ${nextX} ${nextY - BEND * 0.45}, ${nextX} ${nextY}`;
		x = nextX;
		y = nextY;
	}
	return d;
}

/** Side roots, mostly towards the open side of the cave. */
function branches({ w, h }: Size): { d: string; width: number }[] {
	const out: { d: string; width: number }[] = [];
	for (let i = 1; i * BEND < h - 200; i++) {
		const x = rootX(i, w);
		const y = i * BEND;
		const side = i % 4 === 0 ? 1 : -1;
		const reach = w * (0.14 + 0.2 * Math.abs(wobble(i + 9)));
		const drop = 170 + 150 * Math.abs(wobble(i + 4));
		out.push({
			d: `M${x} ${y} C${x + side * 10} ${y + 70}, ${x + side * reach * 0.5} ${y + 40}, ${x + side * reach * 0.8} ${y + drop * 0.6} S${x + side * reach} ${y + drop}, ${x + side * reach * 1.04} ${y + drop + 60}`,
			width: 7,
		});
		out.push({
			d: `M${x + side * reach * 0.52} ${y + 74} C${x + side * reach * 0.5} ${y + 150}, ${x + side * reach * 0.36} ${y + 170}, ${x + side * reach * 0.38} ${y + drop + 90}`,
			width: 3.5,
		});
	}
	return out;
}

export function Roots() {
	const reduced = usePrefersReducedMotion();
	const box = useRef<HTMLDivElement>(null);
	const root = useRef<SVGPathElement>(null);
	const back = useRef<HTMLDivElement>(null);
	const ants = useRef<(HTMLSpanElement | null)[]>([]);
	const [size, setSize] = useState<Size & { from: number }>({ w: 0, h: 0, from: 0 });

	useLayoutEffect(() => {
		const el = box.current;
		if (!el) return;
		const measure = () => {
			// The foot of the trunk, wherever the tank has put it. A phone's
			// tank has no trunk, so there the root comes out of the ground.
			const foot = document.querySelector("[data-trunk]")?.getBoundingClientRect();
			const w = el.clientWidth;
			setSize({
				w,
				h: el.clientHeight,
				from: foot?.width ? foot.left - el.getBoundingClientRect().left + foot.width / 2 : rootX(0, w),
			});
		};
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(el);
		return () => watch.disconnect();
	}, []);

	useEffect(() => {
		const el = box.current;
		const path = root.current;
		if (!el || !path || !size.h) return;
		const antW = size.w < NARROW_PX ? ANT_W_NARROW : ANT_W;
		const length = path.getTotalLength();
		// The root goes steadily down, so how far along it is can be read off a
		// few hundred samples of how far down it is.
		const samples = Array.from({ length: 400 }, (_, i) => path.getPointAtLength((i / 399) * length));
		const alongAt = (y: number) => {
			const i = samples.findIndex((p) => p.y >= y);
			return ((i < 0 ? 399 : i) / 399) * length;
		};
		let raf = 0;
		const step = (now: number) => {
			const top = -el.getBoundingClientRect().top;
			if (back.current) back.current.style.transform = `translate3d(0, ${top * DRIFT}px, 0)`;
			// Only the ants in the window are real. They are spaced along the
			// whole root, and the ones that would be out of sight are not drawn.
			const from = alongAt(top - 80);
			const gap = Math.max(70, (alongAt(top + window.innerHeight + 80) - from) / (ANTS - 1));
			const spacing = Math.ceil(gap / 70) * 70;
			const walked = (now / 1000) * ANT_PACE;
			let n = Math.ceil((from - walked) / spacing);
			for (const ant of ants.current) {
				if (!ant) continue;
				const s = n * spacing + walked;
				n++;
				const shown = s > 0 && s < length - 20;
				ant.style.visibility = shown ? "visible" : "hidden";
				if (!shown) continue;
				const p = path.getPointAtLength(s);
				const q = path.getPointAtLength(s + 4);
				const turn = Math.atan2(q.y - p.y, q.x - p.x);
				// Drawn facing left. Stood on the root's near side, head down it.
				ant.style.transform =
					`translate3d(${p.x - antW / 2}px, ${p.y - antW / 4}px, 0) ` +
					`rotate(${turn + Math.PI + Math.sin(s * 0.3) * 0.06}rad) translateY(-${antW * 0.32}px)`;
			}
			raf = requestAnimationFrame(step);
		};
		if (reduced) return;
		const watch = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(raf);
			if (entry.isIntersecting) raf = requestAnimationFrame(step);
		});
		watch.observe(el);
		return () => {
			watch.disconnect();
			cancelAnimationFrame(raf);
		};
	}, [size, reduced]);

	const { w, h, from } = size;
	const antW = w < NARROW_PX ? ANT_W_NARROW : ANT_W;
	return (
		<div ref={box} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
			<div ref={back} className="cave-stones absolute inset-x-0 -top-[20vh] bottom-0" />
			{w > 0 && (
				<svg width={w} height={h} className="cave-root absolute inset-0" fill="none" stroke="currentColor" strokeLinecap="round">
					{branches(size).map((b) => (
						<path key={b.d} d={b.d} strokeWidth={b.width} />
					))}
					<path ref={root} d={rootPath(size, from)} strokeWidth={w < NARROW_PX ? 9 : 20} />
				</svg>
			)}
			{Array.from({ length: ANTS }, (_, i) => (
				<span
					key={i}
					ref={(el) => {
						ants.current[i] = el;
					}}
					className="invisible absolute left-0 top-0 block text-theme-text-secondary"
					style={{ width: antW, height: antW / 2 }}
				>
					<Plate artwork="mycocepurus" className="h-full w-full" />
				</span>
			))}
		</div>
	);
}
