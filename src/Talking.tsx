// How machines talk, for somebody who has never had to think about it. Every
// conversation is one still screen that moves on when the visitor says so: the
// words, the problem, the visitor putting the animal in its place, and the same
// thing again with the animal at work. What is said is in talks.ts.

import { useCallback, useEffect, useRef, useState } from "react";
import { bagwormQuip } from "./bagworm/Bagworm";
import { useMediaQuery, usePrefersReducedMotion } from "./media";
import { SpecimenLink } from "./SpecimenLink";
import { byId, type Specimen } from "./specimens";
import { SIDES, TALKS, say, type Message, type Talk, type Voice } from "./talks";
import { FACES_LEFT, Plate, artworkRatio } from "./vivarium/artwork";

// Where the two sides stand, as shares of the stage's width.
const FROM_X = 0.1;
const TO_X = 0.8;
/** And their helpers, each beside the machine it works for. A phone has less
 *  room between them. */
const HELPER_X = {
	wide: { client: 0.27, server: 0.63 },
	narrow: { client: 0.38, server: 0.62 },
};
const CROSS_MS = 3600; // from one side to the other
/** A message that only says the last one again has been read already. */
const AGAIN = 0.4;
const PAUSE_MS = 700; // between two messages
const SHOW_MS = 1100; // a message stands still first, to be read
const NAV_PX = 46; // the bar along the bottom of the window
/** How much of the stage has to be in view for anything to happen on it. */
const IN_VIEW = 0.7;
const FOLDED_KEY = "smiduweorc-talks-folded";
/** How long a thought stays up: long enough to be read, and then some. */
const readingMs = (text: string) => Math.max(1800, text.split(" ").length * 290);
const VOICE_KEY = "smiduweorc-voice";
const VOICES: [Voice, string][] = [
	["plain", "in plain words"],
	["technical", "with the technical details"],
];
const DRAG_PX = 6;

/** people: the words. problem: it goes wrong. place: waiting for the visitor
 *  to put the animal in. helped: again, with it. after: what it did. */
type Phase = "people" | "problem" | "place" | "helped" | "after";

/** The section can be folded away, and stays that way on the next visit. */
export function TalkingFold({ onOpen }: { onOpen: (s: Specimen) => void }) {
	const [folded, setFolded] = useState(false);
	useEffect(() => {
		try {
			setFolded(localStorage.getItem(FOLDED_KEY) === "1");
		} catch {
			// Storage blocked: it is open.
		}
		// Whoever follows a link here wants to see it.
		const onClick = (e: MouseEvent) => {
			if ((e.target as Element).closest?.("a[href='#talking']")) setFolded(false);
		};
		document.addEventListener("click", onClick);
		return () => document.removeEventListener("click", onClick);
	}, []);
	const fold = (next: boolean) => {
		setFolded(next);
		try {
			localStorage.setItem(FOLDED_KEY, next ? "1" : "0");
		} catch {
			// It still holds for this visit.
		}
	};
	return (
		<div className={folded ? "" : "flex min-h-[calc(100svh-11rem)] flex-col"}>
			<button
				type="button"
				aria-expanded={!folded}
				aria-controls="talks"
				onClick={() => fold(!folded)}
				className="quiet-button mt-4 self-start"
			>
				{folded ? "open this again" : "fold this away"}
			</button>
			<div id="talks" hidden={folded} className={folded ? "" : "flex flex-1 flex-col"}>
				{/* Still there while folded, so it opens where it was left. */}
				<Talking onOpen={onOpen} />
			</div>
		</div>
	);
}

