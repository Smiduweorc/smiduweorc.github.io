import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { BagwormGate, BagwormParked, bagwormQuip } from "./bagworm/Bagworm";
import { BaitTrail } from "./BaitTrail";
import { BeetleNav } from "./BeetleNav";
import { Cave, Heading, Ledge, Told } from "./Burrow";
import { FieldGuide, FieldGuideButton } from "./FieldGuide";
import { FoodWeb } from "./FoodWeb";
import { hasBeenGreeted, markGreeted } from "./greeting";
import { useCoarsePointer } from "./media";
import { Opinions } from "./Opinions";
import { specimenAt, specimenPath } from "./route";
import { Roots } from "./Roots";
import { pageMeta } from "./seo";
import { SettingsButton } from "./SettingsButton";
import { SpecimenCard } from "./SpecimenCard";
import { LEVELS, SPECIMENS, type Specimen } from "./specimens";
import { TalkingFold } from "./Talking";
import { initializeTheme, type Theme } from "./theme";
import { Vivarium } from "./vivarium/Vivarium";

const ORG_URL = "https://github.com/Smiduweorc";

const FOUND_KEY = "smiduweorc-observed";

function foundSoFar(): Set<string> {
	try {
		const ids: unknown = JSON.parse(localStorage.getItem(FOUND_KEY) ?? "[]");
		// Anything that has since left the collection is dropped.
		return new Set(
			Array.isArray(ids) ? SPECIMENS.map((s) => s.id).filter((id) => ids.includes(id)) : [],
		);
	} catch {
		// Blocked or unreadable: the tally starts from nothing.
		return new Set();
	}
}

function storeFound(ids: ReadonlySet<string>): void {
	try {
		localStorage.setItem(FOUND_KEY, JSON.stringify([...ids]));
	} catch {
		// the tally still counts for this visit
	}
}

// Type has one job per face, everywhere on the page:
//   display (Fraunces)  names and headings, heavy and large
//   sans (Plex Sans)    anything you read as prose, and the subtitles
//   hand (Shantell)     Baggie, and anything written by hand
//   mono (Plex Mono)    catalogue data: stages, counts, keys

/** A part of the page. */
function Chapter({
	id,
	title,
	line,
	children,
}: {
	id: string;
	title: string;
	/** What Baggie says when this comes into view. */
	line: string;
	children: ReactNode;
}) {
	return (
		<section id={id} aria-labelledby={`${id}-title`} data-bagworm-line={line} className="page-pad relative pb-10 pt-20">
			<Heading id={`${id}-title`}>{title}</Heading>
			{children}
		</section>
	);
}

const SOUGHT_MS = 6000;

/** Take the visitor to an animal where it lives, and light it up. */
function pointOut(s: Specimen): void {
	const el = document.querySelector<HTMLElement>(
		`:is(.vivarium-critter, .resident)[href="${specimenPath(s)}"]`,
	);
	if (!el) return;
	el.scrollIntoView({ block: "center" });
	el.focus({ preventScroll: true });
	document.querySelector("[data-sought]")?.removeAttribute("data-sought");
	el.dataset.sought = "";
	window.setTimeout(() => delete el.dataset.sought, SOUGHT_MS);
}

