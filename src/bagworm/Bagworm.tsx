import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { useDialog } from "../dialog";
import { useCoarsePointer, usePrefersReducedMotion } from "../media";
import { SIMPLE_PATH, rememberView } from "../view";
import { GateStage, Spotlight } from "./GateStage";

// Ported from grml's lab. The cold open says what the site is, and offers the
// simple version of it to whoever would rather have that.
//
// All frames share the same width and are registered on the can's base, so
// bottom-centre alignment keeps the animation stable across swaps.

type Frame =
	| "can"
	| "front"
	| "hi"
	| "talk"
	| "leanL"
	| "leanR"
	| "flopL"
	| "flopR"
	| "dizzy1"
	| "dizzy2";

const FRAME_SRC: Record<Frame, string> = {
	can: "/mascot/can.webp",
	front: "/mascot/bagworm_front.webp",
	hi: "/mascot/bagworm_front_hi.webp",
	talk: "/mascot/bagworm_front_excited_talk.webp",
	leanL: "/mascot/bagworm_lean_left.webp",
	leanR: "/mascot/bagworm_lean_right.webp",
	flopL: "/mascot/bagworm_left.webp",
	flopR: "/mascot/bagworm_right.webp",
	dizzy1: "/mascot/bagworm_dizzy.webp",
	dizzy2: "/mascot/bagworm_dizzy2.webp",
};

// Tallest frame is dizzy (800x1029); reserve that box so swaps never reflow.
const FRAME_ASPECT = 800 / 1029;

// Custom event other components use to summon Bagworm for a specific
// remark (e.g. a hovered/tapped project card). See bagwormQuip() below.
const QUIP_EVENT = "bagworm:quip";

/** Ask Bagworm to say `line`, or without one to stop talking. No-op if he's
 * mid drag/drop or dizzy. Same guard as section-following. */
export function bagwormQuip(anchor: HTMLElement | null, line?: string) {
	if (!anchor) return;
	window.dispatchEvent(
		new CustomEvent(QUIP_EVENT, { detail: { anchor, line } }),
	);
}

const LINES = {
	hi: "oh! hi!",
	enter: "go on then, have a poke around!",
	impatient: "...still there?",
	dizzy: "w-woah...",
};

// What the site is comes first: plenty of people go in after one line.
const INTRO: ReactNode[] = [
	<>
		i&apos;m baggie, and this is{" "}
		<span className="font-display text-xl font-semibold text-theme-accent">Smiduweorc</span>. we make tools for
		programmers, most of them named after an animal that does something similar.
	</>,
	"i'm a bagworm: a caterpillar that builds its own house out of twigs and leaves. i found a can. the animals live in there. mind the glass.",
];
const INTRO_BEAT_MS = 9000;
const IMPATIENT_MS = 15_000;

// A phone's accelerometer is the closest thing touch has to a cursor: it is
// continuous, and it says which way you are leaning. iOS 13+ only hands it
// over from inside a user gesture, so the gate's choice tap does the asking
// (grml's call, 2026-07-25). Tilt is a garnish; everything works without it.

const TILT_EVENT = "bagworm:tilt";
let tiltAllowed = false;

type OrientationCtor = typeof DeviceOrientationEvent & {
	requestPermission?: () => Promise<string>;
};

function markTiltAllowed() {
	if (tiltAllowed) return;
	tiltAllowed = true;
	window.dispatchEvent(new CustomEvent(TILT_EVENT));
}

/** Ask for orientation access from inside a user gesture. Silently gives up
 * where the API is missing or the visitor declines. */
function requestTiltAccess() {
	if (typeof window === "undefined" || tiltAllowed) return;
	if (!window.matchMedia("(pointer: coarse)").matches) return;
	if (!("DeviceOrientationEvent" in window)) return;
	const ctor = window.DeviceOrientationEvent as OrientationCtor;
	if (typeof ctor.requestPermission !== "function") {
		markTiltAllowed(); // no permission gate on this browser
		return;
	}
	ctor.requestPermission().then(
		(state) => {
			if (state === "granted") markTiltAllowed();
		},
		() => {},
	);
}

function useTimers() {
	const ids = useRef<{ t: number[]; i: number[]; r: number[] }>({
		t: [],
		i: [],
		r: [],
	});
	useEffect(() => {
		const current = ids.current;
		return () => {
			current.t.forEach(clearTimeout);
			current.i.forEach(clearInterval);
			current.r.forEach(cancelAnimationFrame);
		};
	}, []);
	return useRef({
		later(fn: () => void, ms: number) {
			const id = window.setTimeout(fn, ms);
			ids.current.t.push(id);
			return id;
		},
		every(fn: () => void, ms: number) {
			const id = window.setInterval(fn, ms);
			ids.current.i.push(id);
			return id;
		},
		frame(fn: FrameRequestCallback) {
			const id = requestAnimationFrame(fn);
			ids.current.r.push(id);
			return id;
		},
	}).current;
}

