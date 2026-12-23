// The five conversations in Talking.tsx. Each starts from something that
// happens between people, shows the same thing going wrong between machines,
// and then again with the project that deals with it. Everything is said twice:
// in plain words, and the way somebody who writes servers would.

export type Voice = "plain" | "technical";
/** Plain words first, then the technical ones. */
export type Said = readonly [plain: string, technical: string];

export const say = (said: Said, voice: Voice): string => said[voice === "plain" ? 0 : 1];
const both = (text: string): Said => [text, text];

/** One message crossing the stage. */
export type Message = {
	text: Said;
	/** What the helper goes by, written on the message. */
	tag?: Said;
	/** Carries its sender's stamp. */
	signed?: boolean;
	/** What the helper thinks when it sees it, and what it writes down. */
	thinks?: Said;
	remembers?: Said;
	/** Written down once it is over, and not before it goes through. */
	after?: boolean;
	/** What becomes of it:
	 *  in      it reaches the far side
	 *  lost    it gets there and nobody hears it
	 *  thrown  the helper throws it back
	 *  same    the helper sends it back with the answer it already has
	 *  buried  the helper puts it in the ground
	 *  fetch   it goes to the far side and brings an answer back
	 *  stored  the helper answers it on the spot */
	end: "in" | "lost" | "thrown" | "same" | "buried" | "fetch" | "stored";
	/** What it comes back as. */
	reply?: Said;
	/** On the far side's screen once it is over. */
	screen?: Said;
	/** Under the stage while it is on its way. */
	note?: Said;
};

/** What each half of the stage is called. */
export const SIDES: Record<Talk["side"], Said> = {
	client: ["the side that sends", "client side"],
	server: ["the side that receives", "server side"],
};

export type Talk = {
	id: string;
	/** The problem in a few words, for the button that goes to it. */
	about: string;
	/** Whose side it works on, and so which machine it stands beside. One on the
	 *  client's side has its thoughts before a message leaves. */
	side: "client" | "server";
	from: string;
	to: string;
	screen: Said;
	/** Over the list of what it has written down. */
	memory: Said;
	people: Said;
	problem: Message[];
	wrong: Said;
	place: string;
	/** Baggie, when it has gone wrong and when it has gone right. */
	baggie: readonly [wrong: string, right: string];
	helped: Message[];
	does: Said;
};