function Talking({ onOpen }: { onOpen: (s: Specimen) => void }) {
	/** -1 is before the first, and TALKS.length is after the last. */
	const [at, setAt] = useState(-1);
	const [phase, setPhase] = useState<Phase>("people");
	const [voice, setVoice] = useState<Voice>("plain");
	useEffect(() => {
		try {
			if (localStorage.getItem(VOICE_KEY) === "technical") setVoice("technical");
		} catch {
			// Storage blocked: plain words it is.
		}
	}, []);
	const speak = (v: Voice) => {
		setVoice(v);
		try {
			localStorage.setItem(VOICE_KEY, v);
		} catch {
			// The choice still holds for this visit.
		}
	};
	const box = useRef<HTMLDivElement>(null);
	const words = useRef<HTMLDivElement>(null);
	const moved = useRef(false);

	const go = (to: number) => {
		moved.current = true;
		setAt(to);
		setPhase("people");
	};
	// The button that was pressed is gone, so a keyboard is handed the next.
	useEffect(() => {
		const el = box.current;
		if (!moved.current || !el) return;
		// Unless they are busy somewhere else on the page.
		const on = document.activeElement;
		if (on && on !== document.body && !el.contains(on)) return;
		(words.current?.querySelector("button") ?? el.querySelector<HTMLElement>(".talk-helper"))?.focus({ preventScroll: true });
		// Bring all of it into the window. Where it is too tall for that, the
		// words come first while there is something to read or press, and the
		// stage while there is something to watch or drag.
		const reading = phase === "people" || phase === "after";
		// The bar at the bottom is allowed for by scroll-padding, in index.css.
		if (el.offsetHeight <= window.innerHeight - NAV_PX || !reading) el.scrollIntoView({ block: "end" });
		else words.current?.scrollIntoView({ block: "start" });
	}, [at, phase]);

	// Baggie has something to say about how it went.
	useEffect(() => {
		const talk = TALKS[at];
		if (!talk || !moved.current) return;
		if (phase === "place") bagwormQuip(box.current, talk.baggie[0]);
		else if (phase === "after") bagwormQuip(box.current, talk.baggie[1]);
		else bagwormQuip(box.current);
	}, [at, phase]);

	const talk = TALKS[at];
	const animal = talk && byId(talk.id);
	return (
		<div ref={box} className="mt-4 flex flex-1 scroll-mt-16 flex-col">
			<fieldset className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-1">
				<legend className="float-left mr-5 py-2 text-theme-text">Explain it</legend>
				{VOICES.map(([v, label]) => (
					<label key={v} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-theme-text-primary">
						<input
							type="radio"
							name="voice"
							checked={voice === v}
							onChange={() => speak(v)}
							className="h-5 w-5 accent-theme-accent"
						/>
						{label}
					</label>
				))}
			</fieldset>
			<nav aria-label="Go to a conversation" className="mb-4 flex flex-wrap gap-2 max-sm:gap-1.5">
				{TALKS.map((t, i) => (
					<button
						key={t.id}
						type="button"
						aria-label={`${i + 1}. ${t.about}`}
						aria-current={i === at ? "step" : undefined}
						onClick={() => go(i)}
						className="quiet-button text-sm max-sm:px-3 aria-[current]:border-theme-accent aria-[current]:text-theme-accent"
					>
						{i + 1}
						<span className="max-sm:hidden">. {t.about}</span>
					</button>
				))}
			</nav>
			<div ref={words} className="min-h-[15rem] max-w-[62ch] scroll-mt-4 sm:min-h-[11rem]">
				{talk && (
					<p className="mb-1 text-sm text-theme-text-secondary">
						{at + 1} of {TALKS.length}: {talk.about}
					</p>
				)}
				<div aria-live="polite" className="text-xl leading-relaxed text-theme-text-primary">
					{at < 0 && (
						<p>
							Machines talk to each other all the time. You pay for a coffee, the shop&apos;s
							computer tells the bank, the bank answers, and the kitchen gets the order. They
							run into the same problems people do in a conversation. Here are five of them,
							and the animal that helps with each.
						</p>
					)}
					{talk && phase === "people" && <p>{say(talk.people, voice)}</p>}
					{talk && phase === "place" && (
						<p>{say(talk.wrong, voice)}</p>
					)}
					{animal && phase === "after" && (
						<p>
							<SpecimenLink specimen={animal} onOpen={onOpen} className="big-link">
								{animal.name}
							</SpecimenLink>{" "}
							{say(talk.does, voice)}
						</p>
					)}
					{at === TALKS.length && (
						<>
							<p>Those are five of our libraries. A program can use any one of them on its own.</p>
							<p className="mt-2 flex flex-wrap gap-x-6">
								{TALKS.map((t) => {
									const s = byId(t.id);
									return (
										s && (
											<SpecimenLink key={t.id} specimen={s} onOpen={onOpen} className="big-link">
												{s.name}
											</SpecimenLink>
										)
									);
								})}
							</p>
						</>
					)}
				</div>
				<div className="mt-4 flex flex-wrap gap-3">
					{at < 0 && <Next onClick={() => go(0)}>start</Next>}
					{talk && phase === "people" && <Next onClick={() => setPhase("problem")}>show me</Next>}
					{talk && phase === "after" && (
						<>
							<Next onClick={() => go(at + 1)}>next</Next>
							<Next onClick={() => setPhase("helped")}>watch again</Next>
						</>
					)}
					{talk && (phase === "problem" || phase === "helped") && (
						<Next onClick={() => setPhase(phase === "problem" ? "place" : "after")}>skip</Next>
					)}
					{at === TALKS.length && (
						<>
							<a href="#food-web" className="quiet-button inline-flex items-center">
								see how they work together
							</a>
							<Next onClick={() => go(-1)}>start again</Next>
						</>
					)}
					{/* Last, because the first button here is given the focus. */}
					{(at === TALKS.length || (talk && (phase === "people" || phase === "after"))) && (
						<Next onClick={() => go(at - 1)}>previous</Next>
					)}
				</div>
			</div>
			<Stage
				// Keyed: every conversation has a stage of its own.
				key={at}
				talk={talk ?? TALKS[Math.max(0, Math.min(TALKS.length - 1, at))]}
				phase={talk ? phase : "people"}
				voice={voice}
				onPhase={(next) => {
					moved.current = true;
					setPhase(next);
				}}
			/>
		</div>
	);
}

