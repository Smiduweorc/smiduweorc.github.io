// The tank's furniture: a dead branch, ferns, grass, a vine and the dung beetle's cave.
// Placeholder drawings: the house rule is that the site carries no art grml did not draw.
// Swap one by replacing its component. Nothing outside this file knows the paths.
// The paths are hand-wobbled, because a perfect curve beside a hand-drawn insect reads as clip art.

const stroke = {
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	// One screen weight whatever size the drawing is stretched to, so a tall
	// branch and a small tuft are drawn with the same pen.
	vectorEffect: "non-scaling-stroke",
} as const;

/** A bare branch planted by the cave, tall enough to reach the lid. */
function Branch({ className = "" }: { className?: string }) {
	return (
		<svg viewBox="0 0 220 400" className={className} aria-hidden="true">
			<path
				d="M58 400 C 60 340, 52 300, 62 250 C 70 210, 66 160, 78 112 C 86 80, 92 52, 104 18 L 116 30 C 108 66, 104 98, 98 128 C 88 176, 90 222, 84 262 C 76 310, 82 352, 84 400 Z"
				className="fill-current"
			/>
			<g {...stroke}>
				<path d="M58 400 C 60 340, 52 300, 62 250 C 70 210, 66 160, 78 112 C 86 80, 92 52, 104 18" />
				<path d="M84 400 C 82 352, 76 310, 84 262 C 90 222, 88 176, 98 128 C 104 98, 108 66, 116 30" />
				<path d="M66 360 C 70 352, 72 346, 70 338" opacity="0.6" />
				<path d="M74 300 C 77 292, 78 286, 76 280" opacity="0.6" />
				<path d="M80 206 C 84 198, 85 192, 83 186" opacity="0.6" />
				<path d="M88 236 C 114 222, 140 210, 176 204 C 188 202, 198 196, 206 188" />
				<path d="M92 226 C 116 216, 138 202, 170 196" />
				<path d="M150 206 C 156 190, 158 176, 170 162" />
				<path d="M96 150 C 74 132, 52 124, 22 122" />
				<path d="M94 140 C 72 126, 50 116, 26 114" />
				<path d="M48 120 C 40 104, 38 92, 30 80" />
				<path d="M106 94 C 126 82, 146 78, 168 80" />
				<path d="M138 80 C 146 70, 150 60, 160 52" />
				<path d="M176 204 C 186 214, 198 214, 206 206 C 198 198, 186 196, 176 204 Z" />
				<path d="M168 162 C 172 150, 182 146, 190 148 C 188 158, 178 164, 168 162 Z" />
				<path d="M30 80 C 22 70, 24 60, 30 54 C 36 62, 36 72, 30 80 Z" />
				<path d="M160 52 C 168 42, 178 42, 184 46 C 178 54, 168 56, 160 52 Z" />
			</g>
		</svg>
	);
}

function Fern({ className = "" }: { className?: string }) {
	return (
		<svg viewBox="0 0 160 170" className={className} aria-hidden="true">
			<g {...stroke}>
				<path d="M78 170 C 76 130, 60 92, 26 62" />
				<path d="M70 120 C 58 116, 48 106, 44 96" />
				<path d="M62 100 C 50 96, 40 88, 36 78" />
				<path d="M74 140 C 64 138, 52 132, 46 122" />
				<path d="M58 106 C 62 94, 62 84, 58 74" />
				<path d="M66 128 C 74 118, 76 108, 74 96" />
				<path d="M44 80 C 48 70, 48 62, 44 54" />
				<path d="M82 170 C 86 124, 102 90, 138 64" />
				<path d="M90 120 C 102 116, 112 108, 118 98" />
				<path d="M98 100 C 110 98, 120 90, 126 80" />
				<path d="M86 140 C 98 138, 108 132, 114 122" />
				<path d="M100 104 C 98 92, 100 82, 106 74" />
				<path d="M80 170 C 80 140, 82 112, 86 92 C 90 74, 104 70, 106 82 C 108 92, 96 94, 96 86" />
			</g>
		</svg>
	);
}

function Tuft({ className = "" }: { className?: string }) {
	return (
		<svg viewBox="0 0 80 70" className={className} aria-hidden="true">
			<g {...stroke}>
				<path d="M20 70 C 18 52, 12 38, 4 26" />
				<path d="M30 70 C 30 48, 34 28, 30 6" />
				<path d="M38 70 C 42 54, 50 42, 60 34" />
				<path d="M46 70 C 50 56, 62 50, 76 48" />
				<path d="M26 70 C 22 60, 18 54, 12 50" />
			</g>
		</svg>
	);
}

