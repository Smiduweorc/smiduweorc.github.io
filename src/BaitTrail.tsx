// The collection. Put a word out and the animals that eat it come to it; the
// list underneath is the same answer in plain rows, and complete without it.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { SUGGESTED, eaters } from "./bait";
import { Heading } from "./Burrow";
import { usePrefersReducedMotion } from "./media";
import { Name } from "./Name";
import { SpecimenLink } from "./SpecimenLink";
import { KIND_META, KIND_ORDER, SPECIMENS, type Kind, type Specimen } from "./specimens";
import { FACES_LEFT, FROM_ABOVE, Plate, artworkRatio } from "./vivarium/artwork";

const FLOOR_PX = 14;
const ANIMAL_H = 40;
const ANIMAL_W_MAX = 82;
/** Room for one of them at scale 1, elbows included. */
const STEP_X = 86;
/** As many as come out to be looked at. The list has everybody. */
const SHOWN = { narrow: 4, wide: 14 };
const NARROW_PX = 700;
/** Far enough off either end to be out of sight at any size. */
const OFF_PX = 220;
const PACE = 420; // px per second
const BAIT_PARAM = "bait";
const BAIT_MAX = 60; // letters

type Stage = { w: number; h: number; bait: number };

/** The fewer that come, the larger they are drawn. */
const largest = (n: number): number => (n === 1 ? 4.5 : n <= 3 ? 3 : 1.9);

/** Around the bait, alternately to its left and right. */
function gather(i: number, n: number, stage: Stage): { x: number; scale: number } {
	const room = (stage.w - stage.bait) / 2;
	const scale = Math.min(
		largest(n),
		room / Math.ceil(n / 2) / STEP_X,
		(stage.h - FLOOR_PX * 2) / ANIMAL_H,
	);
	const side = i % 2 === 0 ? -1 : 1;
	return { x: stage.w / 2 + side * (stage.bait / 2 + STEP_X * scale * (Math.floor(i / 2) + 0.55)), scale };
}

