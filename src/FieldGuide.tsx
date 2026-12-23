// The field guide: a page for every animal, blank until it has been met in the
// wild. The levels run down it in the order they run down the site.

import { useEffect, useRef, useState } from "react";
import { useDialog } from "./dialog";
import { Name } from "./Name";
import { SpecimenLink } from "./SpecimenLink";
import { LEVELS, SPECIMENS, atLevel, pageOf, type Specimen } from "./specimens";
import { Plate } from "./vivarium/artwork";

export function FieldGuideButton({ found, onOpen }: { found: number; onOpen: () => void }) {
	// A phone has no margin to keep it in, so it steps aside while somebody
	// reads down the page and comes back when they scroll up.
	const [away, setAway] = useState(false);
	useEffect(() => {
		let last = window.scrollY;
		const onScroll = () => {
			const y = window.scrollY;
			if (Math.abs(y - last) < 8) return;
			setAway(y > last && y > 200);
			last = y;
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);
	return (
		<button
			type="button"
			data-away={away || undefined}
			onClick={onOpen}
			aria-label={`Field guide, ${found} of ${SPECIMENS.length} found`}
			className="quiet-button fixed right-3 top-3 z-[45] flex items-center gap-2.5 bg-theme-bg transition-transform duration-300 focus-visible:translate-y-0 motion-reduce:transition-none max-sm:data-[away]:-translate-y-20 sm:right-5 sm:top-4"
		>
			<svg viewBox="0 0 26 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="h-5 w-6" aria-hidden="true">
				<path d="M13 4 C 10 1, 5 1, 2 2 L2 18 C 5 17, 10 17, 13 20 C 16 17, 21 17, 24 18 L24 2 C 21 1, 16 1, 13 4 Z M13 4 L13 20" />
			</svg>
			<span className="max-sm:hidden">field guide</span>
			{/* Keyed, so it jumps when there is one more. */}
			<span key={found} className={"font-mono text-sm " + (found > 0 ? "found-one" : "")}>
				{found}/{SPECIMENS.length}
			</span>
		</button>
	);
}

export function FieldGuide({
	open,
	found,
	onClose,
	onOpen,
	onLook,
}: {
	open: boolean;
	found: ReadonlySet<string>;
	onClose: () => void;
	onOpen: (s: Specimen) => void;
	/** Go to an animal that has not been found. */
	onLook: (s: Specimen) => void;
}) {
	const box = useRef<HTMLDivElement>(null);
	useDialog(open, box, onClose);
	if (!open) return null;
	const all = found.size === SPECIMENS.length;
	return (
		<div
			ref={box}
			role="dialog"
			aria-modal="true"
			aria-labelledby="guide-title"
			className="fixed inset-0 z-[65] overflow-y-auto bg-theme-bg"
		>
			<div className="px-[6vw] pb-8 pt-8">
				<button type="button" onClick={onClose} className="quiet-button fixed right-3 top-3 z-10 bg-theme-bg sm:right-5 sm:top-5">
					close
				</button>
				<h2 id="guide-title" className="stratum-title pr-24">
					field guide
				</h2>
				<p className="mt-2 max-w-[56ch] text-theme-text">
					{all
						? "You found all of them."
						: `${found.size} of ${SPECIMENS.length} found. Click an animal in the tank or on the ledges to add it. Opening it from the search does not count.`}
				</p>
			</div>
			{LEVELS.map(({ id, where }, i) => (
				<section key={id} aria-label={where} className="stratum px-[6vw] pb-12 pt-8" data-layer={i}>
					<h3 className="text-theme-text">{where}</h3>
					<ul className="mt-4 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-5 lg:grid-cols-7">
						{atLevel(id).map((s) => {
							const page = String(pageOf(s)).padStart(2, "0");
							const plate = (known: boolean) => (
								<>
									<span className="font-mono text-xs text-theme-text">{page}</span>
									<Plate artwork={s.art} className={"mt-1 aspect-[3/2] w-full " + (known ? "text-theme-text-primary" : "guide-blank")} />
								</>
							);
							return (
								<li key={s.id}>
									{found.has(s.id) ? (
										<SpecimenLink specimen={s} onOpen={onOpen} className="group block">
											{plate(true)}
											<span className="font-display mt-1 block font-semibold leading-tight text-theme-text-primary [overflow-wrap:anywhere] group-hover:text-theme-accent">
												<Name>{s.name}</Name>
											</span>
										</SpecimenLink>
									) : (
										<button
											type="button"
											aria-label={`Page ${page}, not found yet. Go and look ${where}.`}
											onClick={() => onLook(s)}
											className="group block w-full text-left"
										>
											{plate(false)}
											<span className="mt-1 block text-sm leading-tight text-theme-text underline decoration-transparent underline-offset-4 group-hover:decoration-current">
												go and look
											</span>
										</button>
									)}
								</li>
							);
						})}
					</ul>
				</section>
			))}
		</div>
	);
}