function Next({ onClick, children }: { onClick: () => void; children: string }) {
	return (
		<button
			type="button"
			// The next button comes up in the same place, so the second half of a
			// double click would press that one unread.
			onClick={(e) => {
				if (e.detail < 2) onClick();
			}}
			className="quiet-button"
		>
			{children}
		</button>
	);
}

function Stage({
	talk,
	phase,
	voice,
	onPhase,
}: {
	talk: Talk;
	phase: Phase;
	voice: Voice;
	onPhase: (p: Phase) => void;
}) {
	const reduced = usePrefersReducedMotion();
	const mark = HELPER_X[useMediaQuery("(max-width: 639px)") ? "narrow" : "wide"][talk.side];
	const stage = useRef<HTMLDivElement>(null);
	const air = useRef<HTMLDivElement>(null);
	const [screen, setScreen] = useState(talk.screen);
	/** What the helper is thinking, and what it has written down so far. */
	const [thought, setThought] = useState("");
	const [memory, setMemory] = useState<string[]>([]);
	const [note, setNote] = useState("");
	const [busy, setBusy] = useState(0);
	const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
	/** A drag ends in a click on the same button, wherever it was let go. */
	const dragged = useRef(false);
	const placed = phase === "helped" || phase === "after";
	const next = useRef(onPhase);
	useEffect(() => {
		next.current = onPhase;
	}, [onPhase]);

	/** It is on the side that asks, and thinks before a message leaves. */
	const asks = talk.side === "client";
	const play = useCallback(
		async (messages: Message[], stop: AbortSignal) => {
			const el = stage.current;
			const sky = air.current;
			if (!el || !sky) return;
			// Stopping it throws, here and from the animations below, so nothing
			// after the step it was on is carried out.
			const wait = (ms: number) =>
				new Promise<void>((done, stopped) => {
					const id = window.setTimeout(done, ms);
					stop.addEventListener("abort", () => {
						window.clearTimeout(id);
						stopped(new DOMException("The scene was stopped.", "AbortError"));
					});
				});
			/** The helper looks at a message, says what it makes of it, and
			 *  only then does something about it. */
			const think = async (m: Message) => {
				if (!m.thinks) return;
				const text = say(m.thinks, voice);
				setBusy((n) => n + 1);
				setThought(text);
				await wait(readingMs(text));
			};
			/** Nothing goes on while nobody can see it. */
			const watched = async () => {
				const seen = () => {
					if (document.querySelector("[aria-modal=true]")) return false;
					const r = el.getBoundingClientRect();
					// Folded away.
					if (!r.height) return false;
					const visible = Math.min(r.bottom, window.innerHeight - NAV_PX) - Math.max(r.top, 0);
					return visible >= Math.min(r.height, window.innerHeight - NAV_PX) * IN_VIEW;
				};
				while (!seen()) await wait(200);
			};
			const writeDown = (m: Message) => {
				const line = m.remembers;
				if (line) setMemory((all) => [...all, say(line, voice)]);
			};
			setScreen(talk.screen);
			setMemory([]);
			for (const [i, m] of messages.entries()) {
				const last = messages.at(i - 1);
				const again = i > 0 && !m.thinks && last?.signed === m.signed && last && say(last.text, voice) === say(m.text, voice);
				const pace = again ? AGAIN : 1;
				await wait(PAUSE_MS);
				await watched();
				if (m.note) setNote(say(m.note, voice));
				if (asks) await think(m);

				const paper = document.createElement("span");
				paper.className = "talk-paper";
				const line = (text: string, className = "") => {
					const el = document.createElement("span");
					el.className = className;
					el.textContent = text;
					return el;
				};
				paper.append(line(say(m.text, voice)));
				if (m.tag) paper.append(line(say(m.tag, voice), "talk-tag"));
				paper.toggleAttribute("data-signed", !!m.signed);
				sky.append(paper);
				const w = el.clientWidth;
				// Its middle, kept far enough in for the words to be read.
				const half = paper.offsetWidth / 2;
				const inside = (share: number) => Math.max(half + 6, Math.min(w - half - 6, share * w));
				const [a, b, spot] = [inside(FROM_X), inside(TO_X), inside(mark)];
				const move = async (from: number, to: number, more: Keyframe = {}, easing = "ease-in-out") => {
					const ms = reduced ? 500 : Math.max(700, (Math.abs(to - from) / (b - a)) * CROSS_MS * pace);
					const start = { transform: `translate(${from}px, 0) translateX(-50%)` };
					const end = { transform: `translate(${to}px, 0) translateX(-50%)`, ...more };
					const anim = paper.animate(reduced ? [end, end] : [start, end], { duration: ms, easing, fill: "forwards" });
					stop.addEventListener("abort", () => anim.cancel());
					await anim.finished;
				};
				const turn = (text: string) => {
					paper.replaceChildren(line(text));
					paper.toggleAttribute("data-reply", true);
				};

				paper.style.transform = `translate(${a}px, 0) translateX(-50%)`;
				await wait(SHOW_MS * pace);

				// It is stopped on its way and looked at, unless it was before it left.
				const stops = m.thinks && !asks;
				if (stops) {
					await move(a, spot);
					await think(m);
				}
				const here = stops ? spot : a;
				if (m.end === "in") {
					if (stops && !m.after) writeDown(m);
					await move(here, b);
					if (m.after) writeDown(m);
				} else if (m.end === "lost") {
					await move(a, b);
					paper.toggleAttribute("data-lost", true);
					await wait(900);
				} else if (m.end === "fetch") {
					await move(here, b);
					turn(m.reply ? say(m.reply, voice) : "");
					await wait(500);
					await move(b, here);
					writeDown(m);
					if (stops) await move(spot, a);
					await wait(700);
				} else {
					if (m.end === "buried") {
						await move(spot, spot, { transform: `translate(${spot}px, 11rem) translateX(-50%) rotate(14deg)` }, "ease-in");
					} else if (m.end === "thrown") {
						await move(spot, a - w * 0.3, { transform: `translate(${a - w * 0.3}px, -4rem) translateX(-50%) rotate(-160deg)` }, "cubic-bezier(0.1, 0.7, 0.4, 1)");
					} else {
						turn(m.reply ? say(m.reply, voice) : "");
						await wait(450);
						await move(spot, a);
						await wait(500);
					}
				}
				if (asks) writeDown(m);
				if (m.screen) setScreen(m.screen);
				setThought("");
				paper.remove();
			}
			await wait(900);
			// The next step scrolls the stage into view, which would drag back
			// somebody who has gone to read something else.
			await watched();
		},
		[talk, asks, reduced, voice, mark],
	);

	useEffect(() => {
		if (phase === "place" || phase === "after") {
			// However it ended, for whoever skipped to here.
			const ended = (phase === "place" ? talk.problem : talk.helped).filter((m) => m.screen).pop();
			if (ended?.screen) setScreen(ended.screen);
		}
		if (phase !== "problem" && phase !== "helped") return;
		const stop = new AbortController();
		const sky = air.current;
		play(phase === "problem" ? talk.problem : talk.helped, stop.signal).then(
			() => next.current(phase === "problem" ? "place" : "after"),
			(e: unknown) => {
				if (!stop.signal.aborted) throw e;
			},
		);
		return () => {
			stop.abort();
			setThought("");
			setNote("");
			sky?.replaceChildren();
		};
	}, [phase, play, talk]);

	const s = byId(talk.id);
	if (!s) return null;
	const put = () => {
		if (phase === "place") onPhase("helped");
	};
	return (
		<>
			<div ref={stage} className="talk-stage relative -ml-[6vw] mt-auto w-screen overflow-hidden">
				<Machine name={talk.from} at={FROM_X} />
				<Machine name={talk.to} at={TO_X} screen={phase === "people" ? undefined : say(screen, voice)} />
				{(["client", "server"] as const).map((side) => (
					<p key={side} className="talk-side absolute" data-side={side} data-here={(phase !== "people" && phase !== "problem" && side === talk.side) || undefined}>
						{say(SIDES[side], voice)}
					</p>
				))}
				<span
					aria-hidden="true"
					className="talk-spot absolute"
					data-shown={phase === "place" || undefined}
					style={{ left: `${mark * 100}%` }}
				>
					here
				</span>
				<button
					type="button"
					aria-label={`Put ${s.name} in its place`}
					// Not disabled: that would drop the keyboard's place.
					aria-disabled={phase !== "place" || undefined}
					tabIndex={phase === "place" ? 0 : -1}
					data-placed={placed || undefined}
					data-ready={phase === "place" || undefined}
					onPointerDown={(e) => {
						dragged.current = false;
						if (phase !== "place") return;
						drag.current = { x: e.clientX, y: e.clientY, moved: false };
						e.currentTarget.setPointerCapture(e.pointerId);
					}}
					onPointerMove={(e) => {
						const d = drag.current;
						if (!d) return;
						const x = e.clientX - d.x;
						const y = e.clientY - d.y;
						if (!d.moved && Math.hypot(x, y) < DRAG_PX) return;
						d.moved = true;
						e.currentTarget.style.translate = `${x}px ${y}px`;
					}}
					onPointerUp={(e) => {
						const el = e.currentTarget;
						el.style.translate = "";
						const box = stage.current?.getBoundingClientRect();
						const d = drag.current;
						drag.current = null;
						if (!box || !d?.moved) return;
						dragged.current = true;
						// Anywhere near the mark will do.
						if (Math.abs(e.clientX - box.left - mark * box.width) < Math.max(110, box.width * 0.16)) put();
					}}
					onPointerCancel={(e) => {
						drag.current = null;
						e.currentTarget.style.translate = "";
					}}
					// A click or Enter does it too, for whoever does not drag.
					onClick={() => {
						if (!dragged.current) put();
						dragged.current = false;
					}}
					className="talk-helper absolute"
					style={{
						left: placed ? `${mark * 100}%` : "50%",
						width: `calc(var(--tall) * ${0.3 * artworkRatio(s.art)})`,
						aspectRatio: artworkRatio(s.art),
					}}
				>
					{/* Keyed, so it moves every time it has something to do. */}
					<span key={busy} className={"relative block h-full w-full " + (busy ? "talk-act" : "")}>
						{talk.id === "repletes" && (
							<span className="honey-belly absolute overflow-hidden">
								<span className="honey absolute inset-x-0 bottom-0" style={{ height: placed && memory.length > 0 ? "90%" : "0%" }} />
							</span>
						)}
						{/* Towards whoever is talking. */}
						<Plate
							artwork={s.art}
							className="relative h-full w-full"
							style={FACES_LEFT.has(s.id) ? undefined : { scale: "-1 1" }}
						/>
						{talk.id === "firefly" && placed && <span className="talk-lamp absolute" />}
					</span>
					{phase === "place" && <span className="drag-label">drag me</span>}
				</button>
				{placed && (thought || memory.length > 0) && (
					<div
						className="talk-mind absolute"
						style={{ left: `${mark * 100}%` }}
					>
						{thought && (
							<p aria-hidden="true" key={thought} className="talk-thought">
								{thought}
							</p>
						)}
						{memory.length > 0 && (
							<div className="talk-memory">
								<p>{say(talk.memory, voice)}</p>
								<ul>
									{memory.map((line) => (
										<li key={line}>{line}</li>
									))}
								</ul>
							</div>
						)}
					</div>
				)}
				<div ref={air} aria-hidden="true" className="talk-air absolute inset-x-0" />
				<div aria-hidden="true" className="ledge absolute inset-x-0 bottom-0" />
			</div>
			<p aria-live="polite" className="mx-auto mt-3 min-h-14 max-w-[52ch] px-2 text-center text-lg text-theme-text">
				{phase === "place" ? <strong className="font-semibold text-theme-accent">{talk.place}</strong> : note}
				{/* The bubble is a picture of this. */}
				{thought && <span className="sr-only">{`${s.name} thinks: ${thought}`}</span>}
			</p>
		</>
	);
}

/** One side of the conversation. A stand-in drawing. */
function Machine({ name, at, screen }: { name: string; at: number; screen?: string }) {
	return (
		<div className="talk-machine absolute" style={{ left: `${at * 100}%` }}>
			<svg viewBox="0 0 120 110" aria-hidden="true" className="block w-full" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
				<path d="M10 10 C 40 7, 80 8, 110 11 C 112 34, 111 56, 109 78 C 78 80, 42 80, 11 78 C 8 56, 9 32, 10 10 Z M44 79 L38 104 M76 79 L82 104 M26 105 L94 105" />
			</svg>
			<span className="talk-screen absolute">{screen ?? "..."}</span>
			<span className="absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap text-base text-theme-text-primary">{name}</span>
		</div>
	);
}
