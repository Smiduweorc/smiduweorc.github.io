// One entry per repository in the Smiduweorc org, written up like a field guide.
// Descriptions and numbers come from the repos. The taxonomy is the joke: order is the
// language, habitat is where it runs, diet is what it eats. Stage is the one field a
// visitor needs, so it stays honest and short.

import type { ArtworkKey } from "./vivarium/artwork";

export type Kind = "library" | "instrument" | "cast" | "colony";

/** How the collection is read: as a field guide, with the taxonomy joke and
 *  the margin notes, or as a plain spec sheet for someone who only wants to
 *  know what the thing is and what it runs on. Same facts either way. */
export type Reading = "guide" | "spec";

export type Specimen = {
	id: string;
	/** Display name, as the repo spells it. */
	name: string;
	/** The mock-latin binomial on the field-guide card. */
	binomial: string;
	kind: Kind;
	art: ArtworkKey;
	/** One line, for the tank label and the drawer row. */
	tagline: string;
	/** The pitch, in the project's own terms. */
	description: string;
	taxonomy: {
		order: string;
		habitat: string;
		diet: string;
		/** Kept to a word or two: it doubles as the stamp on the card. */
		stage: string;
		described: string;
	};
	tags: string[];
	links: { label: string; href: string }[];
	/** Margin note, only legible under the hand lens. Keep them short. */
	note: string;
	/** Flagships get a slot in the vivarium; the rest live in the cabinet. */
	inTank?: boolean;
	/** Laid open at the top of the collection. The rest wait in drawers, so a
	 *  first visit meets a handful of animals instead of all of them at once. */
	highlight?: boolean;
	/** Bagworm's reaction when you open this card. */
	quip?: string;
	/** One thing off its diet, small enough to drop into the tank. Only the
	 *  animal that eats it comes for it. */
	crumb?: string;
};

export const KIND_META: Record<Kind, { title: string; blurb: string }> = {
	library: {
		title: "Specimens",
		blurb: "Libraries. Things you import into your own project.",
	},
	instrument: {
		title: "Instruments",
		blurb: "Command line tools or their functional units. Things you run at your code.",
	},
	cast: {
		title: "Casts",
		blurb:
			"Templates. Empty project skeletons with the tooling already set up.",
	},
	colony: {
		title: "Colonies",
		blurb: "Applications. Things you host, that other people then use.",
	},
};

export const KIND_ORDER: Kind[] = ["library", "instrument", "cast", "colony"];

const GH = "https://github.com/Smiduweorc";