function usePreloadFrames() {
	useEffect(() => {
		Object.values(FRAME_SRC).forEach((src) => {
			const img = new Image();
			img.src = src;
		});
	}, []);
}

function Bubble({
	children,
	className = "",
	tail = "down",
}: {
	children: ReactNode;
	className?: string;
	tail?: "down" | "up";
}) {
	return (
		<div
			className={
				"bw-bubble font-hand relative rounded-2xl border border-theme-border bg-theme-panel px-4 py-3 text-sm leading-relaxed text-theme-text shadow-xl w-fit max-w-md text-center " +
				className
			}
		>
			{children}
			<span
				aria-hidden="true"
				className={
					"absolute left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-theme-panel " +
					(tail === "down"
						? "-bottom-[7px] border-b border-r border-theme-border"
						: "-top-[7px] border-t border-l border-theme-border")
				}
			/>
		</div>
	);
}

function EnterButton({
	label,
	onEnter,
	onHover,
}: {
	label: string;
	onEnter: () => void;
	onHover: (leaning: boolean) => void;
}) {
	// Touch has no hover, but it does have a press phase: the finger is down
	// on a button for a moment before the tap commits. That is the same
	// "considering it" beat a cursor hover gives, so lean on it too.
	const consider = {
		onMouseEnter: () => onHover(true),
		onMouseLeave: () => onHover(false),
		onFocus: () => onHover(true),
		onBlur: () => onHover(false),
		onPointerDown: () => onHover(true),
		onPointerUp: () => onHover(false),
		onPointerCancel: () => onHover(false),
	};
	return (
		<div className="mt-3 flex justify-center">
			<button
				{...consider}
				onClick={onEnter}
				className="min-h-11 rounded-lg border border-theme-accent bg-theme-panel px-4 py-2 text-sm font-medium text-theme-text-primary transition-colors hover:bg-theme-accent hover:text-theme-bg focus-visible:bg-theme-accent focus-visible:text-theme-bg"
			>
				{label}
			</button>
		</div>
	);
}

function WormImage({
	frame,
	boing,
	bob,
	imgRef,
	onPointerDown,
	interactive,
}: {
	frame: Frame;
	boing: boolean;
	bob: boolean;
	imgRef?: React.RefObject<HTMLImageElement | null>;
	onPointerDown?: (e: React.PointerEvent<HTMLImageElement>) => void;
	interactive?: boolean;
}) {
	return (
		<div
			className={"relative w-full " + (bob ? "bw-bob" : "")}
			style={{ aspectRatio: FRAME_ASPECT }}
		>
			<img
				ref={imgRef}
				src={FRAME_SRC[frame]}
				alt=""
				draggable={false}
				onPointerDown={onPointerDown}
				className={
					"mascot pointer-events-auto absolute inset-x-0 bottom-0 w-full select-none " +
					(boing ? "bw-boing " : "") +
					(interactive ? "cursor-grab touch-none" : "")
				}
			/>
		</div>
	);
}


