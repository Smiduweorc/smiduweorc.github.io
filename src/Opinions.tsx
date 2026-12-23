/** The org profile's opinions, word for word. Keep the two in step. */
const OPINIONS = [
	"Solve one problem well. A problem can be a group of related items, so this is not the Unix philosophy. When the sub-problems multiply, make an informed decision about where the boundary goes. (The mission comes first, and information helps you decide. If you lack information, decide how to get it.)",
	"Keep dependencies to a minimum.",
	"We force you to make safe, opinionated default choices.",
	"Ship software we'd actually want to use ourselves.",
	"AI is fine, so long as it is used reasonably. One human can't know everything. (No vibecoding: work is reviewed, or done by competent humans.)",
	"DECIDE CORE COMMITMENTS EARLY, DETAILS MATTER. Never \"just do an MVP and make changes later\"! (Be it a spec or anything else, this is important!)",
	"We are language agnostic: we use whichever language best suits the problem, pick one up whenever needed, and don't force a runtime to do something it shouldn't be doing.",
	"We do this for the love of the game. We never advertise ourselves, and we don't care about \"establishing a userbase or community\" unless there is a good reason (e.g. getting usability opinions). These libraries are for us; if you find one useful, good for you.",
	"We refuse blind compliance (if we adopt an RFC, there is a reason).",
	"We are not anti-agile, we just don't really use it.",
	"Have a little fun along the way.",
	"Our libraries are generally insects.",
];

export function Opinions() {
	return (
		<ol className="grid list-decimal gap-x-16 gap-y-6 pl-6 text-lg leading-relaxed text-theme-text marker:text-theme-text-secondary lg:grid-cols-2">
			{OPINIONS.map((o) => (
				<li key={o} className="max-w-[60ch] pl-2">
					{o}
				</li>
			))}
		</ol>
	);
}
