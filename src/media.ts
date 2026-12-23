import { useCallback, useSyncExternalStore } from "react";

/** False in the prerendered HTML and while it hydrates, then the real answer:
 *  the build cannot know the visitor's screen, and a first render that
 *  guessed differently from the HTML would not hydrate. */
export function useMediaQuery(query: string): boolean {
	const subscribe = useCallback(
		(onChange: () => void) => {
			const mq = window.matchMedia(query);
			mq.addEventListener("change", onChange);
			return () => mq.removeEventListener("change", onChange);
		},
		[query],
	);
	return useSyncExternalStore(
		subscribe,
		() => window.matchMedia(query).matches,
		() => false,
	);
}

/** True on touch devices: no cursor, so no hover and nothing to follow. */
export const useCoarsePointer = (): boolean => useMediaQuery("(pointer: coarse)");

const CALM_KEY = "smiduweorc-calm";
const CALM_EVENT = "smiduweorc:calm";

/** Whether the visitor has stopped everything that moves, in the settings. */
const isCalm = (): boolean => document.documentElement.hasAttribute("data-calm");

export function setCalm(calm: boolean): void {
	document.documentElement.toggleAttribute("data-calm", calm);
	try {
		localStorage.setItem(CALM_KEY, calm ? "1" : "0");
	} catch {
		// It still holds for this visit.
	}
	window.dispatchEvent(new Event(CALM_EVENT));
}

const onCalm = (changed: () => void) => {
	window.addEventListener(CALM_EVENT, changed);
	return () => window.removeEventListener(CALM_EVENT, changed);
};
export const useCalm = (): boolean => useSyncExternalStore(onCalm, isCalm, () => false);

/** True if the device asks for less motion or the visitor did. */
export function usePrefersReducedMotion(): boolean {
	const device = useMediaQuery("(prefers-reduced-motion: reduce)");
	const calm = useCalm();
	return device || calm;
}
