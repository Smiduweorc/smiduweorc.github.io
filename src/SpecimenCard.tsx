import { useRef, useState } from "react";
import { Plate } from "./vivarium/artwork";
import {
	KIND_META,
	SPECIMENS,
	installOf,
	pageOf,
	type Specimen,
} from "./specimens";
import { Name } from "./Name";
import { useDialog } from "./dialog";
import { useMediaQuery } from "./media";

// On a phone the full pitch is a wall of text above the facts most people
// open the card for, so it is folded to a preview of about this many letters.
const PREVIEW_CHARS = 220;

/** Cut at a word boundary, never mid-word. */
function Description({ text }: { text: string }) {
	const narrow = useMediaQuery("(max-width: 639px)");
	const [open, setOpen] = useState(false);
	const foldable = narrow && text.length > PREVIEW_CHARS;
	const shown =
		foldable && !open
			? text.slice(0, text.lastIndexOf(" ", PREVIEW_CHARS)).replace(/[\s,;:.]+$/, "") + "..."
			: text;
	return (
		<div>
			<p className="leading-7 text-theme-text">{shown}</p>
			{foldable && (
				<button
					type="button"
					onClick={() => setOpen((v) => !v)}
					aria-expanded={open}
					className="font-hand mt-1 py-2 text-theme-accent underline decoration-theme-accent/40 underline-offset-4"
				>
					{open ? "fold it back up" : "read the rest"}
				</button>
			)}
		</div>
	);
}

export function SpecimenCard({
	specimen,
	fresh,
	onClose,
}: {
	specimen: Specimen | null;
	/** Just caught for the first time. */
	fresh: boolean;
	onClose: () => void;
}) {
	const cardRef = useRef<HTMLDivElement>(null);
	useDialog(specimen !== null, cardRef, onClose);

	if (!specimen) return null;

	const meta = KIND_META[specimen.kind];
	const install = installOf(specimen);
	const rows: [string, string][] = [
		["order", specimen.taxonomy.order],
		["habitat", specimen.taxonomy.habitat],
		["diet", specimen.taxonomy.diet],
		...(specimen.taxonomy.stage ? [["stage", specimen.taxonomy.stage] as [string, string]] : []),
		["first described", specimen.taxonomy.described],
	];

	return (
		// Centre inside a min-h-full wrapper, not on the scroll container: on a short
		// window that pins the title out of reach.
		<div
			role="dialog"
			aria-modal="true"
			aria-labelledby="specimen-card-title"
			className="fixed inset-0 z-[70] overflow-y-auto"
		>
			<button
				type="button"
				tabIndex={-1}
				aria-label="Close"
				onClick={onClose}
				className="fixed inset-0 cursor-default bg-black/70"
			/>

			<div className="flex min-h-full items-center justify-center sm:p-6">
				<div ref={cardRef} className="relative z-10 w-full max-w-3xl border-2 border-theme-border bg-theme-panel px-6 pb-8 pt-5 sm:px-10">
					{/* A link home, so a specimen's own page can still be
					    closed where the script has not loaded. It stays in the
					    window however far down the card somebody has read. */}
					<div className="sticky top-3 z-20 -mr-2 flex h-0 justify-end sm:-mr-6">
						<a
							href="/"
							onClick={(e) => {
								e.preventDefault();
								onClose();
							}}
							className="quiet-button inline-flex h-11 items-center bg-theme-panel"
						>
							close
						</a>
					</div>
					{fresh && (
						<p className="font-hand -rotate-2 text-xl text-theme-accent">
							new! page {pageOf(specimen)} of {SPECIMENS.length}
						</p>
					)}
					<Plate
						artwork={specimen.art}
						className="mx-auto mb-6 mt-8 h-[clamp(9rem,30vh,17rem)] w-full max-w-xl text-theme-text-primary"
					/>
					<h2
						id="specimen-card-title"
						className="font-display text-[clamp(2.2rem,6vw,3.5rem)] font-bold leading-none text-theme-text-primary [overflow-wrap:anywhere]"
					>
						<Name>{specimen.name}</Name>
					</h2>
					<p className="mt-2 text-theme-text-secondary">
						<span className="italic">{specimen.binomial}, </span>
						{meta.title.toLowerCase()}
					</p>
					<p className="mt-5 text-xl leading-snug text-theme-text-primary">{specimen.plain}</p>
					<p className="mt-2 leading-snug text-theme-text">{specimen.tagline}</p>
					{install && (
						<p className="mt-4 w-fit max-w-full bg-theme-bg px-3 py-2 font-mono text-sm text-theme-text-primary [overflow-wrap:anywhere]">
							{install}
						</p>
					)}
					<div className="mb-5 mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1 text-lg">
						{specimen.links.map((l) => (
							<a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="big-link">
								{l.label}
							</a>
						))}
					</div>

					{/* keyed so a different card starts folded again */}
					<Description key={specimen.id} text={specimen.description} />

					<dl className="my-6 grid gap-x-6 gap-y-2 sm:grid-cols-[8rem_1fr]">
						{rows.map(([label, value]) => (
							<div key={label} className="sm:contents">
								<dt className="text-sm leading-6 text-theme-text-secondary">{label}</dt>
								<dd className="min-w-0 text-theme-text-primary">{value}</dd>
							</div>
						))}
					</dl>

					<p className="text-sm leading-relaxed text-theme-text-secondary">
						{specimen.tags.join(", ")}
					</p>
					<p className="font-hand mt-5 text-lg leading-snug text-theme-accent">{specimen.note}</p>
				</div>
			</div>
		</div>
	);
}