function App({ path }: { path: string }) {
	const [open, setOpen] = useState<Specimen | null>(() => specimenAt(path));
	// "pending" is what the prerendered HTML holds: the build cannot know
	// whether this visitor has met Bagworm, so he is left out until it does.
	const [gate, setGate] = useState<"pending" | "open" | "done">("pending");
	const [theme, setTheme] = useState<Theme>(() => initializeTheme());
	const coarse = useCoarsePointer();

	// The animals this visitor has caught in the wild. Empty in the
	// prerendered HTML and filled from storage once it hydrates.
	const [found, setFound] = useState<ReadonlySet<string>>(() => new Set());
	const [fresh, setFresh] = useState(false);
	const [guide, setGuide] = useState(false);
	useEffect(() => setFound(foundSoFar()), []);

	// A card and the guide are each a step in the history, so the back button
	// closes them.
	/** How far down the page whatever is open was opened from. */
	const place = useRef(0);
	/** Whether what is open added a step to the history, for closing to undo. */
	const pushed = useRef(false);
	/** On the way back already, so a second click must not go back twice. */
	const leaving = useRef(false);
	/** Something is lying over the page. */
	const covered = useRef(false);
	useEffect(() => {
		covered.current = open !== null || guide;
	}, [open, guide]);
	/** To do once the page is uncovered, instead of going back to `place`. */
	const afterwards = useRef<(() => void) | null>(null);
	const openSpecimen = useCallback((s: Specimen, isNew = false) => {
		setFresh(isNew);
		setGuide(false);
		if (!covered.current) place.current = window.scrollY;
		setOpen(s);
		history.pushState(null, "", specimenPath(s) + location.search + location.hash);
		pushed.current = true;
	}, []);
	/** Caught where it lives, which is what puts it in the guide. */
	const meet = useCallback(
		(s: Specimen) => {
			const isNew = !found.has(s.id);
			openSpecimen(s, isNew);
			if (!isNew) return;
			const next = new Set(found).add(s.id);
			storeFound(next);
			setFound(next);
		},
		[found, openSpecimen],
	);
	/** What Baggie says when he is poked: somebody still to be found. */
	const hint = useCallback(() => {
		const left = SPECIMENS.filter((s) => !found.has(s.id));
		if (!left.length) return "you found everyone. i'm out of hints!";
		const s = left[Math.floor(Math.random() * left.length)];
		return `you haven't met ${s.name} yet. look ${LEVELS.find((l) => l.id === s.level)?.where}.`;
	}, [found]);
	const lookUp = useCallback((s: Specimen) => openSpecimen(s), [openSpecimen]);
	const openGuide = useCallback(() => {
		place.current = window.scrollY;
		setGuide(true);
		history.pushState({ guide: true }, "");
		pushed.current = true;
	}, []);
	const goBack = useCallback(() => {
		if (leaving.current) return;
		leaving.current = true;
		history.back();
	}, []);
	const closeSpecimen = useCallback(() => {
		if (pushed.current || leaving.current) {
			goBack();
			return;
		}
		setOpen(null);
		history.pushState(null, "", "/" + location.search + location.hash);
	}, [goBack]);

	useEffect(() => {
		// Following a # link lands here too, with nothing open to close.
		const onPop = () => {
			const s = specimenAt(location.pathname);
			const inGuide = !s && (history.state as { guide?: boolean } | null)?.guide === true;
			const was = covered.current;
			setOpen(s);
			setGuide(inGuide);
			leaving.current = false;
			pushed.current = inGuide;
			if (s || inGuide || !was) return;
			// The page is locked behind an open card, so the browser cannot put
			// it back where it was and goes to the address's # instead.
			const top = place.current;
			const then = afterwards.current ?? (() => window.scrollTo({ top, behavior: "instant" }));
			afterwards.current = null;
			requestAnimationFrame(() => requestAnimationFrame(then));
		};
		window.addEventListener("popstate", onPop);
		return () => window.removeEventListener("popstate", onPop);
	}, []);

	useEffect(() => {
		document.title = pageMeta(open).title;
	}, [open]);

	// A layout effect, so the greeting is up before the hydrated page paints.
	// Someone who followed a link to one specimen came for that specimen:
	// the greeting waits for their first look at the front page.
	useLayoutEffect(() => {
		setGate(!specimenAt(path) && !hasBeenGreeted() ? "open" : "done");
	}, [path]);
	// index.html blanks the page for a first visit until this script is in
	// charge of it. See the gate cover in index.css.
	useEffect(() => {
		document.documentElement.removeAttribute("data-gate");
	}, []);

	useEffect(() => {
		if (!open) return;
		const all = fresh && found.size === SPECIMENS.length;
		const line = all ? "that's all of them! the whole guide, full!" : open.quip;
		if (line) bagwormQuip(document.getElementById("specimen-card-title"), line);
	}, [open, fresh, found]);

	const dismissGate = useCallback(() => {
		markGreeted();
		setGate("done");
		// The button that had the focus has gone, so a keyboard starts at the top.
		document.getElementById("surface")?.focus({ preventScroll: true });
	}, []);

	return (
		<div className="min-h-screen overflow-x-clip bg-theme-bg pb-12 text-theme-text antialiased">
			{/* The tank is two dozen tab stops; this jumps past them. */}
			<a
				href="#collection"
				className="fixed left-4 top-4 z-[80] -translate-y-24 bg-theme-accent px-4 py-2 font-medium text-theme-bg focus:translate-y-0"
			>
				Skip to the collection
			</a>
			<header id="surface" tabIndex={-1} className="relative outline-hidden">
				<Vivarium onOpen={meet} />
				{/* At the side of the window there is no room for it on touch. */}
				{coarse && (
					<div className="absolute left-3 top-3 z-[46]">
						<SettingsButton currentTheme={theme} onThemeChange={setTheme} below />
					</div>
				)}
			</header>

			<div className="underground relative">
				<Roots />
				<main className="relative">
					<Cave level="topsoil">
						<Ledge from="left" reach="w-[92%] lg:w-[90%]" lives={["leafcutter-ant"]} onMeet={meet} className="pt-16">
							<h1
								className="display-heavy !pb-0 [overflow-wrap:anywhere] text-[min(clamp(3.2rem,11vw,12rem),17vw)] !leading-[0.74] text-theme-text-primary"
							>
							Smiduweorc
							</h1>
						</Ledge>
						<Ledge from="right" reach="w-[94%] lg:w-[66%]" lives={["npm-package-template", "fishhook-ant"]} onMeet={meet} className="mt-6 lg:mt-2">
							<div className="max-w-[34rem] pb-5">
								<p className="font-hand text-[clamp(1.25rem,1.8vw,1.75rem)] text-theme-accent">
								Half Code, Half Insect Documentary.
								</p>
								<p className="mt-2 text-lg leading-relaxed text-theme-text">
								Tools built from the code we got tired of writing twice. Most are named after an
								animal that does something similar. The rule: if you have to think about the tool,
								the tool isn&apos;t finished. (We do not focus on cybersecurity.)
								</p>
								<p className="mt-4 flex flex-wrap gap-3">
									<a href="#talking" className="quiet-button inline-flex items-center">
									see how machines talk
									</a>
									<a href="#collection" className="quiet-button inline-flex items-center">
									look something up
									</a>
								</p>
							</div>
						</Ledge>
						<Ledge from="left" reach="w-[88%] lg:w-[56%]" lives={["py-package-template"]} onMeet={meet} className="mt-10 lg:-mt-24">
							<Told>The cocoons are our templates: empty projects, ready to start from.</Told>
						</Ledge>
					</Cave>

					<Chapter id="talking" title="how machines talk" line="stop here a minute. press start, i'll walk you through it.">
						<TalkingFold onOpen={lookUp} />
					</Chapter>

					<section
						id="collection"
						aria-labelledby="collection-title"
						data-bagworm-line="type what you need in there."
						className="relative"
					>
						<BaitTrail onOpen={lookUp} found={found} />
					</section>

					<Chapter id="food-web" title="food web" line="it's a family tree. a weird one. want it in pieces? press the button.">
						<p className="mb-5 max-w-[60ch] text-theme-text">
						This is about the projects, and not who eats whom. A solid line means one was
						made from the other. A dashed line means it passes a job on.
						</p>
						<FoodWeb onOpen={lookUp} />
					</Chapter>

					<Cave level="roots">
						<Ledge from="right" reach="w-[90%] lg:w-[68%]" lives={["go-lib-templates", "rove-beetle"]} onMeet={meet} className="pt-16">
							<Told>RoveBeetle writes API clients. It knows eleven protocols.</Told>
						</Ledge>
						<Ledge from="left" reach="w-[90%] lg:w-[60%]" lives={["burying-beetle", "kernel-ci", "nodeaddons"]} onMeet={meet} className="mt-14 lg:mt-4">
							<Told>burying-beetle keeps deleted things deleted.</Told>
						</Ledge>
					</Cave>

					<Chapter id="opinions" title="opinions" line="the boring-but-true bit.">
						<p className="mb-10 mt-4 max-w-[60ch] text-theme-text">
						Written down so they can be argued with, not so they can be admired.
						</p>
						<Opinions />
						<p className="mt-10 max-w-[62ch] text-theme-text">
						This is my fun corner of the internet. In a professional environment I will never use these libraries without approval, I am unlikely to ever suggest using them, and I would never impose my own ideals and goals on anyone.
						</p>
					</Chapter>

					<Cave level="deep">
						<Ledge from="left" reach="w-[90%] lg:w-[58%]" lives={["termite", "black-garden-ants"]} onMeet={meet} className="pt-16">
							<Told>Termite is archived. You can still read the code.</Told>
						</Ledge>
						<Ledge from="right" reach="w-[92%] lg:w-[66%]" lives={["rust-crate-template", "flutter-dep-template"]} hangs="repletes" onMeet={meet} className="mb-[clamp(7rem,12vw,12rem)] mt-14 lg:mt-6">
							<Told>Repletes hangs under this ledge. It stores answers for the next time you ask.</Told>
						</Ledge>
					</Cave>

					<Chapter id="elsewhere" title="elsewhere" line="the doors out. don't be a stranger.">
						<p className="mt-4 max-w-[60ch] text-theme-text">
						It is all public. Issues and pull requests get read, and nothing here is too
						precious to argue about. There is no contact form. The issue tracker is the
						contact form.
						</p>
						<a href={ORG_URL} target="_blank" rel="noopener noreferrer" className="big-link mt-4 text-xl">
						the org on GitHub
						</a>
					</Chapter>
				</main>

				<footer
					className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-[6vw] pb-16 pt-8 sm:pr-28"
				>
					<p className="font-mono text-xs text-theme-text-secondary">
					smiduweorc / <span className="italic">smiþ-weorc</span>, OE. smith-work. est. 2026
					</p>
					<p className="font-hand -rotate-2 text-lg text-theme-text-secondary">
					kept by Baggie Da Bagworm
					</p>
				</footer>
			</div>

			<BeetleNav />
			<FieldGuideButton found={found.size} onOpen={openGuide} />
			<FieldGuide
				open={guide}
				found={found}
				onClose={goBack}
				onOpen={lookUp}
				onLook={(s) => {
					afterwards.current = () => pointOut(s);
					goBack();
				}}
			/>

			{gate === "open" && <BagwormGate onDone={dismissGate} />}
			{gate === "done" && (
				<BagwormParked sceneKey={open ? `card:${open.id}` : "collection"} hint={hint} />
			)}

			<SpecimenCard specimen={open} fresh={fresh} onClose={closeSpecimen} />

			{!coarse && (
				<div className="corner-tools fixed bottom-28 right-5 z-[45]">
					<SettingsButton currentTheme={theme} onThemeChange={setTheme} />
				</div>
			)}
		</div>
	);
}

export default App;
