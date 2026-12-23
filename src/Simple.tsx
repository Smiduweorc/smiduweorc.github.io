// The site without the vivarium: what it is, every project in one plain line,
// and where to go next. It is a page of its own, so it can be sent to somebody.

import { useMemo, useState } from "react";
import { eaters } from "./bait";
import { Name } from "./Name";
import { KIND_ORDER, SPECIMENS, installOf, type Kind, type Specimen } from "./specimens";
import { rememberView } from "./view";

const GROUPS: Record<Kind, { title: string; about: string }> = {
	library: { title: "Libraries", about: "Pieces that programmers build into their own programs." },
	instrument: { title: "Command line tools", about: "Programs you run on your own computer." },
	cast: { title: "Templates", about: "Projects to start from, with the setup done." },
	colony: { title: "Applications", about: "Programs you host, for other people to use." },
};

export function Simple() {
	const [search, setSearch] = useState("");
	const word = search.trim();
	const { came, partial } = useMemo(() => (word ? eaters(word) : { came: SPECIMENS, partial: false }), [word]);
	return (
		<div className="min-h-screen bg-theme-bg px-[max(6vw,1.25rem)] pb-20 pt-6 text-theme-text antialiased">
			<div className="mx-auto max-w-4xl">
				<header>
					<a href="/" onClick={() => rememberView("full")} className="quiet-button inline-flex items-center">
						go to the vivarium
					</a>
					<h1 className="display-heavy mt-8 text-[clamp(2.6rem,9vw,5rem)] text-theme-text-primary [overflow-wrap:anywhere]">
						Smiduweorc
					</h1>
					<p className="mt-3 max-w-[56ch] text-xl leading-relaxed text-theme-text-primary">
						Free tools for programmers. Most are named after an animal that does something
						similar.
					</p>
				</header>
				<main>
					<form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8">
						<label htmlFor="search" className="block">
							Search the {SPECIMENS.length} projects
						</label>
						<input
							id="search"
							type="search"
							autoComplete="off"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className="mt-2 w-full max-w-md border-2 border-theme-comment bg-theme-bg px-4 py-2.5 text-xl text-theme-text-primary"
						/>
					</form>
					<p aria-live="polite" className="mt-3 min-h-6 [overflow-wrap:anywhere]">
						{word &&
							(came.length === 0
								? `No project matches "${word}".`
								: partial
									? `Nothing matches all of "${word}". ${came.length === 1 ? "This one matches" : `These ${came.length} match`} part of it.`
									: `${came.length} of ${SPECIMENS.length} projects match "${word}"`)}
					</p>
					{KIND_ORDER.map((kind) => {
						const rows = came.filter((s) => s.kind === kind);
						if (!rows.length) return null;
						return (
							<section key={kind} aria-labelledby={`group-${kind}`} className="mt-10">
								<h2 id={`group-${kind}`} className="font-display text-3xl font-semibold text-theme-text-primary">
									{GROUPS[kind].title}
								</h2>
								<p className="mt-1">{GROUPS[kind].about}</p>
								<ul className="mt-4 border-t-2 border-theme-comment">
									{rows.map((s) => (
										<Entry key={s.id} specimen={s} />
									))}
								</ul>
							</section>
						);
					})}
				</main>
				<footer className="mt-14">
					<p>
						Questions and bugs go in a project&apos;s issues on{" "}
						<a href="https://github.com/Smiduweorc" className="underline underline-offset-4 hover:text-theme-accent">
							GitHub
						</a>
						.
					</p>
				</footer>
			</div>
		</div>
	);
}

function Entry({ specimen: s }: { specimen: Specimen }) {
	const install = installOf(s);
	return (
		<li className="border-b border-theme-border py-4">
			<h3 className="font-display text-xl font-semibold text-theme-text-primary [overflow-wrap:anywhere]">
				<Name>{s.name}</Name>
			</h3>
			<p className="mt-1 max-w-[62ch] leading-relaxed text-theme-text-primary">{s.plain}</p>
			<p className="mt-0.5 max-w-[62ch] leading-relaxed">{s.tagline}</p>
			<p className="mt-1 text-sm text-theme-text-secondary">
				{s.taxonomy.order}
				{s.taxonomy.stage && `, ${s.taxonomy.stage}`}
			</p>
			{install && (
				<p className="mt-2 font-mono text-sm text-theme-text-primary [overflow-wrap:anywhere]">{install}</p>
			)}
			<p className="flex flex-wrap gap-x-5">
				{s.links.map((l) => (
					<a
						key={l.href}
						href={l.href}
						aria-label={`${s.name}, ${l.label}`}
						className="inline-flex min-h-11 items-center text-theme-text-primary underline underline-offset-4 hover:text-theme-accent"
					>
						{l.label}
					</a>
				))}
			</p>
		</li>
	);
}