export const TALKS: Talk[] = [
	{
		id: "firefly",
		about: "nobody answers",
		side: "client",
		from: "shop",
		to: "kitchen",
		screen: ["busy", "503"],
		memory: ["tries so far", "attempts"],
		people: [
			"Sometimes you have to repeat yourself, because the other person did not hear you. Machines have this too. A message goes out, the other side is busy, and no answer comes back.",
			"A request can fail for a reason that will pass: a timeout, a restart, a server with too much to do. Trying again often works, but when every client does it at once, a server that is already struggling gets no rest.",
		],
		problem: [
			{ text: ["one coffee", "POST /orders"], end: "lost", note: ["The shop tells the kitchen.", "The shop calls the kitchen's API."] },
		],
		wrong: [
			"The kitchen was busy, so nobody heard it and the order is lost.",
			"The kitchen answered 503 and nothing tried again, so the order is lost.",
		],
		place: "Put Firefly in the yellow box, next to the shop it works for.",
		baggie: ["no coffee?! somebody help them.", "real fireflies do it too: flash, wait for an answer, flash again."],
		helped: [
			{
				text: ["one coffee", "POST /orders"],
				tag: ["try 1", "attempt 1"],
				thinks: ["I will take this one to the kitchen.", "Attempt 1 of 3."],
				remembers: ["1: no answer", "1: 503"],
				end: "lost",
			},
			{
				text: ["one coffee", "POST /orders"],
				tag: ["try 2", "attempt 2"],
				thinks: ["No answer. They must be busy, so I will wait a second and ask again.", "503. That can be retried. Backing off for 1 s."],
				remembers: ["2: no answer", "2: 503"],
				end: "lost",
			},
			{
				text: ["one coffee", "POST /orders"],
				tag: ["try 3", "attempt 3"],
				thinks: ["Still nothing. I will give them more time, then try once more. After that I stop.", "503 again. Backing off for 2 s. This is the last attempt."],
				remembers: ["3: they heard it", "3: 201"],
				end: "in",
				screen: ["one coffee", "201"],
			},
		],
		does: [
			"repeats the message for you. It waits between tries, and it stops after as many tries as you allow.",
			"handles retries, backoff, deadlines and circuit breaking. You set the attempts and the waits, and you decide which failures are worth another try. It has no defaults for any of them.",
		],
	},
	{
		id: "mycocepurus",
		about: "asked twice",
		side: "server",
		from: "shop",
		to: "bank",
		screen: ["paid: 0", "charges: 0"],
		memory: ["numbers I have seen", "stored keys"],
		people: [
			"Now somebody keeps saying the same thing to you. You know it is the same thing, so you ignore the repeats. A machine does not know that. It does the job again every time it is asked.",
			"The client that retries cannot tell whether its first POST got through. If the server runs the handler for every copy, one payment becomes several.",
		],
		problem: [
			{ text: ["pay 1 coffee", "POST /payments"], end: "in", screen: ["paid: 1", "charges: 1"], note: ["The shop gets no answer, so it keeps asking.", "The response is slow, so the client retries."] },
			{ text: ["pay 1 coffee", "POST /payments"], end: "in", screen: ["paid: 2", "charges: 2"] },
			{ text: ["pay 1 coffee", "POST /payments"], end: "in", screen: ["paid: 3", "charges: 3"] },
		],
		wrong: [
			"The shop wanted one payment. It asked three times, so the bank took the money three times.",
			"Three copies of one request ran the handler three times.",
		],
		place: "Put the ant in the yellow box, next to the bank it works for.",
		baggie: ["three payments for one coffee. ouch.", "see the number on the note? that's how it knows."],
		helped: [
			{
				text: ["pay 1 coffee", "POST /payments"],
				tag: ["order 4172", "Idempotency-Key: 4172"],
				thinks: ["Order 4172. That one is new to me. Go ahead, and I will write the number down.", "Key 4172 is not in the store. Claim it, run the handler, and store what it answers."],
				remembers: ["4172: paid", "4172: 201"],
				after: true,
				end: "in",
				screen: ["paid: 1", "charges: 1"],
			},
			{
				text: ["pay 1 coffee", "POST /payments"],
				tag: ["order 4172", "Idempotency-Key: 4172"],
				thinks: ["4172 again. I have seen this number, and it is already paid.", "Key 4172 is in the store. Replay the saved response."],
				end: "same",
				reply: ["4172 is paid", "201, replayed"],
			},
		],
		does: [
			"writes down the number on every request. A number it has seen gets the answer it got before, and only a new one goes through.",
			"runs one successful execution per Idempotency-Key for as long as you keep the key, and replays its response to later retries. A copy that arrives while the first is still running gets a 409, and a key reused with a different body gets a 422.",
		],
	},
	{
		id: "fishhook-ant",
		about: "a stranger calls",
		side: "server",
		from: "internet",
		to: "shop",
		screen: ["paid: 0", "events: 0"],
		memory: ["stamps I trust", "signing keys"],
		people: [
			"Somebody phones and says they are from your bank. You would want proof. Anyone on the internet can send a message to a server and say they are somebody else.",
			"A webhook endpoint is a public URL. Anybody who finds it can POST an event that looks as if it came from your payment provider.",
		],
		problem: [
			{ text: ["bank: it's paid", "payment.succeeded"], signed: true, end: "in", screen: ["paid: 1", "events: 1"], note: ["The round stamp is the bank's. Watch which notes have it.", "The round mark is a valid signature. Watch which requests have it."] },
			{ text: ["bank: it's paid", "payment.succeeded"], end: "in", screen: ["paid: 2", "events: 2"] },
			{ text: ["bank: it's paid", "payment.succeeded"], end: "in", screen: ["paid: 3", "events: 3"] },
		],
		wrong: [
			"Only the first note came from the bank. The other two were fake, and the shop believed them.",
			"Only the first request had a valid signature. The handler processed all three.",
		],
		place: "Put the ant in the yellow box, next to the shop it works for.",
		baggie: ["they let in anybody who said \"bank\"!", "real ants smell who belongs in the nest. this one checks the stamp."],
		helped: [
			{
				text: ["bank: it's paid", "payment.succeeded"],
				tag: ["stamp: bank", "signature: 9f2c"],
				signed: true,
				thinks: ["I know this stamp. It really is the bank. Come in.", "HMAC over the timestamp and the raw body gives 9f2c. It matches, and it was sent just now."],
				remembers: ["the bank's stamp", "bank: its secret"],
				end: "in",
				screen: ["paid: 1", "events: 1"],
			},
			{
				text: ["bank: it's paid", "payment.succeeded"],
				tag: ["stamp: none", "signature: none"],
				thinks: ["You say you are the bank, but where is your stamp? Out.", "There is no signature header. Refused."],
				end: "thrown",
			},
			{
				text: ["bank: it's paid", "payment.succeeded"],
				tag: ["stamp: drawn on", "signature: 1111"],
				thinks: ["That stamp is drawn on by hand. Out.", "I work out 9f2c and this says 1111. Refused."],
				end: "thrown",
			},
		],
		does: [
			"checks the stamp on every message. If the sender did not put it there, the message does not get in.",
			"verifies a webhook's signature over the raw body, and the timestamp where the sender signs one, before any handler runs. A valid request sent a second time is caught by the replay store you give it. It has presets for Stripe, GitHub, Slack and others.",
		],
	},
	{
		id: "burying-beetle",
		about: "old news",
		side: "server",
		from: "friends",
		to: "calendar",
		screen: ["party: on", "status: on"],
		memory: ["newest so far", "last version"],
		people: [
			"News can reach you in the wrong order. A friend says the party is cancelled, and an hour later yesterday's invitation arrives. You know which is newer. A machine believes whatever it heard last.",
			"Queues and webhooks do not promise order. An update that was held up can arrive after a newer one, and a consumer that writes every event will overwrite new data with old.",
		],
		problem: [
			{ text: ["it's cancelled", "status: cancelled"], end: "in", screen: ["cancelled", "status: cancelled"], note: ["Today's news arrives first.", "Version 8 arrives first."] },
			{ text: ["it's on!", "status: on"], end: "in", screen: ["party: on", "status: on"], note: ["Yesterday's was held up on the way.", "Version 7 was held up in the queue."] },
		],
		wrong: [
			"The invitation was older, but it came last. Now the calendar says the party is on.",
			"Version 7 overwrote version 8, so the record is wrong.",
		],
		place: "Put the beetle in the yellow box, next to the calendar it works for.",
		baggie: ["now you'd go to a party that isn't there.", "yesterday's news goes in the ground."],
		helped: [
			{
				text: ["it's cancelled", "status: cancelled"],
				tag: ["sent today", "version: 8"],
				thinks: ["Sent today. That is newer than anything I have. In it goes.", "Version 8 is higher than what I have. Apply."],
				remembers: ["today's news", "party: 8"],
				end: "in",
				screen: ["cancelled", "status: cancelled"],
			},
			{
				text: ["it's on!", "status: on"],
				tag: ["sent yesterday", "version: 7"],
				thinks: ["Sent yesterday? I already have news from today. You are too late.", "7 is lower than 8. Stale."],
				end: "buried",
			},
		],
		does: [
			"looks at when each message was sent. If it already has something newer, it buries the old one.",
			"compares each event's version with the last one it applied and answers apply, stale or deleted. A deleted entity stays deleted.",
		],
	},
	{
		id: "repletes",
		about: "the same question",
		side: "server",
		from: "customers",
		to: "office",
		screen: both("until 6"),
		memory: ["answers I keep", "cache"],
		people: [
			"Imagine being asked the same question all day, and having to go and look up the answer every time. Servers get the same questions thousands of times.",
			"Some reads are slow and rarely change. Without a cache every request pays for the same trip to the database or the API behind it.",
		],
		problem: [
			{ text: ["open until?", "GET /hours"], end: "fetch", reply: both("until 6"), note: ["Somebody has to go to the office to find out.", "The first request goes all the way to the origin."] },
			{ text: ["open until?", "GET /hours"], end: "fetch", reply: both("until 6"), note: ["The next customer asks, and somebody goes again.", "So does the second, for the same answer."] },
		],
		wrong: [
			"Every customer had to wait for the same walk to the office and back.",
			"Two identical reads, two full round trips.",
		],
		place: "Put the round ant in the yellow box, next to the office it works for.",
		baggie: ["all that walking for the same answer.", "it only had to ask once."],
		helped: [
			{
				text: ["open until?", "GET /hours"],
				thinks: ["I do not know that yet. Go and ask the office, and I will keep the answer.", "No entry under the key \"hours\". Run the action."],
				remembers: ["open until 6", "hours: until 6, fresh"],
				end: "fetch",
				reply: both("until 6"),
			},
			{
				text: ["open until?", "GET /hours"],
				thinks: ["I know this one! Until 6.", "Fresh. Serve it from the store."],
				end: "stored",
				reply: both("until 6"),
			},
			{
				text: ["open until?", "GET /hours"],
				thinks: ["Still until 6. No need to go anywhere.", "Still fresh. Serve."],
				end: "stored",
				reply: both("until 6"),
			},
		],
		does: [
			"keeps the answer. The first person waits, everybody after that does not, and it asks again once the answer is too old.",
			"decides what a read does. Fresh, it serves. Stale, it serves and refreshes behind. Older than that, it asks again, and serves the stored value only if that fails.",
		],
	},
];
