// Every edge must be stated in a README. A relation nobody wrote down is not
// drawn, because a diagram reads as a claim.
// Nodes are HTML buttons over an SVG of the edges, on one shared grid, so the
// labels stay real text at real sizes.

import { memo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { bagwormQuip } from "./bagworm/Bagworm";
import { useCoarsePointer, useMediaQuery, usePrefersReducedMotion } from "./media";
import { Plate } from "./vivarium/artwork";
import { SpecimenLink } from "./SpecimenLink";
import { SPECIMENS, byId, type Specimen } from "./specimens";

type Layout = {
	w: number;
	h: number;
	nodes: Record<string, { x: number; y: number }>;
	/** The cocoon casts' box. No edge runs to it. */
	box: { x: number; y: number; w: number; h: number };
	/** How the jigsaw is cut. */
	cols: number;
	rows: number;
};

const WIDE: Layout = {
	w: 1400,
	h: 960,
	nodes: {
		"aphid-template": { x: 150, y: 110 },
		"dung-beetle-template": { x: 150, y: 330 },
		"rove-beetle": { x: 150, y: 600 },
		darter: { x: 440, y: 385 },
		firefly: { x: 700, y: 110 },
		repletes: { x: 1030, y: 110 },
		// The webhook handlers: a triangle under Firefly. fishhook-ant checks the
		// sender, mycocepurus runs it once, burying-beetle keeps the order.
		mycocepurus: { x: 700, y: 400 },
		"fishhook-ant": { x: 400, y: 650 },
		"burying-beetle": { x: 1000, y: 650 },
		lacewing: { x: 1270, y: 340 },
		antlion: { x: 1270, y: 620 },
	},
	box: { x: 700, y: 850, w: 420, h: 80 },
	cols: 4,
	rows: 3,
};

// The same web stood on end, for windows too narrow for the other one.
const UPRIGHT: Layout = {
	w: 720,
	h: 1930,
	nodes: {
		"aphid-template": { x: 360, y: 80 },
		"dung-beetle-template": { x: 150, y: 300 },
		darter: { x: 590, y: 300 },
		"rove-beetle": { x: 150, y: 560 },
		repletes: { x: 590, y: 500 },
		firefly: { x: 360, y: 740 },
		mycocepurus: { x: 360, y: 1090 },
		"fishhook-ant": { x: 130, y: 1330 },
		"burying-beetle": { x: 590, y: 1330 },
		lacewing: { x: 130, y: 1570 },
		antlion: { x: 590, y: 1570 },
	},
	box: { x: 360, y: 1800, w: 660, h: 90 },
	cols: 3,
	rows: 4,
};

const COCOONS = SPECIMENS.filter((s) => s.art === "cocoon");

type Edge = {
	from: string;
	to: string;
	/** "descends" is lineage, "hands" is a job passed to a sibling. */
	kind: "descends" | "hands";
	label: string;
};

const EDGES: Edge[] = [
	{ from: "aphid-template", to: "dung-beetle-template", kind: "descends", label: "Aphid, plus a generator" },
	{ from: "dung-beetle-template", to: "rove-beetle", kind: "descends", label: "similar, for UTCP" },
	{ from: "aphid-template", to: "darter", kind: "descends", label: "Aphid, in Dart" },
	{ from: "lacewing", to: "antlion", kind: "descends", label: "wraps a Lacewing profile" },
	{ from: "repletes", to: "firefly", kind: "hands", label: "retries" },
	{ from: "firefly", to: "repletes", kind: "hands", label: "caching" },
	{ from: "mycocepurus", to: "firefly", kind: "hands", label: "retries, single-flight" },
	{ from: "aphid-template", to: "firefly", kind: "hands", label: "its transport" },
	// From the boundaries guides of fishhook-ant and burying-beetle.
	{ from: "fishhook-ant", to: "mycocepurus", kind: "hands", label: "duplicate deliveries" },
	{ from: "fishhook-ant", to: "burying-beetle", kind: "hands", label: "out-of-order events" },
	{ from: "burying-beetle", to: "fishhook-ant", kind: "hands", label: "who sent it" },
	{ from: "burying-beetle", to: "mycocepurus", kind: "hands", label: "duplicate deliveries" },
	{ from: "fishhook-ant", to: "firefly", kind: "hands", label: "retries, timeouts" },
	{ from: "burying-beetle", to: "firefly", kind: "hands", label: "retries" },
];

// Edges stop this far short of a node's centre, so arrowheads clear the drawing.
const NODE_CLEAR = 72;
const BOW = 26;
// Edges both ways between one pair bow further, so one arrowhead does not land
// on the other's tail.
const LOOP_BOW = 40;
const LOOP_SPLIT = 16;
// The name sits under the drawing, so an edge leaving downwards or arriving
// from below has to clear the caption as well.
const CAPTION_CLEAR = 34;
const hasReverse = (e: Edge) =>
	EDGES.some((o) => o.from === e.to && o.to === e.from);

function geometry(e: Edge, { nodes }: Layout) {
	const a = nodes[e.from];
	const b = nodes[e.to];
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len = Math.hypot(dx, dy);
	const ux = dx / len;
	const uy = dy / len;
	const split = hasReverse(e) ? LOOP_SPLIT : 0;
	const leave = NODE_CLEAR + CAPTION_CLEAR * Math.max(0, uy);
	// Arriving from below at any angle has to clear the whole caption: a long
	// name like mycocepurus-smithii is wide enough to catch a diagonal too.
	const arrive = NODE_CLEAR + (uy < 0 ? CAPTION_CLEAR * 1.5 : 0);
	const sx = a.x + ux * leave - uy * split;
	const sy = a.y + uy * leave + ux * split;
	const ex = b.x - ux * arrive - uy * split;
	const ey = b.y - uy * arrive + ux * split;
	const bow = hasReverse(e) ? LOOP_BOW : BOW;
	const cx = (sx + ex) / 2 - uy * bow * 2;
	const cy = (sy + ey) / 2 + ux * bow * 2;
	const mx = ((sx + ex) / 2 + cx) / 2;
	const my = ((sy + ey) / 2 + cy) / 2;
	return { d: `M${sx} ${sy} Q${cx} ${cy} ${ex} ${ey}`, mx, my };
}

// The jigsaw. Each piece is a whole copy of the board, clipped to its own cell
// with knobs, so it carries exactly the part of the drawing it covers. It only
// falls apart when asked: the board is the one place the relations can be read.
const KNOB = 0.16; // of a cell
const GUST_MS = 650;
const DRAG_START_PX = 6;
/** How near home a piece has to be let go to click in, as a share of a cell. */
const SNAP = 0.3;
const MAX_TURN = 16; // degrees askew when it lands
const NUDGE = 40; // board units per arrow key

/** Which way an inner edge's knob points. Any fixed mix of the two will do. */
const knobSign = (i: number) => (((i * 7 + 3) % 5) % 2 === 0 ? 1 : -1);

function edgePath(x0: number, y0: number, x1: number, y1: number, ox: number, oy: number) {
	const dx = x1 - x0;
	const dy = y1 - y0;
	const ax = x0 + dx * 0.38;
	const ay = y0 + dy * 0.38;
	const bx = x0 + dx * 0.62;
	const by = y0 + dy * 0.62;
	return (
		`L${ax} ${ay} ` +
		`C${ax + ox - dx * 0.08} ${ay + oy - dy * 0.08} ${bx + ox + dx * 0.08} ${by + oy + dy * 0.08} ${bx} ${by} ` +
		`L${x1} ${y1} `
	);
}

/** The piece's outline in objectBoundingBox units, so it scales with the board. */
function piecePath(i: number, { cols, rows }: Layout) {
	const c = i % cols;
	const r = Math.floor(i / cols);
	const l = c / cols;
	const rt = (c + 1) / cols;
	const t = r / rows;
	const b = (r + 1) / rows;
	// The same knob from both sides of an edge: one piece's tab is the other's
	// hole. The board's own edge is straight.
	const across = (row: number) => (row > 0 && row < rows ? (knobSign(row * cols + c) * KNOB) / rows : 0);
	const down = (col: number) => (col > 0 && col < cols ? (knobSign(r * cols + col + 2) * KNOB) / cols : 0);
	return (
		`M${l} ${t} ` +
		edgePath(l, t, rt, t, 0, across(r)) +
		edgePath(rt, t, rt, b, down(c + 1), 0) +
		edgePath(rt, b, l, b, 0, across(r + 1)) +
		edgePath(l, b, l, t, down(c), 0) +
		"Z"
	);
}

/** How far a piece is from home, in board units, and how far askew. */
type Spot = { x: number; y: number; turn: number };
const HOME: Spot = { x: 0, y: 0, turn: 0 };

const homeOf = (i: number, { w, h, cols, rows }: Layout) => ({
	x: ((i % cols) + 0.5) * (w / cols),
	y: (Math.floor(i / cols) + 0.5) * (h / rows),
});

/** Kept inside the board, or up to `margin` either side of it, so a piece can
 *  lie anywhere on the page's width and never over the words above. */
function within(i: number, spot: Spot, layout: Layout, margin: number): Spot {
	const home = homeOf(i, layout);
	const half = layout.w / layout.cols / 2;
	const tall = layout.h / layout.rows / 2;
	const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
	return {
		x: clamp(home.x + spot.x, half - margin, layout.w - half + margin) - home.x,
		y: clamp(home.y + spot.y, tall, layout.h - tall) - home.y,
		turn: spot.turn,
	};
}

const isNear = (s: Spot, { w, h, cols, rows }: Layout) =>
	Math.hypot(s.x, s.y) < SNAP * Math.min(w / cols, h / rows);

/** Which way it still has to go, for whoever cannot see it. */
function wayHome({ x, y }: Spot): string {
	const across = Math.abs(x) >= NUDGE ? [x > 0 ? "left" : "right"] : [];
	const down = Math.abs(y) >= NUDGE ? [y > 0 ? "up" : "down"] : [];
	return [...across, ...down].join(" and ") || "right about there";
}

/** Thrown anywhere, one to a patch of ground so that they do not land in a
 *  heap, and none already home. */
function scatter(layout: Layout, margin: number): Spot[] {
	const { w, h, cols, rows } = layout;
	const pieces = cols * rows;
	const patches = [...Array(pieces).keys()];
	for (let i = pieces - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[patches[i], patches[j]] = [patches[j], patches[i]];
	}
	const spread = (w + margin * 2) / w;
	return patches.map((patch, i) => {
		const home = homeOf(i, layout);
		const to = homeOf(patch, layout);
		const loose = (cell: number) => (Math.random() - 0.5) * cell * 0.8;
		const spot = within(
			i,
			{
				x: (to.x - w / 2) * spread + w / 2 + loose(w / cols) - home.x,
				y: to.y + loose(h / rows) - home.y,
				turn: (Math.random() - 0.5) * 2 * MAX_TURN,
			},
			layout,
			margin,
		);
		const away = i % cols < cols / 2 ? 1 : -1;
		return isNear(spot, layout) ? { ...spot, x: spot.x + (away * w) / cols } : spot;
	});
}

const Board = memo(function Board({
	onOpen,
	layout,
	idSuffix = "",
}: {
	onOpen: (s: Specimen) => void;
	layout: Layout;
	idSuffix?: string;
}) {
	const { w: W, h: H, box: BOX, nodes: NODES } = layout;
	// The animal under the pointer or the focus: its own edges stay and the
	// rest fade, so one animal's relations can be read out of the tangle.
	const [on, setOn] = useState<string | null>(null);
	const faded = (e: Edge) => on !== null && e.from !== on && e.to !== on;
	return (
		<>
			<svg
				viewBox={`0 0 ${W} ${H}`}
				className="absolute inset-0 h-full w-full text-theme-comment"
				aria-hidden="true"
			>
				<defs>
					<marker
						id={`fw-arrow${idSuffix}`}
						viewBox="0 0 10 10"
						refX="8"
						refY="5"
						markerWidth="7"
						markerHeight="7"
						orient="auto-start-reverse"
					>
						<path d="M1 1 L9 5 L1 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
					</marker>
				</defs>
				{EDGES.map((e) => (
					<path
						key={e.from + e.to}
						d={geometry(e, layout).d}
						fill="none"
						stroke="currentColor"
						strokeWidth={e.kind === "descends" ? 2 : 1.5}
						strokeDasharray={e.kind === "hands" ? "6 7" : undefined}
						strokeLinecap="round"
						markerEnd={`url(#fw-arrow${idSuffix})`}
						className="transition-opacity"
						opacity={faded(e) ? 0.15 : 1}
					/>
				))}

			</svg>

			{EDGES.map((e) => {
				const { mx, my } = geometry(e, layout);
				return (
					<span
						key={`label-${e.from}-${e.to}`}
						className={
							"absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-theme-panel px-1 text-xs outline-2 outline-theme-panel sm:px-1.5 sm:text-sm transition-opacity " +
						(faded(e) ? "opacity-15 " : "") +
						(e.kind === "descends"
							? "text-theme-text-secondary"
							: "italic text-theme-text-secondary")
						}
						style={{ left: `${(mx / W) * 100}%`, top: `${(my / H) * 100}%` }}
					>
						{e.label}
					</span>
				);
			})}

			{/* Pinned by centre: at phone width the names wrap, so the box grows both ways. */}
			<div
				className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-sm border-2 border-dashed border-theme-border bg-theme-panel px-3 py-2 md:gap-2 md:px-4"
				style={{
					left: `${(BOX.x / W) * 100}%`,
					top: `${(BOX.y / H) * 100}%`,
					width: `${(BOX.w / W) * 100}%`,
					minHeight: `${(BOX.h / H) * 100}%`,
				}}
			>
				<span className="font-display text-lg text-theme-text-primary sm:text-xl">templates</span>
				<span className="flex flex-wrap justify-center gap-x-3 gap-y-1">
					{COCOONS.map((s) => (
						<SpecimenLink
							key={s.id}
							specimen={s}
							onOpen={onOpen}
							className="font-mono text-xs text-theme-text-secondary underline decoration-theme-border underline-offset-4 transition-colors hover:text-theme-text-primary hover:decoration-theme-accent"
						>
							{s.name}
						</SpecimenLink>
					))}
				</span>
			</div>

			{Object.entries(NODES).map(([id, p]) => {
				const s = byId(id);
				if (!s) return null;
				return (
					<SpecimenLink
						key={id}
						specimen={s}
						onOpen={onOpen}
						onMouseEnter={() => setOn(id)}
						onMouseLeave={() => setOn(null)}
						onFocus={() => setOn(id)}
						onBlur={() => setOn(null)}
						className="group absolute flex w-max -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-sm p-1 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-theme-accent"
						style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
					>
						<span className="flex h-10 w-full sm:h-16 items-center justify-center text-theme-text-secondary transition-colors group-hover:text-theme-accent">
							<Plate artwork={s.art} className="h-full w-16 sm:w-28" />
						</span>
						<span className="font-display text-xs leading-tight text-theme-text-primary sm:text-lg">
							{s.name}
						</span>
					</SpecimenLink>
				);
			})}
		</>
	);
});

export function FoodWeb({ onOpen }: { onOpen: (s: Specimen) => void }) {
	const layout = useMediaQuery("(max-width: 63.99rem)") ? UPRIGHT : WIDE;
	// Keyed: turning a phone round is a different board, so it starts whole.
	return <Web key={layout.cols} layout={layout} onOpen={onOpen} />;
}

function Web({ layout, onOpen }: { layout: Layout; onOpen: (s: Specimen) => void }) {
	const reduced = usePrefersReducedMotion();
	const coarse = useCoarsePointer();
	const { w, h, cols, rows } = layout;
	const pieces = [...Array(cols * rows).keys()];
	const frame = useRef<HTMLDivElement>(null);
	const wind = useRef<HTMLButtonElement>(null);
	/** Where each piece lies, or null while the board is whole. */
	const [spots, setSpots] = useState<Spot[] | null>(null);
	const [gusting, setGusting] = useState(false);
	/** Loose pieces from the bottom of the pile to the top. */
	const [pile, setPile] = useState<number[]>(pieces);
	const [held, setHeld] = useState<number | null>(null);
	/** Picked up by a tap, waiting for a second one to say where it goes. */
	const [picked, setPicked] = useState<number | null>(null);
	const [said, setSaid] = useState("");
	const grab = useRef<{ i: number; x: number; y: number; from: Spot; moved: boolean } | null>(null);

	/** A drag ends in a click on the same piece, which is not a pick. */
	const dragged = useRef(false);

	/** The page's margin beside the board, in board units. */
	const margin = () => {
		const r = frame.current?.getBoundingClientRect();
		return r ? (r.left / r.width) * w : 0;
	};
	const unit = () => w / (frame.current?.clientWidth || w);

	const knockApart = () => {
		const fall = () => {
			setGusting(false);
			setSpots(scatter(layout, margin()));
			setSaid(
				"Drag the pieces back where they go, or move them with the arrow keys.",
			);
		};
		if (reduced) {
			fall();
			return;
		}
		setGusting(true);
		window.setTimeout(fall, GUST_MS);
	};

	/** Let a piece go. Near enough to home, it clicks in. */
	const letGo = (i: number, spot: Spot) => {
		if (!spots) return;
		const next = [...spots];
		next[i] = isNear(spot, layout) ? HOME : within(i, spot, layout, margin());
		if (next.some((s) => s !== HOME)) {
			setSpots(next);
			if (next[i] === HOME) setSaid(`${next.filter((s) => s === HOME).length} of ${pieces.length} in place.`);
			return;
		}
		setSpots(null);
		setSaid("The web is whole again.");
		// Whatever had the focus went with the pieces.
		wind.current?.focus({ preventScroll: true });
		bagwormQuip(frame.current, "that's all of it back.");
	};
	const toTop = (i: number) => setPile((p) => [...p.filter((x) => x !== i), i]);

	const onDown = (i: number) => (e: PointerEvent<HTMLDivElement>) => {
		dragged.current = false;
		if (!spots || e.button !== 0) return;
		grab.current = { i, x: e.clientX, y: e.clientY, from: spots[i], moved: false };
	};
	const lift = (el: HTMLElement, pointerId: number) => {
		const g = grab.current;
		if (!g) return;
		g.moved = true;
		el.setPointerCapture(pointerId);
		toTop(g.i);
		setHeld(g.i);
		setPicked(null);
	};
	const pulled = (e: PointerEvent<HTMLDivElement>, g: NonNullable<typeof grab.current>): Spot => ({
		x: g.from.x + (e.clientX - g.x) * unit(),
		y: g.from.y + (e.clientY - g.y) * unit(),
		turn: 0,
	});
	const onMove = (e: PointerEvent<HTMLDivElement>) => {
		const g = grab.current;
		if (!g || !spots) return;
		if (!g.moved) {
			// Let go somewhere else before it counted as a drag.
			if (e.buttons === 0) grab.current = null;
			if (e.buttons === 0 || Math.hypot(e.clientX - g.x, e.clientY - g.y) < DRAG_START_PX) return;
			lift(e.currentTarget, e.pointerId);
		}
		const next = [...spots];
		next[g.i] = within(g.i, pulled(e, g), layout, margin());
		setSpots(next);
	};
	const onUp = (e: PointerEvent<HTMLDivElement>) => {
		const g = grab.current;
		grab.current = null;
		setHeld(null);
		if (!g?.moved) return;
		dragged.current = true;
		letGo(g.i, pulled(e, g));
	};
	/** The browser took the finger for a scroll: the piece never left. */
	const onCancel = () => {
		const g = grab.current;
		grab.current = null;
		setHeld(null);
		if (g?.moved) setSpots((all) => all && all.map((s, n) => (n === g.i ? g.from : s)));
	};
	// On the click and not the release: the layer that waits for the second tap
	// would otherwise be there in time to catch the end of the first.
	const onPick = (i: number) => () => {
		if (dragged.current) {
			dragged.current = false;
			return;
		}
		toTop(i);
		setPicked(i);
	};
	const onKey = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
		if ((e.key === "Enter" || e.key === " ") && spots) {
			e.preventDefault();
			letGo(i, HOME);
			return;
		}
		const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
		if (!step || !spots) return;
		e.preventDefault();
		toTop(i);
		const to = { x: spots[i].x + step[0] * NUDGE, y: spots[i].y + step[1] * NUDGE, turn: 0 };
		setSaid(`Piece ${i + 1} goes ${wayHome(to)}.`);
		letGo(i, to);
	};
	const placePicked = (e: MouseEvent<HTMLDivElement>) => {
		const r = frame.current?.getBoundingClientRect();
		if (picked === null || !r) return;
		const home = homeOf(picked, layout);
		setPicked(null);
		letGo(picked, {
			x: (e.clientX - r.left) * unit() - home.x,
			y: (e.clientY - r.top) * unit() - home.y,
			turn: 0,
		});
	};

	return (
		<>
			{/* The same facts as sentences, for screen readers. */}
			<ul className="sr-only">
				{EDGES.map((e) => (
					<li key={e.from + e.to}>
						{byId(e.from)?.name}
						{e.kind === "descends" ? " to " : ` hands ${e.label} to `}
						{byId(e.to)?.name}
						{e.kind === "descends" && `: ${e.label}`}
					</li>
				))}
			</ul>

			{/* A finger that drags a piece cannot also scroll past a board that
			    is taller than the screen, so on touch the web stays whole. */}
			{!coarse && (
				<div className="relative z-40 mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
					<button
						ref={wind}
						type="button"
						// Not disabled: that would drop the keyboard's place.
						aria-disabled={gusting || undefined}
						onClick={() => {
							if (gusting) return;
							if (!spots) {
								knockApart();
								return;
							}
							setSpots(null);
							setPicked(null);
							setSaid("");
						}}
						className="quiet-button bg-theme-panel"
					>
						{spots ? "solve it for me" : "turn it into a jigsaw"}
					</button>
					<p aria-live="polite" className="min-h-6 text-theme-text">
						{said}
					</p>
				</div>
			)}

			<div
				ref={frame}
				className={"relative mx-auto w-full max-w-[90rem]" + (gusting ? " web-gust" : "")}
				style={{ aspectRatio: `${w} / ${h}` }}
			>
				{!spots && <Board onOpen={onOpen} layout={layout} />}
				{spots && (
					<>
						{/* Where they go. */}
						<svg
							viewBox="0 0 1 1"
							preserveAspectRatio="none"
							className="absolute inset-0 h-full w-full overflow-visible text-theme-border"
							aria-hidden="true"
						>
							{pieces.map((i) => (
								<path key={i} d={piecePath(i, layout)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
							))}
							<defs>
								{pieces.map((i) => (
									<clipPath key={i} id={`fw-piece-${i}`} clipPathUnits="objectBoundingBox">
										<path d={piecePath(i, layout)} />
									</clipPath>
								))}
							</defs>
						</svg>
						{pieces.map((i) => {
							const s = spots[i];
							const done = s === HOME;
							const home = homeOf(i, layout);
							return (
								<div
									key={i}
									role="button"
									aria-label={`Piece ${i + 1}. Arrow keys move it, Enter puts it in its place.`}
									aria-disabled={done || undefined}
									tabIndex={done ? -1 : 0}
									data-lifted={held === i || picked === i || undefined}
									onPointerDown={onDown(i)}
									onPointerMove={onMove}
									onPointerUp={onUp}
									onPointerCancel={onCancel}
									onClick={onPick(i)}
									onKeyDown={onKey(i)}
									className={
										"web-piece absolute inset-0 touch-pan-y select-none bg-theme-panel outline-hidden [-webkit-touch-callout:none] " +
										(done ? "pointer-events-none " : "cursor-grab active:cursor-grabbing ") +
										(held === i ? "" : "transition-transform duration-300 ease-out motion-reduce:transition-none")
									}
									style={{
										zIndex: done ? 0 : 1 + pile.indexOf(i),
										clipPath: `url(#fw-piece-${i})`,
										transformOrigin: `${(home.x / w) * 100}% ${(home.y / h) * 100}%`,
										transform: `translate(${(s.x / w) * 100}%, ${(s.y / h) * 100}%) rotate(${picked === i ? 0 : s.turn}deg)`,
									}}
								>
									<div inert className="absolute inset-0">
										<Board onOpen={onOpen} layout={layout} idSuffix={`-${i}`} />
									</div>
									<svg viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
										<path
											d={piecePath(i, layout)}
											fill="none"
											stroke="currentColor"
											strokeWidth={done ? 1 : 4}
											vectorEffect="non-scaling-stroke"
											className="web-cut"
										/>
									</svg>
								</div>
							);
						})}
						{picked !== null && (
							// Takes the second tap wherever it lands, on another piece
							// or on bare ground.
							<div onClick={placePicked} className="absolute inset-y-0 -inset-x-[6vw] z-30 cursor-grabbing" />
						)}
					</>
				)}
			</div>
		</>
	);
}