export function BagwormGate({ onDone }: { onDone: () => void }) {
	const reduced = usePrefersReducedMotion();
	const timers = useTimers();
	usePreloadFrames();

	const [frame, setFrame] = useState<Frame>(reduced ? "front" : "can");
	const [stage, setStage] = useState<"enter" | "ask" | "react" | "leave">(
		"enter",
	);
	const [line, setLine] = useState<ReactNode>(reduced ? LINES.hi : null);
	/** Which INTRO line is up, once the introduction has started. */
	const [step, setStep] = useState<number | null>(null);
	const [boing, setBoing] = useState(false);
	const [fading, setFading] = useState(false);
	const [lit, setLit] = useState(false);
	const box = useRef<HTMLDivElement>(null);
	const wormRef = useRef<HTMLDivElement>(null);
	const answered = useRef(false);
	const impatientTimer = useRef<number | null>(null);
	const swayInterval = useRef<number | null>(null);

	const stopImpatience = useCallback(() => {
		if (impatientTimer.current !== null) clearTimeout(impatientTimer.current);
		if (swayInterval.current !== null) clearInterval(swayInterval.current);
		impatientTimer.current = null;
		swayInterval.current = null;
	}, []);

	const armImpatience = useCallback(() => {
		if (reduced) return;
		stopImpatience();
		impatientTimer.current = timers.later(() => {
			if (answered.current) return;
			// Under what he said before, which may still be being read.
			setLine(
				<span className="flex flex-col gap-2">
					<span>{INTRO[INTRO.length - 1]}</span>
					<span>{LINES.impatient}</span>
				</span>,
			);
			let left = true;
			setFrame("leanL");
			swayInterval.current = timers.every(() => {
				left = !left;
				setFrame(left ? "leanL" : "leanR");
			}, 900);
		}, IMPATIENT_MS);
	}, [reduced, stopImpatience, timers]);

	// The cold open, frame by frame.
	useEffect(() => {
		if (reduced) {
			// No talking in turns without motion: the whole introduction at
			// once, so nobody has to wait for it.
			timers.later(() => {
				if (!answered.current) setFrame("hi");
			}, 300);
			timers.later(() => {
				if (answered.current) return;
				setStage("ask");
				setFrame("talk");
				setLine(
					<span className="flex flex-col gap-2">
						{INTRO.map((l, i) => (
							<span key={i}>{l}</span>
						))}
					</span>,
				);
			}, 1200);
			return;
		}
		timers.later(() => {
			if (answered.current) return;
			setFrame("front");
			setBoing(true);
			setLit(true);
		}, 550);
		timers.later(() => setBoing(false), 1150);
		timers.later(() => {
			if (answered.current) return;
			setFrame("hi");
			setLine(LINES.hi);
		}, 750);
		timers.later(() => {
			if (answered.current) return;
			setStage("ask");
			setFrame("talk");
			setStep(0);
		}, 1600);
	}, []);

	// One line at a time. The first moves on by itself once it has had time to
	// be read, and the way in is there from the start.
	useEffect(() => {
		if (step === null || reduced) return;
		setLine(INTRO[step]);
		// What Baggie does while each line is up; GateStage does the rest.
		const moves: [number, Frame][] =
			step === 0
				? [[0, "talk"], [500, "leanL"], [1100, "leanR"], [1700, "talk"]]
				: [[0, "hi"], [900, "talk"]];
		const ids = moves.map(([at, move]) =>
			window.setTimeout(() => {
				if (!answered.current) setFrame(move);
			}, at),
		);
		const clear = () => ids.forEach(clearTimeout);
		if (step === INTRO.length - 1) {
			armImpatience();
			return clear;
		}
		const id = window.setTimeout(
			() => setStep((s) => (s === null ? s : s + 1)),
			INTRO_BEAT_MS,
		);
		return () => {
			clear();
			clearTimeout(id);
		};
	}, [step, reduced, armImpatience]);

	const onHover = useCallback(
		(leaning: boolean) => {
			if (answered.current || stage !== "ask") return;
			stopImpatience();
			setFrame(leaning ? "leanR" : "talk");
			if (!leaning) armImpatience();
		},
		[stage, stopImpatience, armImpatience],
	);

	const enter = useCallback(() => {
		if (answered.current) return;
		answered.current = true;
		// Must happen inside the tap itself; iOS grants motion access
		// from a user gesture or not at all.
		requestTiltAccess();
		stopImpatience();
		setStage("react");
		setFrame("talk");
		setLine(LINES.enter);
		timers.later(() => {
			setStage("leave");
			setFrame("can");
			setLine(null);
		}, 700);
		timers.later(() => setFading(true), 900);
		timers.later(onDone, 1400);
	}, [onDone, stopImpatience, timers]);

	useDialog(true, box, enter);

	return (
		<div
			ref={box}
			role="dialog"
			aria-modal="true"
			aria-label="Welcome to the Smiduweorc vivarium"
			className={
				"fixed inset-0 z-[60] bg-theme-bg transition-opacity duration-500 " +
				(fading ? "pointer-events-none opacity-0" : "opacity-100")
			}
		>
			{!reduced && (
				<Spotlight
					anchor={wormRef}
					lit={lit}
					step={step}
					open={stage === "react" || stage === "leave"}
				/>
			)}
			<button type="button" onClick={onDone} className="quiet-button absolute right-3 top-3 z-30 bg-theme-bg sm:right-5 sm:top-4">
				skip
			</button>
			{/* Centred inside a min-h-full wrapper, so on a short window the
			    first line is scrolled to rather than cut off. */}
			<div className="absolute inset-0 z-20 overflow-y-auto">
				<div className="flex min-h-full flex-col items-center justify-center px-6 py-16">
					<div ref={wormRef} className="flex w-full max-w-sm flex-col items-center">
						<div aria-live="polite" className="relative z-20 mb-4 min-h-[7.5rem] w-full max-w-xs">
							{line && (
								<Bubble className="mx-auto text-center">
									<span>{line}</span>
									{stage === "ask" && (
										<>
											<EnterButton label="let me in" onEnter={enter} onHover={onHover} />
											<a
												href={SIMPLE_PATH}
												onClick={() => rememberView("simple")}
												className="mt-1 inline-flex min-h-11 items-center underline decoration-theme-comment underline-offset-4 hover:text-theme-accent"
											>
												or just show me the list
											</a>
										</>
									)}
								</Bubble>
							)}
						</div>
						<div className={"relative w-32 " + (reduced ? "" : "bw-slide-in")}>
							{!reduced && <GateStage step={step} packing={stage === "react" || stage === "leave"} />}
							<WormImage
								frame={frame}
								boing={boing}
								bob={
									!reduced &&
									!boing &&
									(frame === "front" || frame === "talk") &&
									stage !== "leave"
								}
							/>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}


type ParkedMode = "popped" | "napping" | "dizzy";

type Pos = { x: number; y: number };

// Drag/idle tuning.
const DRAG_FLOP_AT = 6; // px of horizontal travel before he flops that way
const NAP_AFTER_MS = 9000;
/** How long a line stays up. Slow readers manage about two words a second. */
const lineMs = (line: string) => Math.max(5000, 2000 + line.split(" ").length * 500);
/** Where a phone has no room for him beside what is on the screen. */
const NO_ROOM = "#talking, #food-web";
const WAKE_DISTANCE_PX = 140;
const WAKE_SCROLL_PX = 80; // scrolling this far wakes him where there's no cursor
const TILT_LEAN_DEG = 20; // tilt past this and he leans with the phone
const TILT_REST_DEG = 10; // back inside this and he straightens up
const SHAKE_SWING_DEG = 150; // total wobble within SHAKE_WINDOW_MS to go dizzy
const SHAKE_WINDOW_MS = 600;
const EDGE_MARGIN = 12; // gap kept from the screen edges when parked
const DROP_PX = 28; // how far he falls when you let go
const SECTION_GRACE_MS = 11000; // pause section-following this long after a drag
const SCROLL_SETTLE_MS = 260; // he only moves once scrolling has stopped
const BUBBLE_CLEARANCE_PX = 170; // room the speech bubble needs above him

export function BagwormParked({
	sceneKey,
	hint,
}: {
	sceneKey: string;
	/** Something useful to say when he is poked. */
	hint: () => string;
}) {
	const reduced = usePrefersReducedMotion();
	const coarse = useCoarsePointer();
	const timers = useTimers();
	usePreloadFrames();

	const [mode, setMode] = useState<ParkedMode>("popped");
	const [frame, setFrame] = useState<Frame>("front");
	const [line, setLine] = useState<string | null>(null);
	const [boing, setBoing] = useState(false);
	const [idleEpoch, setIdleEpoch] = useState(0);

	const rootRef = useRef<HTMLDivElement>(null);
	const imgRef = useRef<HTMLImageElement>(null);
	const modeRef = useRef(mode);
	modeRef.current = mode;

	// The can lives at an absolute (left, top). We drive the element's style
	// directly (like a game object) so drags don't thrash React state.
	const posRef = useRef<Pos>({ x: EDGE_MARGIN, y: 0 });
	const draggedAt = useRef(0); // timestamp of the last manual drag

	const wormSize = useCallback(() => {
		const el = rootRef.current;
		// Fallbacks match the smaller box below, at the tallest frame's aspect.
		return { w: el?.offsetWidth ?? 64, h: el?.offsetHeight ?? 82 };
	}, []);

	const clamp = useCallback(
		(x: number, y: number): Pos => {
			const { w, h } = wormSize();
			const left = Math.max(8, Math.min(window.innerWidth - w - 8, x));
			// The buttons in the corner are drawn over him, so there he stands
			// on top of them.
			const tools = document.querySelector(".corner-tools")?.getBoundingClientRect();
			const floor = tools && left + w > tools.left ? tools.top : window.innerHeight;
			return { x: left, y: Math.max(EDGE_MARGIN, Math.min(floor - h - 8, y)) };
		},
		[wormSize],
	);

	const applyPos = useCallback((animate: boolean) => {
		const el = rootRef.current;
		if (!el) return;
		el.style.transition = animate
			? "left 0.7s cubic-bezier(0.22, 1, 0.36, 1), top 0.7s cubic-bezier(0.22, 1, 0.36, 1)"
			: "none";
		el.style.left = `${posRef.current.x}px`;
		el.style.top = `${posRef.current.y}px`;
	}, []);

	// Where he stands: always the same perch, bottom-right, above the
	// settings button. Standing beside headings put him on top of
	// whatever sat next to them (the tagline, the intro on a phone), so he
	// stays out of the reading column and only his bubble ever reaches in.
	const standBeside = useCallback(
		(): Pos => {
			const { w, h } = wormSize();
			const tools =
				document.querySelector(".corner-tools") ?? document.querySelector("nav[aria-label=Page]");
			const floor =
				(tools?.getBoundingClientRect().top ?? window.innerHeight) - 8;
			return clamp(window.innerWidth - w - (window.innerWidth < 640 ? 4 : 24), floor - h);
		},
		[clamp, wormSize],
	);

	useLayoutEffect(() => {
		posRef.current = standBeside();
		applyPos(false);
	}, [applyPos, standBeside]);

	useEffect(() => {
		const onResize = () => {
			posRef.current = standBeside();
			applyPos(false);
		};
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, [applyPos, standBeside]);

	const doBoing = useCallback(() => {
		if (reduced) return;
		setBoing(true);
		timers.later(() => setBoing(false), 600);
	}, [reduced, timers]);

	const setWormLean = useCallback((deg: number) => {
		if (imgRef.current) {
			imgRef.current.style.transform = deg ? `rotate(${deg}deg)` : "";
		}
	}, []);

	const settling = useRef(false);

	// A speech line's own auto-clear timeout, so a later line (a fresh
	// hover, a new section) always cancels whatever stale timer was still
	// pending from the previous one. Otherwise an old timer can fire
	// after a newer line replaced it and cut the new one short.
	const speechClearRef = useRef<number | null>(null);
	const clearPendingSpeech = useCallback(() => {
		if (speechClearRef.current !== null) {
			clearTimeout(speechClearRef.current);
			speechClearRef.current = null;
		}
	}, []);

	const backToFront = useCallback(() => {
		clearPendingSpeech();
		tiltFrame.current = null;
		setWormLean(0);
		setFrame("front");
		setMode("popped");
		setLine(null);
		setIdleEpoch((n) => n + 1);
	}, [clearPendingSpeech, setWormLean]);

	const goDizzy = useCallback(() => {
		setWormLean(0);
		setMode("dizzy");
		setLine(LINES.dizzy);
		let first = true;
		setFrame("dizzy1");
		const spin = timers.every(() => {
			first = !first;
			setFrame(first ? "dizzy1" : "dizzy2");
		}, 160);
		timers.later(() => {
			clearInterval(spin);
			timers.later(backToFront, 350);
		}, 1900);
	}, [backToFront, setWormLean, timers]);

	useEffect(() => {
		if (reduced || mode !== "popped") return;
		const nap = timers.later(() => {
			// never doze off mid-drag or while landing from one
			if (draggingRef.current || settling.current) return;
			setFrame("can");
			setMode("napping");
		}, NAP_AFTER_MS);
		let leaning = false;
		const lean = timers.every(() => {
			if (draggingRef.current || settling.current) return;
			// tilt is driving which way he leans; don't fight it on a timer
			if (tiltActive.current) return;
			leaning = !leaning;
			if (!leaning) {
				setFrame("front");
				return;
			}
			const { w } = wormSize();
			const centreX = posRef.current.x + w / 2;
			setFrame(centreX < window.innerWidth / 2 ? "leanR" : "leanL");
		}, 3800);
		return () => {
			clearTimeout(nap);
			clearInterval(lean);
		};
	}, [reduced, mode, idleEpoch, timers, wormSize]);

	// Wake from nap when the cursor comes near, or, with no cursor to come
	// near with, when the page starts moving again. Scrolling is the only
	// ambient "someone is still here" signal touch gives us.
	useEffect(() => {
		if (mode !== "napping") return;
		const wake = () => {
			doBoing();
			backToFront();
		};
		const onMove = (e: MouseEvent) => {
			const el = rootRef.current;
			if (!el) return;
			const r = el.getBoundingClientRect();
			const cx = r.left + r.width / 2;
			const cy = r.top + r.height / 2;
			if (Math.hypot(e.clientX - cx, e.clientY - cy) < WAKE_DISTANCE_PX) {
				wake();
			}
		};
		let travelled = 0;
		let lastY = window.scrollY;
		const onScroll = () => {
			travelled += Math.abs(window.scrollY - lastY);
			lastY = window.scrollY;
			if (travelled >= WAKE_SCROLL_PX) wake();
		};
		document.addEventListener("mousemove", onMove);
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			document.removeEventListener("mousemove", onMove);
			window.removeEventListener("scroll", onScroll);
		};
	}, [mode, backToFront, doBoing]);

	// Says what the section you settled on is tagged with (data-bagworm-line).

	const speakAt = useCallback(
		(_anchor: HTMLElement | null, line?: string) => {
			if (
				draggingRef.current ||
				settling.current ||
				modeRef.current === "dizzy"
			) {
				return;
			}
			posRef.current = standBeside();
			applyPos(true);
			// A phone has no spare room for a bubble: it always lands on the
			// text being read. There he only reacts to being poked.
			if (window.innerWidth < 640) line = undefined;
			// Awake, and done with whatever he was saying about somewhere else.
			backToFront();
			doBoing();
			clearPendingSpeech();
			if (line) {
				setWormLean(0);
				setFrame("talk");
				setLine(line);
				speechClearRef.current = timers.later(() => {
					speechClearRef.current = null;
					if (modeRef.current === "popped") backToFront();
				}, lineMs(line));
			}
		},
		[
			standBeside,
			applyPos,
			backToFront,
			doBoing,
			setWormLean,
			timers,
			clearPendingSpeech,
		],
	);

	const moveToSection = useCallback(
		(section: HTMLElement | null) => {
			const heading = section?.querySelector<HTMLElement>("h1, h2") ?? section;
			// A section's line is about what is in front of you, so it waits
			// until the heading is actually on screen.
			const r = heading?.getBoundingClientRect();
			const visible = !!r && r.top >= 0 && r.bottom <= window.innerHeight;
			speakAt(heading, visible ? section?.dataset.bagwormLine : undefined);
		},
		[speakAt],
	);

	// Finds whichever tagged section the reading line (35% down the viewport)
	// currently sits in, or none while that is still the tank.
	const activeSection = useCallback((): {
		index: number;
		el: HTMLElement | null;
	} => {
		const list = Array.from(
			document.querySelectorAll<HTMLElement>("main section[data-bagworm-line]"),
		);
		// The last section is too short to reach the line.
		const end = document.documentElement.scrollHeight - window.innerHeight;
		const index =
			window.scrollY >= end - 2
				? list.length - 1
				: list.map((s) => s.getBoundingClientRect().top <= window.innerHeight * 0.35).lastIndexOf(true);
		return { index, el: list[index] ?? null };
	}, []);

	const lastActiveRef = useRef(-1);

	useEffect(() => {
		if (reduced) return;
		lastActiveRef.current = activeSection().index;
		let idle: number | undefined;
		const onSettled = () => {
			idle = undefined;
			const { index, el } = activeSection();
			const movedSection = index !== lastActiveRef.current;
			lastActiveRef.current = index;
			if (Date.now() - draggedAt.current < SECTION_GRACE_MS) return;
			if (movedSection) moveToSection(el);
		};
		const onScroll = () => {
			if (idle !== undefined) clearTimeout(idle);
			idle = window.setTimeout(onSettled, SCROLL_SETTLE_MS);
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			if (idle !== undefined) clearTimeout(idle);
		};
	}, [reduced, moveToSection, activeSection]);

	// A card opening or closing changes what is in front of the visitor without
	// a scroll event, so what is under him is read again.
	useEffect(() => {
		if (reduced) return;
		const { index, el } = activeSection();
		lastActiveRef.current = index;
		moveToSection(el);
		// sceneKey is the only intended trigger.
	}, [sceneKey, reduced, activeSection, moveToSection]);

	// Other components summon him with bagwormQuip(), e.g. when a card opens.
	useEffect(() => {
		if (reduced) return;
		const onQuip = (e: Event) => {
			const detail = (e as CustomEvent<{ anchor: HTMLElement; line?: string }>)
				.detail;
			if (!detail?.anchor) return;
			speakAt(detail.anchor, detail.line);
		};
		window.addEventListener(QUIP_EVENT, onQuip);
		return () => window.removeEventListener(QUIP_EVENT, onQuip);
	}, [reduced, speakAt]);

	// Granted or refused at the gate. He leans with the device, and a good shake makes him
	// as dizzy as being flung does.
	const tiltActive = useRef(false);
	const tiltFrame = useRef<Frame | null>(null);

	const [tiltOn, setTiltOn] = useState(tiltAllowed);
	useEffect(() => {
		if (tiltOn) return;
		const onAllowed = () => setTiltOn(true);
		window.addEventListener(TILT_EVENT, onAllowed);
		return () => window.removeEventListener(TILT_EVENT, onAllowed);
	}, [tiltOn]);

	useEffect(() => {
		if (reduced || !coarse || !tiltOn) return;
		let last: number | null = null;
		let swing = 0;
		let windowStart = 0;
		let shakenAt = 0;
		const onTilt = (e: DeviceOrientationEvent) => {
			const g = e.gamma;
			if (g === null || g === undefined) return;
			tiltActive.current = true;

			// wobble adds up; enough of it in a short window is a shake
			const now = Date.now();
			if (now - windowStart > SHAKE_WINDOW_MS) {
				windowStart = now;
				swing = 0;
			}
			if (last !== null) swing += Math.abs(g - last);
			last = g;
			if (
				swing > SHAKE_SWING_DEG &&
				now - shakenAt > 3000 &&
				modeRef.current === "popped" &&
				!draggingRef.current &&
				!settling.current
			) {
				shakenAt = now;
				swing = 0;
				tiltFrame.current = null;
				goDizzy();
				return;
			}

			// leaning is cosmetic, so it never interrupts a line or a drag
			if (
				modeRef.current !== "popped" ||
				draggingRef.current ||
				settling.current ||
				speechClearRef.current !== null
			) {
				return;
			}
			const abs = Math.abs(g);
			// dead band between the two thresholds so he doesn't flicker
			let want: Frame | null = null;
			if (abs > TILT_LEAN_DEG) want = g > 0 ? "leanR" : "leanL";
			else if (abs < TILT_REST_DEG) want = "front";
			if (want && want !== tiltFrame.current) {
				tiltFrame.current = want;
				setFrame(want);
			}
		};
		window.addEventListener("deviceorientation", onTilt);
		return () => {
			tiltActive.current = false;
			window.removeEventListener("deviceorientation", onTilt);
		};
	}, [reduced, coarse, tiltOn, goDizzy]);

	const poke = useCallback(() => {
		if (modeRef.current === "dizzy") return;
		const says = hint();
		clearPendingSpeech();
		setWormLean(0);
		doBoing();
		setMode("popped");
		setFrame("talk");
		setLine(says);
		speechClearRef.current = timers.later(() => {
			speechClearRef.current = null;
			if (modeRef.current === "popped") backToFront();
		}, lineMs(says));
	}, [hint, backToFront, clearPendingSpeech, doBoing, setWormLean, timers]);

	const suppressClick = useRef(false);
	const draggingRef = useRef(false);
	const dragRef = useRef<{
		pointerId: number;
		offX: number;
		offY: number;
		startX: number;
		startY: number;
		lastX: number;
		moved: boolean;
	} | null>(null);
	const endDragListeners = useRef<(() => void) | null>(null);

	// Let go: a short gravity drop with a tiny bounce, then he goes dizzy.
	const dropAndDizzy = useCallback(() => {
		settling.current = true;
		setWormLean(0);
		setFrame("front");
		const floor = clamp(posRef.current.x, posRef.current.y + DROP_PX).y;
		let y = posRef.current.y;
		let vel = 0;
		let last = performance.now();
		const step = (now: number) => {
			const dt = Math.min((now - last) / 1000, 0.03);
			last = now;
			vel += 2600 * dt;
			y += vel * dt;
			if (y >= floor) {
				y = floor;
				vel = -vel * 0.32;
				if (Math.abs(vel) < 70) {
					posRef.current = { x: posRef.current.x, y: floor };
					applyPos(false);
					settling.current = false;
					goDizzy();
					return;
				}
			}
			posRef.current = { x: posRef.current.x, y };
			applyPos(false);
			timers.frame(step);
		};
		timers.frame(step);
	}, [applyPos, clamp, goDizzy, setWormLean, timers]);

	const onPointerDown = useCallback(
		(e: React.PointerEvent<HTMLImageElement>) => {
			if (reduced || modeRef.current !== "popped" || settling.current) return;
			e.preventDefault();
			const img = imgRef.current;
			const root = rootRef.current;
			if (!img || !root) return;
			img.setPointerCapture(e.pointerId);
			draggingRef.current = true;
			dragRef.current = {
				pointerId: e.pointerId,
				offX: e.clientX - posRef.current.x,
				offY: e.clientY - posRef.current.y,
				startX: e.clientX,
				startY: e.clientY,
				lastX: e.clientX,
				moved: false,
			};
			img.style.cursor = "grabbing";

			const onMove = (ev: PointerEvent) => {
				const d = dragRef.current;
				if (!d || ev.pointerId !== d.pointerId) return;
				posRef.current = clamp(ev.clientX - d.offX, ev.clientY - d.offY);
				applyPos(false);
				const delta = ev.clientX - d.lastX;
				d.lastX = ev.clientX;
				if (Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY) > 4) {
					d.moved = true;
				}
				if (delta < -DRAG_FLOP_AT) setFrame("flopL");
				else if (delta > DRAG_FLOP_AT) setFrame("flopR");
				else setFrame("front");
				setWormLean(Math.max(-14, Math.min(14, delta * 1.4)));
			};

			const onUp = (ev: PointerEvent) => {
				const d = dragRef.current;
				if (!d || ev.pointerId !== d.pointerId) return;
				const moved = d.moved;
				cleanup();
				if (!moved) {
					poke();
					return;
				}
				draggedAt.current = Date.now();
				dropAndDizzy();
			};

			const cleanup = () => {
				suppressClick.current = true;
				draggingRef.current = false;
				dragRef.current = null;
				if (imgRef.current) imgRef.current.style.cursor = "";
				document.removeEventListener("pointermove", onMove);
				document.removeEventListener("pointerup", onUp);
				document.removeEventListener("pointercancel", onUp);
				endDragListeners.current = null;
			};
			endDragListeners.current = cleanup;
			document.addEventListener("pointermove", onMove);
			document.addEventListener("pointerup", onUp);
			document.addEventListener("pointercancel", onUp);
		},
		[reduced, clamp, applyPos, setWormLean, poke, dropAndDizzy],
	);

	useEffect(() => () => endDragListeners.current?.(), []);

	// On a phone he would stand on the words, so he steps aside while somebody
	// reads down the page, and wherever there is something to watch or drag.
	const [away, setAway] = useState(false);
	useEffect(() => {
		let last = window.scrollY;
		const onScroll = () => {
			const y = window.scrollY;
			if (Math.abs(y - last) < 8) return;
			const middle = window.innerHeight / 2;
			const busy = [...document.querySelectorAll(NO_ROOM)].some((el) => {
				const r = el.getBoundingClientRect();
				return r.top < middle && r.bottom > middle;
			});
			setAway(busy || (y > last && y > 200));
			last = y;
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	const napping = mode === "napping";
	const anchorRight =
		typeof window !== "undefined" &&
		posRef.current.x + wormSize().w / 2 > window.innerWidth / 2;
	// Near the top of the page (worst for the wordmark, the first
	// heading), there isn't room above him for the bubble, so drop it below
	// instead of letting it run up under the header.
	const bubbleBelow =
		typeof window !== "undefined" && posRef.current.y < BUBBLE_CLEARANCE_PX;

	return (
		<div
			ref={rootRef}
			className="fixed z-40 w-16 max-sm:data-[away]:invisible sm:w-24"
			data-away={away || undefined}
			data-testid="bagworm-parked"
		>
			{line && (
				<div
					className={
						"absolute w-48 max-w-[70vw] " +
						(bubbleBelow ? "top-full mt-2 " : "bottom-full mb-2 ") +
						(anchorRight ? "right-0" : "left-0")
					}
				>
					<Bubble
						className={anchorRight ? "ml-auto" : ""}
						tail={bubbleBelow ? "up" : "down"}
					>
						<span>{line}</span>
					</Bubble>
				</div>
			)}
			{napping && (
				<div
					aria-hidden="true"
					className="bw-zzz pointer-events-none absolute -top-1 left-2/3 text-xs font-semibold text-theme-comment"
				>
					<span>z</span>
					<span className="ml-0.5">z</span>
					<span className="ml-0.5">z</span>
				</div>
			)}
			{/* The frame box is sized for the tallest sprite (dizzy), so most of
			    the time there is dead space above him. The button gives that
			    space up: keyboard activation still works, but taps only count
			    on the sprite itself, so he stops swallowing taps meant for the
			    page underneath. */}
			<button
				type="button"
				aria-label="Baggie the bagworm. Ask him for a hint."
				onClick={() => {
					if (suppressClick.current) {
						suppressClick.current = false;
						return;
					}
					// keyboard activation, reduced-motion clicks, and clicks
					// while napping land here
					poke();
				}}
				className="pointer-events-none block w-full rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-theme-accent"
			>
				<WormImage
					frame={frame}
					boing={boing}
					bob={!reduced && mode === "popped" && !settling.current}
					imgRef={imgRef}
					onPointerDown={onPointerDown}
					interactive={!reduced && mode === "popped"}
				/>
			</button>
		</div>
	);
}
