// Specimen artwork. Most repos ship a hand-drawn side-on study at assets/logo.png
// (or .jpeg). Those are white line art on near-black, so build-artwork.py turns them
// into alpha masks painted with currentColor: one file per animal, not one per theme.
// The repos with no logo get a plain SVG in the same line style. They are deliberately
// legless (a cocoon and a grub), so they can never be caught drawing six legs wrong.

export type Artwork =
	| { kind: "mask"; src: string; ratio: number; hangs?: boolean }
	| {
			kind: "line";
			draw: "cocoon" | "grub";
			ratio: number;
			hangs?: boolean;
	  };

// Ratios are the trimmed mask dimensions printed by build-artwork.py. They
// only exist so layout can reserve the right box before the image loads.
export const ARTWORK = {
	lacewing: {
		kind: "mask",
		src: "/collection/lacewing.png",
		ratio: 693 / 317,
	},
	cephalote: {
		kind: "mask",
		src: "/collection/cephalote.png",
		ratio: 682 / 489,
	},
	bagworm: {
		kind: "mask",
		src: "/collection/bagworm.png",
		ratio: 171 / 148,
	},
	// Drawn from above, and nearly twice as high as it is wide.
	termite: {
		kind: "mask",
		src: "/collection/termite.png",
		ratio: 200 / 345,
	},
	// Same orange-on-near-black treatment as Termite: the linework masks as
	// linework and the filled abdomen as a solid shape.
	firefly: {
		kind: "mask",
		src: "/collection/firefly.png",
		ratio: 572 / 330,
	},
	// Cropped below the rule it hangs from, so what is left is the ant and
	// the honeypot abdomen. See scripts/build-artwork.py for why.
	//
	// It is the one drawing of an animal that is not standing up: a replete
	// spends its life hanging from the roof of the nest, and the logo draws
	// it that way, feet up. Plate turns it over wherever there is nothing for
	// it to hang from.
	repletes: {
		kind: "mask",
		src: "/collection/repletes.png",
		ratio: 620 / 330,
		hangs: true,
	},
	aphid: {
		kind: "mask",
		src: "/collection/aphid.png",
		ratio: 456 / 211,
	},
	"dung-beetle": {
		kind: "mask",
		src: "/collection/dung-beetle.png",
		ratio: 550 / 367,
	},
	mycocepurus: {
		kind: "mask",
		src: "/collection/mycocepurus.png",
		ratio: 681 / 347,
	},
	// The heaviest stroke in the collection and the fewest of them: a stick
	// insect is mostly legs. That is what lets it pass for a twig.
	phasmid: {
		kind: "mask",
		src: "/collection/phasmid.png",
		ratio: 396 / 208,
	},
	// Drawn from above, wings spread. The wing mesh comes through as texture.
	antlion: {
		kind: "mask",
		src: "/collection/antlion.png",
		ratio: 900 / 559,
	},
	// Side-on, carrying its leaf over its back.
	"leafcutter-ant": {
		kind: "mask",
		src: "/collection/leafcutter-ant.png",
		ratio: 409 / 226,
	},
	// Drawn from above. The abdomen runs off the bottom of the frame.
	darter: {
		kind: "mask",
		src: "/collection/darter.png",
		ratio: 739 / 514,
	},
	bollworm: {
		kind: "mask",
		src: "/collection/bollworm.png",
		ratio: 573 / 399,
	},
	// Perched on a twig. The cut takes the lower of the two perch lines, so only
	// the twig it sits on is left.
	argia: {
		kind: "mask",
		src: "/collection/argia.png",
		ratio: 573 / 261,
	},
	"fishhook-ant": {
		kind: "mask",
		src: "/collection/fishhook-ant.png",
		ratio: 668 / 403,
	},
	"burying-beetle": {
		kind: "mask",
		src: "/collection/burying-beetle.png",
		ratio: 341 / 335,
	},
	// Same scene as Repletes, rule and starfield, but the stars are all round
	// the body, so build-artwork.py despeckles it instead of cropping.
	"rove-beetle": {
		kind: "mask",
		src: "/collection/rove-beetle.png",
		ratio: 477 / 228,
	},
	// Drawn from above with its wings open, in a single-weight line. It comes
	// from the repo's SVG rather than logo.png, rendered and masked by hand:
	// dark line on dark, so it is inverted before luminance becomes alpha.
	monarch: {
		kind: "mask",
		src: "/collection/monarch.png",
		ratio: 726 / 368,
	},
	cocoon: { kind: "line", draw: "cocoon", ratio: 120 / 76 },
	grub: { kind: "line", draw: "grub", ratio: 120 / 76 },
} as const satisfies Record<string, Artwork>;