export const SPECIMENS: Specimen[] = [
	{
		id: "lacewing",
		highlight: true,
		name: "Lacewing",
		binomial: "Chrysoperla tokenifera",
		kind: "library",
		art: "lacewing",
		inTank: true,
		crumb: "alg: none",
		tagline: "A JWT library that won't let you make the usual JWT mistakes.",
		description:
			"You define a profile once per kind of token: the expected typ, the trusted issuer, the required audience, an algorithm allowlist, the key source and a maximum age. jwtVerify(token, profile) is the only way to verify, and the algorithm, key and typ always come from the profile, never from the token header. Signing and encryption are done by jose, its one runtime dependency; Lacewing adds the checks around them: a short algorithm list, required iss, aud and exp, a bounded JWKS client with no default timeouts, revocation, and HttpOnly cookie helpers. Every RFC 8725 requirement a library can check has a test, and CI fails if one stops passing. Anything that loosens a check past its bound is named unsafe* or LEGACY_*, so one grep audits a codebase. RS* lives behind lacewing/legacy/rsa, and alg: none is not there at all.",
		taxonomy: {
			order: "TypeScript, ESM only, Node 24+, on jose",
			habitat: "anything that hands out or checks tokens",
			diet: "forged tokens and \"alg\": \"none\"",
			stage: "released",
			described: "July 2026",
		},
		tags: ["JWT", "JWE", "RFC 8725", "jose", "security", "TypeScript"],
		links: [
			{ label: "GitHub", href: `${GH}/lacewing` },
			{ label: "npm", href: "https://www.npmjs.com/package/lacewing" },
			{ label: "Docs", href: "https://smiduweorc.github.io/lacewing/" },
		],
		note: "eats aphids. and your bad auth code.",
		quip: "very strict. very fair. never lets the fakes in.",
	},
	{
		id: "cephalote",
		highlight: true,
		name: "Cephalote",
		binomial: "Cephalotes cryptovorans",
		kind: "instrument",
		art: "cephalote",
		inTank: true,
		crumb: "MD5",
		tagline: "Finds the weak crypto in your code and tells you where it is.",
		description:
			"Cephalote reads a source tree and reports broken or ageing cryptography: MD5, SHA-1, DES, RC4, undersized RSA keys, keys pasted straight into the source. It is one static binary with nothing to install, so it drops into CI or onto a server as is. Output can be text, JSON or SARIF, and --exit-code fails the build when it finds something. Go gets a real AST, thirteen other languages go through Tree-sitter, and anything else gets a lower-confidence regex pass over a catalogue of 50+ algorithms. --scheme turns it into a search for where a given algorithm is still used, and a YAML config and inline cephalote:ignore comments cover exclusions and suppressions.",
		taxonomy: {
			order: "Go, single static binary",
			habitat: "CI pipelines and pre-commit hooks",
			diet: "MD5, SHA-1, DES, RC4, 1024-bit RSA",
			stage: "released",
			described: "June 2026",
		},
		tags: ["Go", "static analysis", "cryptography", "SARIF", "Tree-sitter"],
		links: [
			{ label: "GitHub", href: `${GH}/Cephalote` },
			{ label: "Releases", href: `${GH}/Cephalote/releases` },
			{ label: "Benchmarks", href: `${GH}/Cephalote-Bench` },
			{ label: "AUR", href: "https://aur.archlinux.org/packages/cephalote" },
		],
		note: "turtle ants plug the nest door with their own heads. so does this.",
		quip: "reads your code and tuts disapprovingly.",
	},
	{
		id: "bagworm",
		highlight: true,
		name: "Bagworm",
		binomial: "Psyche portabilis",
		kind: "instrument",
		art: "bagworm",
		inTank: true,
		crumb: "workspace config",
		tagline: "Carries your dev shell into a container on any runtime.",
		description:
			"Put a bagworm.yaml in your project with one line saying which image you want, then run bagworm enter from anywhere in the tree. You get a shell in that container. Files you create inside belong to you on the host, and the container is thrown away when you leave. It behaves the same on Docker, nerdctl and podman, which is the whole reason it exists. A config only runs once you have approved it, and again after any change to it. Your git, ssh and gh credentials are mounted read-only, and only if the config asks for them. A typo in the config is a real error that names the key and the line, not a silent shrug.",
		taxonomy: {
			order: "Go",
			habitat: "docker, nerdctl and podman",
			diet: "the four workspace configs you'd otherwise keep in sync",
			stage: "released",
			described: "July 2026",
		},
		tags: ["Go", "OCI", "containers", "developer tooling"],
		links: [
			{ label: "GitHub", href: `${GH}/Bagworm` },
			{ label: "AUR", href: "https://aur.archlinux.org/packages/bagworm" },
		],
		note: "the mascot is named after this one, not the other way round.",
		quip: "yeah. that's the one i live in.",
	},

	{
		id: "bollworm",
		name: "Bollworm",
		binomial: "Helicoverpa documentaria",
		kind: "instrument",
		art: "bollworm",
		inTank: true,
		crumb: ".proto file",
		tagline: "Turns an API spec into the Word document someone asked for.",
		description:
			"Bollworm reads the three ways an API is usually written down: an OpenAPI 3.0, 3.1 or 3.2 spec, an OpenRPC 1.x spec for JSON-RPC, or the gRPC services in a .proto file or a FileDescriptorSet. From any of them it writes a .docx that looks typed by a person: a title page, a contents page, an introduction, a chapter per group of calls with a section per call, and the data models, all in Word's own built-in styles, or in a company template's via --reference-doc. It follows $refs into other files and fetches https ones only when you pass --allow-remote-refs. It never connects to the API it documents, never overwrites a file unless you pass --force, and writes A4 or Letter.",
		taxonomy: {
			order: "Go, single static binary",
			habitat: "the gap between an API and a manager who wants it in Word",
			diet: "OpenAPI 3.x, OpenRPC 1.x, and gRPC .proto files or descriptor sets",
			stage: "released",
			described: "October 2026",
		},
		tags: ["Go", "OpenAPI", "OpenRPC", "gRPC", "docx", "documentation"],
		highlight: true,
		links: [
			{ label: "GitHub", href: `${GH}/bollworm` },
			{ label: "Releases", href: `${GH}/bollworm/releases` },
			{ label: "AUR", href: "https://aur.archlinux.org/packages/bollworm" },
		],
		note: "a .docx is a zip with the work done inside it. so is a boll.",
		quip: "it ate the spec. it's fine. there's a document now.",
	},
	{
		id: "npm-package-template",
		name: "npmPackageTemplate",
		binomial: "Theca modularis",
		kind: "cast",
		art: "cocoon",
		tagline: "A TypeScript library skeleton with the tooling already wired up.",
		description:
			"ESM the whole way down: type module, nodenext resolution, and a barrel that re-exports with .js specifiers. Tests run on Node's own test runner straight against TypeScript through tsx, so there is no test framework and no build step before you can run them. Also fitted: ESLint, TypeDoc, commitlint, git-cliff changelogs, lefthook, and CI on Linux, macOS and Windows across Node 22 and 24.",
		taxonomy: {
			order: "TypeScript",
			habitat: "the first ten minutes of a new package",
			diet: "setup you'd rather not do twice",
			stage: "template",
			described: "June 2026",
		},
		tags: ["TypeScript", "ESM", "template", "TypeDoc", "lefthook"],
		links: [{ label: "GitHub", href: `${GH}/npmPackageTemplate` }],
		note: "publishing is left manual on purpose.",
	},
	{
		id: "py-package-template",
		name: "pyPackageTemplate",
		binomial: "Theca serpentis",
		kind: "cast",
		art: "cocoon",
		tagline: "The same skeleton, in Python.",
		description:
			"Hatchling for packaging, mypy in strict mode, ruff for lint and formatting, and the standard library's unittest. Conventional commits feed git-cliff changelogs and are checked by a regex in the commit-msg hook, so no Node toolchain is involved. Lefthook installs the hooks, and GitHub Actions runs lint and tests. A release script bumps the version, regenerates the changelog and tags it.",
		taxonomy: {
			order: "Python",
			habitat: "the first ten minutes of a new package",
			diet: "untyped code, briefly",
			stage: "template",
			described: "June 2026",
		},
		tags: ["Python", "hatchling", "mypy", "ruff", "template"],
		links: [{ label: "GitHub", href: `${GH}/pyPackageTemplate` }],
		note: "strict mypy from line one is easier than strict mypy later.",
	},
	{
		id: "go-lib-templates",
		name: "goLibTemplates",
		binomial: "Theca gopheri",
		kind: "cast",
		art: "cocoon",
		tagline: "The same skeleton again, in Go.",
		description:
			"Built on the black-garden-ants go-make template. go vet, golangci-lint and govulncheck on every change, tests with the race detector and shuffling on, fuzz targets, benchmarks with allocations, and Example functions that turn into the pkg.go.dev page. Every task lives in one shell script that make, lefthook and CI all call, so they can't drift apart. Commit linting and git-cliff changelogs, CI on Linux, macOS and Windows, and pkgsite docs mirrored to GitHub Pages on every push.",
		taxonomy: {
			order: "Go",
			habitat: "the first ten minutes of a new module",
			diet: "data races, before release",
			stage: "template",
			described: "November 2026",
		},
		tags: ["Go", "golangci-lint", "govulncheck", "fuzzing", "template"],
		links: [{ label: "GitHub", href: `${GH}/goLibTemplates` }],
		note: "keep the branch called master. everything expects it.",
	},
	{
		id: "kernel-ci",
		name: "Kernel-CI",
		binomial: "Theca nuclei",
		kind: "cast",
		art: "cocoon",
		tagline: "An out-of-tree kernel module skeleton that boots what it builds.",
		description:
			"CI builds every module against several pinned kernel.org kernels, with gcc and with clang, then boots each kernel in QEMU with KASAN, UBSAN and lockdep switched on. Inside the VM it loads every KUnit module and runs each module's test.sh. A run fails on a W=1, sparse or modpost warning, anything checkpatch --strict reports, a KUnit case that fails or never reports, or any BUG, WARN, oops, sanitizer report, RCU stall or unexpected taint. panic_on_warn is set, so the first complaint stops the VM. x86_64 only.",
		taxonomy: {
			order: "C",
			habitat: "a QEMU guest that exists for one test run",
			diet: "kernel warnings",
			stage: "template",
			described: "November 2026",
		},
		tags: ["C", "Linux kernel", "KUnit", "QEMU", "template"],
		links: [{ label: "GitHub", href: `${GH}/Kernel-CI` }],
		note: "taint O and N are allowed. nothing else is.",
	},
	{
		id: "nodeaddons",
		name: "nodeaddons",
		binomial: "Theca nativa",
		kind: "cast",
		art: "cocoon",
		tagline: "A native addon skeleton: C++ underneath, a typed import on top.",
		description:
			"Less a polished template than a learning repo that works as one, and it still describes itself that way. A C++ addon built by node-gyp, wrapped in a typed ESM entry point that loads the binary through createRequire, because .node files can't be imported as ESM and everyone finds that out the hard way. Jest runs against the built addon rather than a mock of it. Also fitted: ESLint, TypeDoc, commitlint, git-cliff, lefthook and clang-format on the C++.",
		taxonomy: {
			order: "C++ and TypeScript, via N-API",
			habitat: "when a hot path stops being fast enough in JavaScript",
			diet: "node-gyp incantations",
			stage: "playground",
			described: "June 2026",
		},
		tags: ["C++", "N-API", "node-gyp", "native addons", "template"],
		links: [{ label: "GitHub", href: `${GH}/nodeaddons` }],
		note: "still figuring it out, and says so.",
	},
	{
		id: "termite",
		name: "Termite",
		binomial: "Reticulitermes suffragii",
		kind: "colony",
		art: "termite",
		inTank: true,
		crumb: "feature request",
		tagline:
			"A feedback board and release tracker for projects that ship in versions.",
		description:
			"A public board where anyone can post an idea or a bug and raise a hand for someone else's, with no signup form anywhere: accounts exist so that somebody can be the maintainer, and a visitor never needs one. An item is open, planned, shipped or declined, and that is the whole lifecycle. There is no \"in progress\", because nobody owes you a status update on a side project, and a declined item keeps its reason and stays on the board so the same request doesn't arrive four more times. The maintainer plans a version, opens its merge window, pulls items into it and ships the lot in one step; a planned release is allowed no date at all, because \"eventually\" is an honest answer and a fake date isn't. The maintainer also gets private task boards, as a list or a kanban with columns named whatever the work is called, that can be published and copied as templates. It ships as two Docker images for amd64 and arm64 with a compose file, and the same services are exposed over gRPC for release scripts. Underneath: Bun, Elysia, tRPC and Drizzle over Postgres, with a Vue front end. This project was also the first one we experimented using claude code to see if it can work as a medium for migrating from one platform to another for release automation",
		taxonomy: {
			order: "TypeScript on Bun, Vue front end",
			habitat: "your own box, usually behind your own wireguard",
			diet: "feature requests scattered across discord threads",
			stage: "archived",
			described: "August 2026",
		},
		tags: [
			"TypeScript",
			"Bun",
			"Elysia",
			"Vue",
			"tRPC",
			"Postgres",
			"self-hosted",
		],
		links: [
			{ label: "GitHub", href: `${GH}/termite` },
			{ label: "Docs", href: `${GH}/termite/blob/master/docs/docs.md` },
		],
		note: "the tokens it hands out are checked by lacewing, top drawer.",
		quip: "the colony has moved on. the wood is still standing, read-only.",
	},
	{
		id: "aphid-template",
		name: "Aphid-template",
		binomial: "Aphis terminifera",
		kind: "cast",
		art: "aphid",
		inTank: true,
		crumb: "policy decision",
		tagline: "A skeleton for wrapping an HTTP API, and a boundary it holds to.",
		description:
			"You describe each endpoint as a plain object: method, path, query, and a decode when the response needs unwrapping. A client joins the path onto the base URL, layers the headers, sends the request through a transport you supply, and decodes the result. Building an operation touches nothing, so the request side is tested on values rather than against a network. What makes it worth copying is the list of what it will not do: no retries, no caching, no breakers, no input or response validation, no logging, no reading the environment, and no work at import time. Every exclusion in the README says where that work goes instead.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+",
			habitat: "a package that wraps somebody else's API",
			diet: "policy decisions that belong to the caller",
			stage: "template",
			described: "August 2026",
		},
		tags: ["TypeScript", "HTTP", "API client", "ESM", "template"],
		links: [{ label: "GitHub", href: `${GH}/Aphid-template` }],
		note: "ants farm aphids. repletes, top drawer, is an ant.",
		quip: "makes sugar for somebody else all day. asks for nothing.",
	},
	{
		id: "dung-beetle-template",
		highlight: true,
		name: "dung-beetle-template",
		binomial: "Scarabaeus schematophagus",
		kind: "cast",
		art: "dung-beetle",
		inTank: true,
		tagline:
			"Aphid, plus a generator that writes the client from an OpenAPI, OpenRPC or .proto document.",
		description:
			"Point the config at an API's OpenAPI document, OpenRPC document or .proto files, run the generator, and it writes one readable function per endpoint for you to review, commit and publish under your own name. The generator lives in tools/ as build-time scaffolding and is never published, so the people who install your client install none of it. Each run prints the public names it added and removed, which turns a change to your package's API into something a person sees in review rather than something that lands unannounced. Where a path makes an ugly function name, a names map is where you say so. You keep only the protocols you name in the config, and a protocol you leave out is gone entirely: OpenAPI and OpenRPC add no runtime dependencies, and gRPC adds @bufbuild/protobuf. Underneath is the same boundary as Aphid.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+",
			habitat: "any API that publishes a schema",
			diet: "OpenAPI, OpenRPC and .proto files",
			stage: "template",
			described: "August 2026",
		},
		tags: [
			"TypeScript",
			"OpenAPI",
			"OpenRPC",
			"gRPC",
			"code generation",
			"API client",
			"template",
		],
		links: [{ label: "GitHub", href: `${GH}/dung-beetle-template` }],
		note: "the worked example generates a client for the AUR, where two drawers up now live.",
		quip: "rolls the schema uphill so you don't have to.",
	},
	{
		id: "firefly",
		name: "Firefly",
		binomial: "Lampyris resiliens",
		kind: "library",
		art: "firefly",
		inTank: true,
		crumb: "failing upstream",
		tagline:
			"Retries, deadlines, breakers, bulkheads, rate limits and hedges for one process, with no defaults.",
		description:
			"You describe an upstream once as a Dependency, then call through it. Attempts, backoff, deadline and breaker thresholds are all required, because they are properties of your traffic rather than of the package, and shouldRetry has no default at all: a 409 is fatal to one caller and expected by another, so the types will not let you skip the question. A policy wraps a unit of work and hands back the same shape, so policies nest and a stack of them is still one function you call; stack throws on an arrangement that cannot work. Every attempt gets an AbortSignal, so a deadline aborts the attempt instead of only giving up on waiting for it, and when the attempts run out your error comes back unchanged. Per call you can share one request between twenty callers or supply a fallback, a transport wraps any fetch-shaped function so an HTTP client never imports it, and a health read reports the circuit without changing it.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+",
			habitat: "one process, with no service mesh under it",
			diet: "upstreams that fail in ways you have to decide about",
			stage: "released",
			described: "August 2026",
		},
		tags: [
			"TypeScript",
			"retries",
			"circuit breaker",
			"rate limiting",
			"resilience",
		],
		links: [
			{ label: "GitHub", href: `${GH}/firefly` },
			{ label: "npm", href: "https://www.npmjs.com/package/firefly-limiter" },
			{ label: "Docs", href: "https://smiduweorc.github.io/firefly/" },
		],
		note: "every count belongs to one process. twenty replicas are twenty breakers.",
		quip: "the one that knows when to stop trying.",
	},
	{
		id: "repletes",
		name: "Repletes",
		binomial: "Myrmecocystus servandus",
		kind: "library",
		art: "repletes",
		inTank: true,
		crumb: "the same call",
		tagline: "A cache policy engine: serve, refresh, replace or rethrow.",
		description:
			"You supply the key, the store and the freshness and retention windows, and Repletes decides what a read does. Fresh, it serves. Stale, it serves and refreshes behind, one refresh per key, never awaited and never an unhandled rejection. Retained, it serves only if the action failed. The stale-while-revalidate and stale-if-error semantics are inspired by RFC 5861, fromCacheControl reads a Cache-Control header off anything shaped like a response, and read hands back the state alongside the value, so a caller can tell a fresh answer from one that survived an upstream failure. It is not an HTTP cache and ships no transport. There is no way to prime it either, because every entry's windows describe an action that actually completed.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+",
			habitat: "in front of anything async and expensive",
			diet: "the same call, asked again",
			stage: "released",
			described: "August 2026",
		},
		tags: [
			"TypeScript",
			"caching",
			"RFC 5861",
			"stale-while-revalidate",
			"zero dependencies",
		],
		links: [
			{ label: "GitHub", href: `${GH}/Repletes` },
			{ label: "npm", href: "https://www.npmjs.com/package/repletes" },
			{ label: "Docs", href: "https://smiduweorc.github.io/Repletes/" },
		],
		note: "the caste that hangs from the nest roof as a living pantry.",
		quip: "hangs there full of last week's answer, in case you ask again.",
	},
	{
		id: "mycocepurus",
		name: "mycocepurus-smithii",
		binomial: "Mycocepurus idempotens",
		kind: "library",
		art: "mycocepurus",
		inTank: true,
		crumb: "duplicate request",
		tagline:
			"Makes a POST safe to send twice: one execution per Idempotency-Key, exact replay for every retry.",
		description:
			"The client sends an Idempotency-Key; the ledger claims it in one atomic store operation, runs your handler exactly once, and replays the stored response to every retry. A key reused with a different body is refused as a 422, a missing key as a 400, and two copies arriving at once produce one execution and one 409, which is what the IETF draft says should happen. The draft has expired, but it is still the best reference there is. Retention, lease length and maximum key length are all required, because they are properties of your clients and your store, and scope is required too, so one client can never replay another's response by guessing. The only store shipped is an in-memory one for a single process and for tests: the contract is three methods, and the atomic one is SET NX in Redis. Over HTTP it sits after auth and before the handler, and the same ledger works without HTTP, for a queue consumer or a cron that may fire twice. Keys are RFC 8941 Strings, and a throwing handler releases its key and rethrows unchanged. Firefly's retry on the client is what sends the second copy; this is the server holding the client to its promise that it is the same request.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+",
			habitat: "the server side of a retried POST, or a job that fires twice",
			diet: "the same request, arriving twice",
			stage: "released",
			described: "September 2026",
		},
		tags: [
			"TypeScript",
			"idempotency",
			"Idempotency-Key",
			"IETF draft",
			"HTTP",
			"zero dependencies",
		],
		links: [
			{ label: "GitHub", href: `${GH}/mycocepurus-smithii` },
			{
				label: "npm",
				href: "https://www.npmjs.com/package/mycocepurus-smithii",
			},
			{
				label: "Docs",
				href: "https://smiduweorc.github.io/mycocepurus-smithii/",
			},
		],
		note: "a fungus-farming ant with no males. every worker is a copy of the last, on purpose.",
		quip: "already did that one. here's what happened last time.",
	},
	{
		id: "phasmid",
		name: "Phasmid",
		binomial: "Carausius canonicus",
		kind: "library",
		art: "phasmid",
		inTank: true,
		crumb: "j.o.h.n+promo@",
		tagline:
			"Provider-aware email canonicalization, so equal mailboxes compare equal.",
		description:
			"Mail providers each have their own idea of which addresses reach the same mailbox: Gmail ignores dots and anything after a plus, and googlemail.com is gmail.com; Yahoo tags with a hyphen; AOL does not tag at all. Phasmid knows the rules for fifteen providers and returns one canonical string per mailbox, so a dedupe or a re-registration check can compare with ===. A domain it does not recognise gets the conservative treatment, domain lowercased and local part left alone, because RFC 5321 allows case-sensitive local parts and merging two real mailboxes by accident is worse than missing an alias. Every rule is overridable: add a provider, override a built-in by domain, replace the lot, or set a default rule for the domains it does not know. A company domain on no list is not left to guesswork: the async functions look up its MX records through a resolver you pass in (node:dns, or DNS over HTTPS in a browser) and apply the rule of the host they point at, whether Google Workspace, Microsoft 365, Zoho, Fastmail or Proton, with your own cache, extra MX rules and per-domain overrides. Every refusal is a PhasmidError carrying a code. Pure ESM with no node: imports and nothing at runtime; CI runs it on Node, Bun and Deno, and it loads in a browser. Beyond normalizeEmail there is isSameEmail, a detailed form that reports the provider and the stripped tag, and malformed input comes back trimmed and flagged invalid rather than throwing.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+, Bun, Deno",
			habitat: "signup forms, the users table behind them, and the MX records behind those",
			diet: "j.o.h.n+promo@googlemail.com",
			stage: "released",
			described: "September 2026",
		},
		tags: [
			"TypeScript",
			"email",
			"normalization",
			"canonicalization",
			"zero dependencies",
		],
		highlight: true,
		links: [
			{ label: "GitHub", href: `${GH}/phasmid` },
			{ label: "npm", href: "https://www.npmjs.com/package/phasmid" },
			{ label: "Docs", href: "https://smiduweorc.github.io/phasmid/" },
		],
		note: "looks like a twig. isn't. same trick an aliased address pulls.",
		quip: "looks like a new user. isn't. i can tell.",
	},
	{
		id: "antlion",
		name: "Antlion",
		binomial: "Myrmeleon possessor",
		kind: "library",
		art: "antlion",
		inTank: true,
		crumb: "stolen token",
		tagline:
			"DPoP for Lacewing: the token, the proof and the key binding checked as one, or the request is refused.",
		description:
			"For resource servers that already verify access tokens with Lacewing and now need them bound to a key, which is what FAPI 2.0 asks for. It implements the resource-server side of RFC 9449: one call checks the access token through your Lacewing profile, the DPoP proof, the binding between them (cnf.jkt and ath), freshness and replay, in a fixed order with the cheap checks first and the replay store last. Proofs are limited to the FAPI 2.0 algorithms, PS256, ES256 and Ed25519. There is no proof-only verifier to call by mistake, the origin is configured rather than read from Host or X-Forwarded-*, and the replay store is required by the type, because no safe DPoP verifier is stateless. Redis and Postgres stores ship on their own subpaths. Server nonces are an HMAC, so every node with the same secret accepts them and nothing is stored. When it says no, it also writes the refusal: a 401 with a spec-correct WWW-Authenticate: DPoP challenge, and a typed reason code for your logs that the client never sees.",
		taxonomy: {
			order: "TypeScript, ESM only, Node 24+, Lacewing 3 as a peer",
			habitat: "resource servers, one step behind Lacewing",
			diet: "tokens lifted off the wire, out of a log, or from a proxy",
			stage: "released",
			described: "September 2026",
		},
		tags: [
			"TypeScript",
			"DPoP",
			"RFC 9449",
			"FAPI 2.0",
			"OAuth",
			"security",
		],
		links: [
			{ label: "GitHub", href: `${GH}/antlion` },
			{ label: "npm", href: "https://www.npmjs.com/package/antlion-lacewing" },
			{ label: "Docs", href: "https://smiduweorc.github.io/antlion/" },
		],
		note: "easy to mistake for a lacewing. isn't one. the larva digs the pit and lets the slope do the work.",
		quip: "nice token. now prove it's yours.",
	},

	{
		id: "black-garden-ants",
		name: "black-garden-ants",
		binomial: "Lasius uniformis",
		kind: "cast",
		art: "cocoon",
		tagline: "Seven project templates that all release the same way.",
		description:
			"A matrix of templates, bare, Go and TypeScript down one side and make, just and npm across the top, so picking a language and a task runner stops being a decision you relitigate every time. All seven ship the same release machinery: lefthook hooks, git-cliff changelogs, Conventional Commits enforcement and a release.sh that cuts an annotated tag, and those files are byte-identical across every template. The make and just columns keep the dev tooling off npm entirely, with mise installing the pinned toolchain as single binaries. Pull one down with degit.",
		taxonomy: {
			order: "Shell, with Go and TypeScript inside",
			habitat: "any repo that wants tagged releases and a changelog",
			diet: "the same release script, written for the eighth time",
			stage: "template",
			described: "August 2026",
		},
		tags: ["template", "Go", "TypeScript", "just", "make", "lefthook"],
		links: [{ label: "GitHub", href: `${GH}/black-garden-ants` }],
		note: "the common ant in your garden. one queen, every worker the same.",
	},
	{
		id: "rust-crate-template",
		name: "rustCrateTemplate",
		binomial: "Theca ferrugina",
		kind: "cast",
		art: "cocoon",
		tagline: "A Rust workspace on the same tasks, hooks and release flow.",
		description:
			"Where a Rust project here starts: a library crate that holds the program and a thin CLI crate that calls it, strict clippy, tabs, and CI on Linux, macOS and Windows. It has no runtime dependencies and adds none, and leaves out Deno FFI, WASM and other host glue, which the project that needs one adds as its own crate. mise installs the pinned toolchain, including commitlint-rs for the commit rules. Every task goes through one scripts/tasks.sh, so just, the git hooks and CI cannot drift apart, and every cargo call passes --locked. Every crate starts with publish = false.",
		taxonomy: {
			order: "Rust, Cargo workspace",
			habitat: "the first ten minutes of a new crate",
			diet: "clippy warnings, promoted to errors",
			stage: "template",
			described: "September 2026",
		},
		tags: ["Rust", "Cargo", "template", "just", "clippy"],
		links: [{ label: "GitHub", href: `${GH}/rustCrateTemplate` }],
		note: "it was bound to happen.",
	},
	{
		id: "leafcutter-ant",
		name: "leafcutter-ant",
		binomial: "Atta compilatrix",
		kind: "instrument",
		art: "leafcutter-ant",
		inTank: true,
		crumb: "TS Dash output",
		tagline:
			"A Rust port of bridge.'s Dash compiler: the same project in, the same bytes out.",
		description:
			"Ports @bridge-editor/dash-compiler 0.13.0, the compiler bridge. uses for Minecraft Bedrock add-ons, and keeps its plugin hooks, config.json, the cache and every byte of output. TS Dash is the specification: where it does something odd that a project can observe, leafcutter-ant does the same odd thing and writes it down in a quirk ledger. Parity is measured, not described. A pinned copy of the JavaScript records golden vectors and a corpus of whole builds, the Rust tests compare against every one, and CI records them again and fails if they drift. It now builds projects with every built-in plugin TS Dash has, Molang and the custom entity, item and block components included, plus compiler plugins from extensions, which stay JavaScript and run in an embedded QuickJS. Watch mode and hot updates come next, and nothing new goes in until the output matches.",
		taxonomy: {
			order: "Rust, with QuickJS and swc inside",
			habitat: "Minecraft Bedrock add-on projects",
			diet: "TS Dash's output, byte for byte",
			stage: "not released",
			described: "September 2026",
		},
		tags: ["Rust", "compiler", "Minecraft Bedrock", "bridge.", "QuickJS"],
		links: [{ label: "GitHub", href: `${GH}/leafcutter-ant` }],
		note: "cuts the leaf, carries it home, farms the fungus. the same job, by hand.",
		quip: "carries the whole build home. one leaf at a time.",
	},
	{
		id: "flutter-dep-template",
		name: "flutter-dep-template",
		binomial: "Theca volitans",
		kind: "cast",
		art: "cocoon",
		tagline: "A Flutter package skeleton: tests, strict lints, CI and a changelog.",
		description:
			"For Flutter packages that other apps depend on. One public entry point re-exports from lib/src with show, so anything not named there stays private. flutter_lints plus strict casts, inference and raw types, a doc comment on every public member, and an analyzer that fails on infos too. An example app depends on the package by path and CI analyzes it, so a missing export breaks the build. dart doc goes to GitHub Pages, and commit messages are checked by a shell script rather than commitlint, so a Dart package never needs Node.",
		taxonomy: {
			order: "Dart and Flutter",
			habitat: "the first ten minutes of a new package",
			diet: "undocumented public members",
			stage: "template",
			described: "October 2026",
		},
		tags: ["Dart", "Flutter", "template", "lefthook", "git-cliff"],
		links: [
			{ label: "GitHub", href: `${GH}/flutter-dep-template` },
			{
				label: "Docs",
				href: "https://smiduweorc.github.io/flutter-dep-template/",
			},
		],
		note: "dart format won't do tabs. this is the one repo that lost that fight.",
	},
	{
		id: "darter",
		name: "Darter",
		binomial: "Sympetrum transportans",
		kind: "cast",
		art: "darter",
		inTank: true,
		crumb: "wrong-shaped JSON",
		tagline: "Aphid, in Dart: a typed API wrapper skeleton for Flutter, the VM and the web.",
		description:
			"Describe each endpoint as a typed value and a client turns it into a request, sends it once through the http.Client you hand it, and decodes the response. One runtime dependency, package:http, so the wrapper runs in a Flutter app, on the Dart VM and in the browser, and importing it does nothing at all. It holds Aphid's boundary: no retries, no caching, no breakers, no logging, no reading the environment, and the README says where each of those goes instead. One row differs, because Dart cannot pretend: fromJson builds a real object, so a response of the wrong shape is a DecodeException rather than a value lying about its type. There will be no dung-beetle for this one; Dart already has its generators.",
		taxonomy: {
			order: "Dart 3.13+, pure Dart",
			habitat: "a Flutter app that talks to somebody else's API",
			diet: "JSON of the wrong shape",
			stage: "template",
			described: "October 2026",
		},
		tags: ["Dart", "Flutter", "HTTP", "API client", "template"],
		links: [
			{ label: "GitHub", href: `${GH}/darter` },
			{ label: "Docs", href: "https://smiduweorc.github.io/darter/" },
		],
		note: "a dragonfly. eats aphids, as it happens.",
		quip: "fast, and it only ever goes the one way.",
	},
	{
		id: "argia",
		name: "Argia",
		binomial: "Argia duplicans",
		kind: "library",
		art: "argia",
		inTank: true,
		crumb: "document",
		tagline: "Change embedding models without a flag day.",
		description:
			"Moves a live RAG index from one embedding model to another. You give it two profiles, each an embedding model plus the vector store that holds its vectors. Writes go to both until the last phase; reads go to whichever one the current phase says. In compare, a chosen share of queries also run against the other side, and both hit lists come back to you with their scores, so you decide what ready means. Move the phase with setPhase when the new index looks good, and move it back if it doesn't. Every document and delete carries a version and a store keeps the higher one, so a backfill of an old copy cannot overwrite a newer write. A conformance check tests your store adapter against that rule. It does not copy vectors between databases, ship store adapters, or decide when you are ready.",
		taxonomy: {
			order: "TypeScript, ESM, Node 24+",
			habitat: "a RAG pipeline halfway between two embedding models",
			diet: "documents, twice",
			stage: "released",
			described: "October 2026",
		},
		tags: [
			"TypeScript",
			"RAG",
			"embeddings",
			"vector stores",
			"migration",
			"zero dependencies",
		],
		links: [
			{ label: "GitHub", href: `${GH}/Argia` },
			{ label: "npm", href: "https://www.npmjs.com/package/argia-migrator" },
			{ label: "Docs", href: "https://smiduweorc.github.io/Argia/" },
		],
		note: "a damselfly. two wings either side, one body, and it only ever lands in one place at a time.",
		quip: "writes to both ponds. drinks from whichever one you say.",
	},
	{
		id: "rove-beetle",
		name: "RoveBeetle",
		binomial: "Staphylinus protocollaris",
		kind: "cast",
		art: "rove-beetle",
		inTank: true,
		crumb: "UTCP manual",
		tagline:
			"Dung beetle, but for UTCP: a typed client written from a tool manual.",
		description:
			"Point the config at a UTCP manual, list the protocols the package may speak, and the generator writes one function per tool for you to review and publish under your own name. The protocols list has no default, and a client handed the wrong credentials does not compile. Eleven protocols ship as their own subpaths, http, sse, streamable HTTP, websocket, graphql, MCP, cli, tcp, udp, file and text, so a package only carries the transports it named. It holds the same boundary as Aphid and Dung Beetle: no retries, no timeouts, no caching, no schema validation and no reading process.env, and the README says where each one goes instead. Released as v1.0.1: the protocols and the generator are written and tested on Linux and macOS. Windows still has a few filesystem issues to iron out, so hold off there for now.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+ or Bun",
			habitat: "a package that wraps somebody else's tools",
			diet: "UTCP manuals",
			stage: "released",
			described: "November 2026",
		},
		tags: [
			"TypeScript",
			"UTCP",
			"MCP",
			"code generation",
			"API client",
			"template",
		],
		links: [{ label: "GitHub", href: `${GH}/RoveBeetle` }],
		note: "the beetle that gave up its wing cases to run everywhere. eleven protocols, same idea.",
		quip: "same dung. different hill.",
	},
	{
		id: "monarch",
		name: "monarchButterflyIcloud",
		binomial: "Danaus albumicola",
		kind: "library",
		art: "monarch",
		tagline: "Reads a public iCloud Shared Album from Go.",
		description:
			"Give it the token from a public iCloud Shared Album link and it returns the album's name, its owner, and a download URL for every rendition of every photo and video. It imports only the standard library and needs Go 1.25 or later. It does not download the files, open private albums, retry, or sync incrementally: every call fetches the whole album and a failed call returns its error. NewClient refuses an http.Client without a Timeout. The endpoints are the undocumented ones the icloud.com web viewer uses, so if Apple changes them, Album fails with unexpected_status or malformed_response rather than guessing.",
		taxonomy: {
			order: "Go 1.25+, standard library only",
			habitat: "anything that shows photos someone shared from an iPhone",
			diet: "public iCloud Shared Album links",
			stage: "released",
			described: "November 2026",
		},
		tags: ["Go", "iCloud", "Shared Albums", "photos", "API client"],
		links: [
			{ label: "GitHub", href: `${GH}/monarchButterflyIcloud` },
			{
				label: "pkg.go.dev",
				href: "https://pkg.go.dev/github.com/Smiduweorc/monarchButterflyIcloud",
			},
			{
				label: "Docs",
				href: "https://smiduweorc.github.io/monarchButterflyIcloud/github.com/Smiduweorc/monarchButterflyIcloud.html",
			},
		],
		note: "a monarch migrates thousands of miles. this one only goes as far as apple's servers.",
		quip: "it brought the photos back. every size of every one.",
	},
	{
		id: "fishhook-ant",
		name: "fishhook-ant",
		binomial: "Polyrhachis signata",
		kind: "library",
		art: "fishhook-ant",
		inTank: true,
		crumb: "forged signature",
		tagline:
			"Checks a webhook was signed by its sender, over the raw body, before your handler sees it.",
		description:
			"Verifies a webhook delivery's signature over the raw body, in constant time, before any handler runs. Presets cover Standard Webhooks, Stripe, Slack, Discord, GitHub, Shopify and Linear, and any other sender that signs with HMAC-SHA256 or Ed25519 can be described as a scheme. There are no defaults for the key, the timestamp tolerance or the replay store: you pass all three. Anything that loosens a check is named unsafe*, so one grep finds every loosened choice in a codebase: unsafeTolerance for a window above 300 seconds, unsafeAcceptReplays to take the same delivery every time it arrives. A refused delivery throws a FishhookError whose code says why, to be answered with a 4xx. The cryptography is Web Crypto, with no runtime dependencies, and an http subpath reads a Request with a body size limit.",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+ or Bun",
			habitat: "the first line of a webhook handler",
			diet: "replayed deliveries and forged signatures",
			stage: "released",
			described: "November 2026",
		},
		tags: [
			"TypeScript",
			"webhooks",
			"signature verification",
			"HMAC",
			"Ed25519",
			"replay protection",
			"zero dependencies",
		],
		links: [
			{ label: "GitHub", href: `${GH}/fishhook-ant` },
			{ label: "npm", href: "https://www.npmjs.com/package/fishhook-ant" },
			{ label: "Docs", href: "https://smiduweorc.github.io/fishhook-ant/" },
		],
		note: "hooked spines on its back. whatever grabs one stays hooked. yes, they look like a plane's tail.",
		quip: "wrong signature. back you go.",
	},
	{
		id: "burying-beetle",
		name: "burying-beetle",
		binomial: "Nicrophorus sepeliens",
		kind: "library",
		art: "burying-beetle",
		inTank: true,
		crumb: "late update",
		tagline:
			"Drops stale and out-of-order events per entity, and keeps deleted entities deleted.",
		description:
			"Decides, per entity, whether an event is newer than what you already applied. You read four values out of your own payload: a scope, an ID, a version and whether it is a delete, and advance answers apply, stale or deleted. A version is a non-negative integer, a bigint, or a tuple of them compared left to right; strings are refused, so dates become numbers. A delete leaves a tombstone, so a late update cannot dig the entity back up, and by default it stays buried forever. Two options loosen that and both are named unsafe*: unsafeAllowRecreate for IDs that get reused, and unsafeTombstoneExpiry. MemoryStore is for one process; for more, implement Store, one atomic method, and run checkStore against it. A guide has a Postgres store that runs inside your own transaction. Works on any event stream: webhooks, queue messages, change-data-capture rows. It does not check who sent the event (that is fishhook-ant) or run a handler once per retry (that is mycocepurus-smithii).",
		taxonomy: {
			order: "TypeScript, ESM, Node 22+ or Bun",
			habitat: "an event consumer that writes to a database",
			diet: "late updates to things already deleted",
			stage: "released",
			described: "November 2026",
		},
		tags: [
			"TypeScript",
			"event ordering",
			"tombstones",
			"webhooks",
			"CDC",
			"zero dependencies",
		],
		links: [
			{ label: "GitHub", href: `${GH}/Burying-Beetle` },
			{ label: "npm", href: "https://www.npmjs.com/package/burying-beetle" },
			{ label: "Docs", href: "https://smiduweorc.github.io/Burying-Beetle/" },
		],
		note: "buries what died and it stays buried. sibling of fishhook-ant, from the same webhook handlers.",
		quip: "that one's dead. it's staying dead.",
	},
];

export const byId = (id: string): Specimen | undefined =>
	SPECIMENS.find((s) => s.id === id);

export const tankSpecimens = (): Specimen[] => SPECIMENS.filter((s) => s.inTank);

export const byKind = (kind: Kind): Specimen[] =>
	SPECIMENS.filter((s) => s.kind === kind);