function Vine({ className = "", stretch = false }: { className?: string; stretch?: boolean }) {
	return (
		<svg
			viewBox="0 0 60 220"
			className={className}
			aria-hidden="true"
			preserveAspectRatio={stretch ? "none" : undefined}
		>
			<g {...stroke}>
				<path d="M30 0 C 22 30, 40 56, 30 86 C 22 110, 38 136, 30 164 C 26 182, 32 200, 28 214" />
				<path d="M30 40 C 40 34, 50 36, 54 42 C 46 48, 36 48, 30 40 Z" />
				<path d="M30 92 C 20 86, 10 88, 6 94 C 14 100, 24 100, 30 92 Z" />
				<path d="M32 140 C 42 134, 52 136, 56 142 C 48 148, 38 148, 32 140 Z" />
				<path d="M29 190 C 20 186, 12 188, 8 194 C 16 198, 24 198, 29 190 Z" />
			</g>
		</svg>
	);
}

export function Scenery() {
	return (
		<>
			<WideScenery />
			<TallScenery />
		</>
	);
}

// Which one shows is CSS's call, on the same rule as the tank's height, so
// the prerendered page is already right before any script runs.
const WIDE = "max-[700px]:portrait:hidden";
const TALL = "hidden max-[700px]:portrait:block";

// The tall tank's levels, as shares of its width and height. The vivarium
// walks the animals on these same numbers, so the drawing and the walking
// cannot drift apart.
/** The ground's share of a tall tank. */
export const GROUND_BAND_TALL = 0.12;
/** How deep a bridge's deck is, as a share of the tank's height. */
export const BRIDGE_BAND = 0.035;
/** Level 1 and up: where each bridge's deck meets its front edge, and how
 *  far across it reaches. Each is fixed to one wall. */
export const BRIDGES = [
	{ deck: 0.66, x0: 0, x1: 0.8 },
	{ deck: 0.4, x0: 0.2, x1: 1 },
] as const;
/** Ladders, each from one level to the next one up, at this share of the width. */
export const LADDERS = [
	{ x: 0.68, lower: 0, upper: 1 },
	{ x: 0.32, lower: 1, upper: 2 },
] as const;
/** The depth on a level where a ladder stands, 0 front to 1 back. */
export const LADDER_DEPTH = 0.5;
/** Matches WALL_PAD in Vivarium.tsx: the ground's front edge, in px. */
const GROUND_PAD = 8;

const pct = (v: number) => `${v * 100}%`;

/** Where the feet are at LADDER_DEPTH on a level, as a CSS top. */
function levelTop(level: number): string {
	if (level === 0) {
		return `calc(100% - ${GROUND_PAD}px - ${pct(GROUND_BAND_TALL * LADDER_DEPTH)})`;
	}
	return pct(BRIDGES[level - 1].deck - BRIDGE_BAND * LADDER_DEPTH);
}

/** A plank bridge: the deck seen from a little above, its front board, and
 *  the brackets holding it to the wall. */
function Bridge({ deck, x0, x1 }: { deck: number; x0: number; x1: number }) {
	const fromLeft = x0 === 0;
	return (
		<div
			className="absolute"
			style={{
				left: pct(x0),
				width: pct(x1 - x0),
				top: pct(deck - BRIDGE_BAND),
				height: pct(BRIDGE_BAND + 0.03),
			}}
		>
			<svg viewBox="0 0 300 40" preserveAspectRatio="none" className="h-full w-full">
				{/* The deck, and the gaps between its planks. */}
				<path d="M0 1 L300 0 L300 21 L0 22 Z" className="fill-current opacity-25" />
				<g {...stroke} opacity={0.5}>
					{[38, 81, 119, 163, 204, 246].map((x) => (
						<path key={x} d={`M${x} 1 L${x + 2} 21`} />
					))}
				</g>
				{/* The front board. */}
				<path d="M0 22 L300 21 L300 34 L0 35 Z" className="fill-current opacity-55" />
				<g {...stroke}>
					<path d="M0 22 C 80 21, 200 22, 300 21" />
					<path d="M0 35 C 90 34, 210 35, 300 34" />
				</g>
			</svg>
			{/* A bracket under the wall end, and a post under the free one. */}
			<svg
				viewBox="0 0 40 40"
				className="absolute top-full h-10 w-10"
				style={fromLeft ? { left: 0 } : { right: 0, transform: "scaleX(-1)" }}
			>
				<g {...stroke}>
					<path d="M2 0 L2 38 M2 36 C 14 26, 26 12, 36 2" />
				</g>
			</svg>
		</div>
	);
}