export function BaitTrail({ onOpen, found }: { onOpen: (s: Specimen) => void; found: ReadonlySet<string> }) {
	const [bait, setBait] = useState("");
	const [over, setOver] = useState<string | null>(null);
	const [unfolded, setUnfolded] = useState<ReadonlySet<Kind>>(() => new Set());
	const box = useRef<HTMLInputElement>(null);
	const word = bait.trim();
	const { came, partial } = useMemo(() => (word ? eaters(word) : { came: SPECIMENS, partial: false }), [word]);

	// From the address, once there is one: the build cannot see it.
	useEffect(() => {
		const read = () => setBait((new URLSearchParams(location.search).get(BAIT_PARAM) ?? "").slice(0, BAIT_MAX));
		read();
		window.addEventListener("popstate", read);
		return () => window.removeEventListener("popstate", read);
	}, []);

	const picked = SUGGESTED.some(({ word: w }) => w.toLowerCase() === word.toLowerCase());

	const put = (next: string) => {
		setBait(next);
		const url = new URL(location.href);
		if (next.trim()) url.searchParams.set(BAIT_PARAM, next.trim());
		else url.searchParams.delete(BAIT_PARAM);
		history.replaceState(null, "", url);
	};

	return (
		<div className="page-pad pb-16 pt-16">
			<Heading id="collection-title">the collection</Heading>
			<form
				role="search"
				onSubmit={(e) => {
					e.preventDefault();
					if (word && came.length === 1) onOpen(came[0]);
				}}
				className="mt-5"
			>
				<label htmlFor="bait" className="block text-theme-text">
					Type a language, a protocol or a problem, or pick one below. The projects that match will walk in.
				</label>
				<div className="mt-3 flex max-w-xl flex-wrap gap-2">
					<input
						ref={box}
						id="bait"
						type="search"
						autoComplete="off"
						spellCheck={false}
						maxLength={BAIT_MAX}
						placeholder="webhooks"
						value={bait}
						onChange={(e) => put(e.target.value)}
						className="min-w-0 flex-[1_1_10rem] border-2 border-theme-comment bg-theme-bg px-4 py-2.5 text-xl text-theme-text-primary placeholder:text-theme-text-secondary [&::-webkit-search-cancel-button]:hidden"
					/>
					{bait && (
						<button
							type="button"
							onClick={() => {
								put("");
								box.current?.focus();
							}}
							className="quiet-button shrink-0"
						>
							clear
						</button>
					)}
				</div>
				<ul
					// On a phone the answer would be under the keyboard otherwise.
					className={"mt-4 flex flex-wrap gap-x-2.5 gap-y-3" + (word && !picked && came.length ? " max-sm:hidden" : "")}
				>
					{SUGGESTED.map(({ word: w, count }) => {
						const on = w.toLowerCase() === word.toLowerCase();
						return (
							<li key={w}>
								<button
									type="button"
									aria-pressed={on}
									aria-label={`${w}, ${count}`}
									onClick={() => put(on ? "" : w)}
									className="bait-scrap"
								>
									{w} <span className="opacity-70">{count}</span>
								</button>
							</li>
						);
					})}
				</ul>
			</form>

			<p aria-live="polite" className="mb-2 mt-4 text-theme-text [overflow-wrap:anywhere]">
				<span>
					{!word
						? `${SPECIMENS.length} projects`
						: came.length === 0
							? `No project matches "${word}". Try one of these words.`
							: partial
								? `Nothing matches all of "${word}". ${came.length === 1 ? "This one matches" : `These ${came.length} match`} part of it.`
								: `${came.length} of ${SPECIMENS.length} projects match "${word}"`}
				</span>
			</p>

			{word && came.length > 0 && (
				<Trail word={word} came={came} over={over} onOver={setOver} onOpen={onOpen} />
			)}

			{KIND_ORDER.map((kind) => {
				const rows = came.filter((s) => s.kind === kind);
				if (!rows.length) return null;
				const title = (
					<>
						<span className="font-display text-2xl font-semibold text-theme-text-primary">
							{KIND_META[kind].title}
						</span>
						<span className="font-mono text-sm">{rows.length}</span>
						<span className="max-sm:w-full">{KIND_META[kind].blurb}</span>
					</>
				);
				const list = (
					<ul>
						{rows.map((s) => (
							<Row key={s.id} specimen={s} lit={over === s.id} found={found.has(s.id)} onOver={setOver} onOpen={onOpen} />
						))}
					</ul>
				);
				// Folded until there is something to narrow it by. A search has
				// already done the narrowing, so its results are laid open.
				return word ? (
					<section key={kind} className="mb-8 max-w-7xl">
						<h3 className="kind-heading">{title}</h3>
						{list}
					</section>
				) : (
					<details
						key={kind}
						open={unfolded.has(kind)}
						onToggle={(e) => {
							const { open } = e.currentTarget;
							setUnfolded((prev) => {
								if (prev.has(kind) === open) return prev;
								const next = new Set(prev);
								if (open) next.add(kind);
								else next.delete(kind);
								return next;
							});
						}}
						className="kind-fold max-w-7xl"
					>
						<summary className="kind-heading">{title}</summary>
						{list}
					</details>
				);
			})}
		</div>
	);
}

function Row({
	specimen: s,
	lit,
	found,
	onOver,
	onOpen,
}: {
	specimen: Specimen;
	lit: boolean;
	found: boolean;
	onOver: (id: string | null) => void;
	onOpen: (s: Specimen) => void;
}) {
	const github = s.links.find((l) => l.label === "GitHub");
	return (
		<li
			data-lit={lit || undefined}
			onPointerEnter={() => onOver(s.id)}
			onPointerLeave={() => onOver(null)}
			className="find-row relative grid grid-cols-[min(4.5rem,20vw)_minmax(0,1fr)] items-center gap-x-4 border-b border-theme-border py-3 lg:grid-cols-[5.5rem_minmax(0,1fr)_16rem_10rem_4rem] lg:gap-x-6"
		>
			<Plate artwork={s.art} className="h-11 w-full text-theme-text-primary" />
			<div className="min-w-0">
				{/* The link's box is stretched over the row; GitHub sits above it. */}
				<SpecimenLink
					specimen={s}
					onOpen={onOpen}
					onFocus={() => onOver(s.id)}
					onBlur={() => onOver(null)}
					className="font-display text-xl font-semibold leading-tight text-theme-text-primary [overflow-wrap:anywhere] after:absolute after:inset-0"
				>
					<Name>{s.name}</Name>
				</SpecimenLink>
				<p className="mt-0.5 leading-snug text-theme-text-primary">{s.plain}</p>
				<p className="mt-1 text-sm leading-snug text-theme-text">{s.tagline}</p>
			</div>
			<p className="text-sm text-theme-text max-lg:col-start-2 max-lg:mt-1">{s.taxonomy.order}</p>
			<p className="text-sm text-theme-text max-lg:col-start-2">
				{[s.taxonomy.stage, found && "in your guide"].filter(Boolean).join(", ")}
			</p>
			{github && (
				<a
					href={github.href}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`${s.name} on GitHub`}
					className="relative z-10 w-fit py-1.5 text-sm text-theme-text-primary underline underline-offset-4 hover:text-theme-accent max-lg:col-start-2"
				>
					GitHub
				</a>
			)}
		</li>
	);
}