export type ArtworkKey = keyof typeof ARTWORK;

/** Width / height, so callers can reserve the right box before it loads. */
export const artworkRatio = (key: ArtworkKey): number => ARTWORK[key].ratio;

// By specimen id. Side-on drawings with their head on the left, mirrored to go
// right. The ones not listed face right, or are drawn from above.
export const FACES_LEFT = new Set([
	"cephalote",
	"burying-beetle",
	"fishhook-ant",
	"dung-beetle-template",
	"firefly",
	"leafcutter-ant",
	"mycocepurus",
	"repletes",
]);
export const FROM_ABOVE = new Set(["antlion", "darter", "termite", "monarch"]);

/** True for a drawing of an animal that hangs by its feet. */
const artworkHangs = (key: ArtworkKey): boolean =>
	"hangs" in ARTWORK[key] && ARTWORK[key].hangs === true;


// Single stroke weight, no fills, to sit beside the real logos without
// looking like they came from a different collection.
function Cocoon({ className = "" }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 120 76"
			className={className}
			fill="none"
			stroke="currentColor"
			strokeWidth={1.8}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M60 6 L60 16" />
			<path d="M52 7 C 58 11, 62 11, 68 7" />
			<path d="M60 16 C 84 22, 94 40, 88 56 C 83 68, 70 72, 60 72 C 50 72, 37 68, 32 56 C 26 40, 36 22, 60 16 Z" />
			<path d="M38 34 C 52 39, 68 39, 82 34" opacity="0.7" />
			<path d="M34 45 C 50 51, 70 51, 86 45" opacity="0.7" />
			<path d="M37 56 C 51 61, 69 61, 83 56" opacity="0.7" />
			<path d="M52 22 C 46 34, 46 50, 52 62" opacity="0.5" />
			<path d="M68 22 C 74 34, 74 50, 68 62" opacity="0.5" />
		</svg>
	);
}

function Grub({ className = "" }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 120 76"
			className={className}
			fill="none"
			stroke="currentColor"
			strokeWidth={1.8}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M96 34 C 100 20, 88 10, 68 12 C 44 14, 22 24, 16 42 C 12 56, 24 66, 44 66 C 68 66, 90 54, 96 40" />
			<path d="M96 40 C 92 46, 84 50, 76 51" />
			<path d="M78 13 C 72 24, 71 40, 76 51" opacity="0.7" />
			<path d="M62 15 C 55 27, 54 48, 60 62" opacity="0.7" />
			<path d="M46 20 C 39 32, 38 52, 44 66" opacity="0.7" />
			<path d="M31 28 C 25 38, 25 52, 30 62" opacity="0.7" />
			<circle cx="99" cy="30" r="1.6" fill="currentColor" stroke="none" />
			<path d="M102 26 C 107 23, 111 22, 114 23" opacity="0.8" />
		</svg>
	);
}

export function Plate({
	artwork,
	className = "",
	alt = "",
	hanging = false,
	style,
}: {
	artwork: ArtworkKey;
	/** There is something for it to hang from. Without this, an animal that
	 *  was drawn hanging is stood on its feet. */
	hanging?: boolean;
	className?: string;
	alt?: string;
	style?: React.CSSProperties;
}) {
	const art = ARTWORK[artwork];

	if (art.kind === "line") {
		const Draw = art.draw === "cocoon" ? Cocoon : Grub;
		return <Draw className={className} />;
	}

	// A mask painted in currentColor: the drawing inherits the theme the same
	// way the text around it does.
	return (
		<span
			role={alt ? "img" : undefined}
			aria-label={alt || undefined}
			aria-hidden={alt ? undefined : true}
			className={"plate block bg-current " + className}
			style={{
				scale: artworkHangs(artwork) && !hanging ? "1 -1" : undefined,
				...style,
				maskImage: `url(${art.src})`,
				WebkitMaskImage: `url(${art.src})`,
				maskRepeat: "no-repeat",
				WebkitMaskRepeat: "no-repeat",
				maskPosition: "center",
				WebkitMaskPosition: "center",
				maskSize: "contain",
				WebkitMaskSize: "contain",
			}}
		/>
	);
}