/** Two rails and rungs, from one level's feet line to the next. */
function Ladder({ x, lower, upper }: { x: number; lower: number; upper: number }) {
	const rungs = 7;
	return (
		<div
			className="absolute w-7 -translate-x-1/2"
			style={{
				left: pct(x),
				top: `calc(${levelTop(upper)} - 6px)`,
				bottom: `calc(100% - ${levelTop(lower)})`,
			}}
		>
			<svg viewBox="0 0 28 100" preserveAspectRatio="none" className="h-full w-full">
				<g {...stroke}>
					<path d="M3 0 C 4 30, 2 70, 3 100" />
					<path d="M25 0 C 24 34, 26 66, 25 100" />
					{Array.from({ length: rungs }, (_, i) => {
						const y = ((i + 0.6) / rungs) * 100;
						return <path key={i} d={`M3 ${y} L25 ${y + 1}`} />;
					})}
				</g>
			</svg>
		</div>
	);
}

/** A phone held upright: the floor is split into levels, two bridges and
 *  the ground, joined by ladders, so the walkers are spread up the glass
 *  instead of piled on one strip of dirt where no finger can pick them out. */
function TallScenery() {
	return (
		<div
			aria-hidden="true"
			className={"pointer-events-none absolute inset-0 text-theme-border " + TALL}
		>
			<Vine stretch className="absolute right-[6%] top-0 h-[30%] w-[12%] -scale-x-100" />
			<Vine stretch className="absolute left-[8%] top-0 h-[20%] w-[10%]" />
			{BRIDGES.map((b, i) => (
				<Bridge key={i} {...b} />
			))}
			{LADDERS.map((l, i) => (
				<Ladder key={i} {...l} />
			))}
			<Fern className="absolute bottom-0 left-[30%] h-[9%] w-auto" />
			<Tuft className="absolute bottom-0 left-[12%] h-[5%] w-auto" />
			<Tuft className="absolute bottom-0 left-[50%] h-[4%] w-auto -scale-x-100" />
			<Substrate className="h-[15%]" />
		</div>
	);
}

function WideScenery() {
	return (
		<div
			aria-hidden="true"
			className={"pointer-events-none absolute inset-0 text-theme-border " + WIDE}
		>
			<Vine className="absolute left-[38%] top-0 h-[46%] w-auto" />
			<Vine className="absolute left-[60%] top-0 h-[26%] w-auto -scale-x-100" />
			<Fern className="absolute bottom-0 left-[24%] h-[34%] w-auto" />
			<Fern className="absolute bottom-0 left-[56%] h-[26%] w-auto -scale-x-100" />
			<Tuft className="absolute bottom-0 left-[16%] h-[12%] w-auto" />
			<Tuft className="absolute bottom-0 left-[47%] h-[10%] w-auto -scale-x-100" />
			<Tuft className="absolute bottom-0 left-[66%] h-[13%] w-auto" />
			<Substrate className="h-[34%]" />
		</div>
	);
}

function Substrate({ className }: { className: string }) {
	return (
		// Its top edge sits at the back of the vivarium's floor band
		// (FLOOR_BAND, 30% of the tank, or GROUND_BAND_TALL, 12%), plus a
		// little for the moss to rise.
		<svg
			viewBox="0 0 400 120"
			preserveAspectRatio="none"
			className={"absolute inset-x-0 bottom-0 w-full " + className}
		>
			<path
				d="M0 14 C 40 4, 78 12, 116 8 C 154 4, 190 14, 230 10 C 268 6, 310 12, 348 6 C 372 2, 388 8, 400 6 L400 120 L0 120 Z"
				className="fill-current opacity-30"
			/>
			<path
				d="M0 64 C 52 56, 96 64, 148 60 C 200 56, 246 66, 300 62 C 344 58, 372 64, 400 60 L400 120 L0 120 Z"
				className="fill-current opacity-55"
			/>
		</svg>
	);
}

/** The cave's back wall: the dark inside, drawn under the boll. Sized and
 *  placed by the vivarium, which owns the mouth's coordinates. */