/** The animals themselves. The list says all of this too, so nothing in here
 *  is in the tab order or read out. */
function Trail({
	word,
	came,
	over,
	onOver,
	onOpen,
}: {
	word: string;
	came: Specimen[];
	over: string | null;
	onOver: (id: string | null) => void;
	onOpen: (s: Specimen) => void;
}) {
	const reduced = usePrefersReducedMotion();
	const stage = useRef<HTMLDivElement>(null);
	const scrap = useRef<HTMLSpanElement>(null);
	/** Where each one is, or is on its way to. */
	const last = useRef(new Map<string, number>());
	const [size, setSize] = useState<Stage & { word: string }>({ w: 0, h: 0, bait: 0, word: "" });

	useLayoutEffect(() => {
		const el = stage.current;
		if (!el) return;
		const measure = () =>
			setSize({ w: el.clientWidth, h: el.clientHeight, bait: (scrap.current?.offsetWidth ?? 0) + 16, word });
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(el);
		return () => watch.disconnect();
	}, [word]);

	// The cocoons are all one drawing, so whoever else is coming goes first.
	const shown = [...came]
		.sort((a, b) => Number(a.art === "cocoon") - Number(b.art === "cocoon"))
		.slice(0, size.w < NARROW_PX ? SHOWN.narrow : SHOWN.wide);
	// Nobody sets off until the new scrap has been measured, or they would set
	// off twice.
	const ready = size.w > 0 && size.word === word;

	useLayoutEffect(() => {
		const el = stage.current;
		if (!ready || !el) return;
		const next = new Map<string, number>();
		shown.forEach((s, i) => {
			const a = el.querySelector<HTMLElement>(`[data-id="${s.id}"]`);
			if (!a) return;
			const { x, scale } = gather(i, shown.length, size);
			const from = last.current.get(s.id) ?? (x < size.w / 2 ? -OFF_PX : size.w + OFF_PX);
			next.set(s.id, x);
			const half = a.offsetWidth / 2;
			const at = (left: number) => `translate(${left - half}px, 0) scale(${scale})`;
			const right = x > from;
			a.firstElementChild?.toggleAttribute("data-flip", !FROM_ABOVE.has(s.id) && x !== from && right === FACES_LEFT.has(s.id));
			a.style.transform = at(x);
			if (reduced || x === from) return;
			a.animate([{ transform: at(from) }, { transform: at(x) }], {
				duration: Math.min(1800, 350 + (Math.abs(x - from) / PACE) * 1000),
				easing: "cubic-bezier(0.3, 0.1, 0.4, 1)",
			});
		});
		last.current = next;
	}, [ready, size, shown.map((s) => s.id).join(), reduced]);

	return (
		<div ref={stage} aria-hidden="true" className="trail relative mb-4 mt-4 h-[130px] overflow-hidden sm:h-[180px] lg:h-[240px]">
			<span
				ref={scrap}
				key={word}
				className="bait-dropped absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap"
				style={{ bottom: FLOOR_PX }}
			>
				<span className="bait-scrap max-w-[50vw] overflow-hidden text-ellipsis">{word}</span>
			</span>
			{shown.map((s) => {
				const ratio = artworkRatio(s.art);
				const width = Math.min(ANIMAL_W_MAX, ANIMAL_H * ratio);
				return (
					<SpecimenLink
						key={s.id}
						specimen={s}
						onOpen={onOpen}
						tabIndex={-1}
						draggable={false}
						data-id={s.id}
						data-lit={over === s.id || undefined}
						onPointerEnter={() => onOver(s.id)}
						onPointerLeave={() => onOver(null)}
						className="trail-animal absolute left-0"
						style={{ bottom: FLOOR_PX, width, height: width / ratio }}
					>
						<span className="trail-face block h-full w-full">
							{/* Keyed by the bait, so each trip has its own steps. */}
							<span key={word} className={(s.art === "cocoon" ? "trail-roll" : "trail-step") + " block h-full w-full"}>
								<Plate artwork={s.art} className="h-full w-full" />
							</span>
						</span>
						{over === s.id && (
							<span className="trail-name font-display absolute bottom-full left-1/2 whitespace-nowrap bg-theme-bg px-2 text-sm text-theme-text-primary">
								{s.name}
							</span>
						)}
					</SpecimenLink>
				);
			})}
		</div>
	);
}
