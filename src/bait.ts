// Matching a visitor's words to projects. The long description is left out:
// half of them list what the project will not do, so "retries" would find
// everything that refuses to retry.

import { SPECIMENS, type Kind, type Specimen } from "./specimens";

const KIND_WORDS: Record<Kind, string> = {
	library: "library package",
	instrument: "command line tool cli",
	cast: "template skeleton",
	colony: "application self-hosted",
};

/** "retries" and "retry" are one word, and so are "webhooks" and "webhook".
 *  Three letters are left alone: DES is not a plural. */
const singular = (w: string): string =>
	w.length < 4 ? w : w.replace(/ies$/, "y").replace(/(?<=[^s])s$/, "");

const wordsIn = (text: string): string[] =>
	text.toLowerCase().replace(/json ?web ?token/g, "jwt").split(/[^a-z0-9+#]+/).filter(Boolean).map(singular);

/** What people call the job, where the entry uses another word for it. */
const ALSO: Record<string, string> = {
	lacewing: "auth authentication encryption stateless login token session signin",
	antlion: "auth authentication stateless jwt login token",
	cephalote: "encryption hashing ant md5",
	mycocepurus: "idempotent dedupe deduplicate payment ant",
	repletes: "cache slow ant",
	"black-garden-ants": "ant",
	firefly: "backoff exponential timeout flaky unreliable failed request http",
	"fishhook-ant": "sender fake",
	"burying-beetle": "queue order delete",
	phasmid: "dedupe signup duplicate account",
};

const WORDS = new Map(
	SPECIMENS.map((s) => [
		s.id,
		wordsIn(
			[
				s.name.replace(/([a-z])([A-Z])/g, "$1 $2"),
				s.name,
				s.plain,
				s.tagline,
				s.tags.join(" "),
				s.taxonomy.order,
				s.taxonomy.habitat,
				s.taxonomy.diet,
				KIND_WORDS[s.kind],
				ALSO[s.id] ?? "",
				s.taxonomy.order.includes("TypeScript") ? "javascript js" : "",
				/\bGo\b/.test(s.taxonomy.order) ? "golang" : "",
			].join(" "),
		),
	]),
);

const EVERY_WORD = new Set([...WORDS.values()].flat());

// Words in a sentence that say nothing about a project.
const FILLER = new Set("a an and am are any do for from have i in is it my need of on or some something that the to use want we with".split(" "));

/** A short word that is somebody's whole word has to match whole, or "go"
 *  finds Google and "DES" finds descriptor sets. The rest match the start. */
function matches(has: string[], w: string): boolean {
	const whole = w.length < 3 || (w.length === 3 && EVERY_WORD.has(w));
	return has.some((h) => (whole ? h === w : h.startsWith(w)));
}

/** The projects that match every word nobody could call unknown: in "i
 *  receive webhooks" only the last one means anything here. When no project
 *  has them all, the ones that have the most of them, marked as partial. */
export function eaters(bait: string): { came: Specimen[]; partial: boolean } {
	const known = wordsIn(bait).filter((w) => !FILLER.has(w) && matches([...EVERY_WORD], w));
	const scored = SPECIMENS.map((s) => ({ s, n: known.filter((w) => matches(WORDS.get(s.id) ?? [], w)).length }));
	const most = Math.max(...scored.map(({ n }) => n));
	return {
		came: most ? scored.filter(({ n }) => n === most).map(({ s }) => s) : [],
		partial: most < known.length,
	};
}

/** Offered under the box. Any that would find nothing is left out. */
export const SUGGESTED = [
	"webhooks",
	"JWT",
	"email",
	"API client",
	"retries",
	"caching",
	"cryptography",
	"containers",
	"command line",
	"template",
	"TypeScript",
	"Go",
	"Rust",
	"Python",
	"Dart",
	"photos",
	"payment",
]
	.map((word) => ({ word, count: eaters(word).came.length }))
	.filter(({ count }) => count > 0);