export function CaveInside({ parked }: { parked: number }) {
	// At most three parked bolls stack against the back wall.
	const shown = Math.min(parked, 3);
	return (
		<svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden="true">
			<path
				d="M36 130 C 40 96, 58 64, 92 56 C 124 50, 152 70, 164 104 C 168 114, 170 122, 170 130 Z"
				className="fill-theme-bg"
			/>
			<g {...stroke} className="text-theme-border">
				{Array.from({ length: shown }, (_, i) => (
					<circle key={i} cx={128 - i * 22} cy={118 - (i % 2) * 6} r={11} />
				))}
			</g>
		</svg>
	);
}

/** The cave's rock face, drawn over the boll so it rolls in behind it. */
export function CaveRock() {
	return (
		<svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden="true">
			<g {...stroke}>
				<path d="M0 130 C 4 100, 14 72, 34 52 C 54 30, 84 16, 118 18 C 152 20, 182 40, 196 74 C 200 90, 200 112, 200 130" />
				<path d="M36 130 C 40 96, 58 64, 92 56 C 124 50, 152 70, 164 104 C 168 114, 170 122, 170 130" />
				<path d="M60 40 C 72 34, 86 32, 98 34" opacity="0.6" />
				<path d="M150 36 C 162 44, 172 54, 178 66" opacity="0.6" />
				<path d="M178 96 C 184 104, 186 112, 186 122" opacity="0.6" />
			</g>
		</svg>
	);
}

export function Boll() {
	return (
		<svg viewBox="-50 -50 100 100" className="h-full w-full" aria-hidden="true">
			<path
				d="M2 -47 C 14 -48, 22 -42, 30 -38 C 40 -32, 47 -22, 46 -10 C 49 2, 46 14, 41 24 C 35 36, 24 44, 10 46 C -2 49, -14 46, -24 41 C -36 35, -44 24, -46 10 C -49 -2, -46 -16, -40 -26 C -33 -38, -20 -45, -8 -46 C -4 -48, -1 -47, 2 -47 Z"
				className="fill-current"
				fillOpacity={0.32}
				{...stroke}
				// Unlike the scenery, the ball's edge grows with it: a pellet
				// drawn with a 2px pen is a rounded square, not a crumb of dung.
				vectorEffect="none"
				strokeWidth={4}
			/>
			<g {...stroke} vectorEffect="none" strokeWidth={4} opacity={0.85}>
				<path d="M-24 -18 L -10 -24" />
				<path d="M12 -30 L 22 -18" />
				<path d="M-30 12 L -18 20" />
				<path d="M6 8 L 20 4" />
				<path d="M-4 28 L 10 34" />
			</g>
			<g className="fill-current">
				<circle cx="-6" cy="-6" r="3" />
				<circle cx="28" cy="18" r="2.5" />
				<circle cx="-22" cy="-34" r="2" />
				<circle cx="-34" cy="-2" r="2.5" />
			</g>
		</svg>
	);
}

// Twigs that could pass for a stick insect, or the other way about. Each
// stands with its feet at the bottom of a 400 by 200 box, where the bough is.
const TWIGS = [
	"M20 198 C 34 120, 70 74, 150 58 S 300 74, 372 24 M146 60 C 142 110, 128 150, 116 198 M250 68 C 262 116, 276 156, 298 198",
	"M34 30 C 90 70, 160 62, 230 66 S 350 110, 378 198 M150 64 C 134 112, 110 150, 96 198 M236 68 C 238 116, 226 160, 230 198 M300 84 C 326 72, 344 52, 352 26",
	"M22 118 C 80 76, 150 50, 226 60 S 336 58, 384 34 M104 74 C 88 120, 62 160, 56 198 M196 58 C 200 110, 186 156, 190 198 M288 60 C 304 110, 322 156, 330 198",
];
const TIPS = ["372px 24px", "34px 30px", "384px 34px"];

/** Where a twig grows from a bough: across it, and down to its top edge, as
 *  shares of the bough's box. */
type Perch = { x: number; y: number; turn: number; twig: number };
type Bough = { ratio: string; twigWidth: string; d: string; shoots: string; at: string; perches: Perch[] };

const LONG_BOUGH: Bough = {
	ratio: "700 / 200",
	twigWidth: "19%",
	d: "M700 128 C 600 138, 520 148, 430 126 S 220 94, 14 82 C 120 102, 220 116, 300 132 S 540 182, 700 170 Z",
	shoots:
		"M470 140 C 456 160, 452 176, 440 190 M440 190 C 428 186, 422 192, 420 200 C 432 204, 440 200, 440 190 Z " +
		"M262 110 C 250 132, 236 142, 222 150 M222 150 C 208 146, 200 154, 198 164 C 212 166, 222 162, 222 150 Z M60 86 C 40 74, 26 60, 8 56",
	at: "right-[44%] top-[27%] w-[min(230%,56vw)] max-[700px]:portrait:right-0 max-[700px]:portrait:top-[3%] max-[700px]:portrait:w-[86vw]",
	perches: [
		{ x: 0.81, y: 0.71, turn: -2, twig: 0 },
		{ x: 0.53, y: 0.58, turn: 9, twig: 1 },
		{ x: 0.22, y: 0.47, turn: 4, twig: 2 },
	],
};
const SHORT_BOUGH: Bough = {
	ratio: "460 / 160",
	twigWidth: "29%",
	d: "M0 58 C 90 50, 170 70, 250 64 S 390 40, 452 26 C 390 56, 320 86, 250 88 S 90 86, 0 98 Z",
	shoots: "M196 84 C 206 102, 204 118, 214 132 M214 132 C 204 138, 204 148, 210 156 C 220 150, 222 140, 214 132 Z M400 48 C 420 52, 434 62, 446 74",
	at: "left-0 top-[34%] w-[min(29vw,30rem)] max-[700px]:portrait:hidden",
	perches: [
		{ x: 0.24, y: 0.36, turn: 3, twig: 2 },
		{ x: 0.7, y: 0.38, turn: -7, twig: 1 },
	],
};
const BOUGHS = [LONG_BOUGH, SHORT_BOUGH];

/** The tree and its boughs. The stick insect takes the place of one twig, so
 *  the twig at `hiding` is left out. The vivarium finds the places to stand by
 *  their data-perch, which counts across both boughs. */
export function Boughs({
	hiding,
	picked,
	onPick,
	onHover,
}: {
	hiding: number;
	picked: ReadonlySet<number>;
	onPick: (perch: number) => void;
	onHover: (over: boolean) => void;
}) {
	const grow = (b: Bough, first: number) => (
		<div className={"absolute " + b.at} style={{ aspectRatio: b.ratio }}>
			<svg viewBox={`0 0 ${b.ratio.replace(" / ", " ")}`} className="absolute inset-0 h-full w-full overflow-visible">
				<path d={b.d} className="fill-current" />
				<path d={b.shoots} {...stroke} />
			</svg>
			{b.perches.map((p, i) => {
				const n = first + i;
				return (
					<div
						key={n}
						data-perch={n}
						data-turn={p.turn}
						className="absolute aspect-[2/1] -translate-x-1/2 -translate-y-[96%]"
						style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: b.twigWidth }}
					>
						{n !== hiding && (
							// Nothing here for a keyboard to find that the insect's
							// own link does not already give it.
							<button
								type="button"
								tabIndex={-1}
								onPointerEnter={() => onHover(true)}
								onPointerLeave={() => onHover(false)}
								onClick={() => onPick(n)}
								data-picked={picked.has(n) || undefined}
								className="twig pointer-events-auto h-full w-full"
								style={{ rotate: `${p.turn}deg` }}
							>
								<svg viewBox="0 0 400 200" className="h-full w-full overflow-visible">
									<path d={TWIGS[p.twig]} fill="none" stroke="currentColor" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
									<path
										d="M0 0 C 10 -26, 40 -34, 62 -24 C 54 -4, 26 10, 0 0 Z"
										className="fill-current"
										style={{ transform: `translate(${TIPS[p.twig].replace(" ", ", ")})` }}
									/>
								</svg>
							</button>
						)}
					</div>
				);
			})}
		</div>
	);
	return (
		<div aria-hidden="true" className="bark pointer-events-none absolute inset-0">
			<div className="absolute bottom-0 right-[9%] aspect-[220/400] h-[96%] max-[700px]:portrait:contents">
				<Branch className="h-full w-full -scale-x-100 max-[700px]:portrait:hidden" />
				{/* Where the root leaves from. See Roots.tsx. */}
				<span data-trunk="" className="absolute bottom-0 left-[62%] h-px w-[11.5%] max-[700px]:portrait:hidden" />
				{grow(LONG_BOUGH, 0)}
			</div>
			{grow(SHORT_BOUGH, LONG_BOUGH.perches.length)}
		</div>
	);
}

export const PERCHES = BOUGHS.reduce((n, b) => n + b.perches.length, 0);
