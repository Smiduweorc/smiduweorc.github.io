import { useEffect, useRef, type RefObject } from "react";

let locks = 0;

/** Hold the page still until the returned function is called. Counted, because
 *  a card can open while the greeting is still on its way out. */
export function lockPage(): () => void {
	locks++;
	document.body.style.overflow = "hidden";
	let held = true;
	return () => {
		if (!held) return;
		held = false;
		if (--locks === 0) document.body.style.overflow = "";
	};
}

/** Everything a dialog owes the keyboard while `open`: focus goes in and stays
 *  in, Escape closes it, the page behind holds still, and whatever had the
 *  focus gets it back. */
export function useDialog(
	open: boolean,
	box: RefObject<HTMLElement | null>,
	onClose: () => void,
): void {
	// Read when it is needed, so a new function does not reopen the dialog.
	const close = useRef(onClose);
	useEffect(() => {
		close.current = onClose;
	}, [onClose]);

	useEffect(() => {
		if (!open) return;
		const returnTo = document.activeElement as HTMLElement | null;
		const stops = () => [
			...(box.current?.querySelectorAll<HTMLElement>("a[href], button:not([tabindex='-1'])") ?? []),
		];
		stops()[0]?.focus();
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") close.current();
			if (e.key !== "Tab") return;
			const all = stops();
			const last = all[all.length - 1];
			const [edge, other] = e.shiftKey ? [all[0], last] : [last, all[0]];
			if (document.activeElement !== edge && box.current?.contains(document.activeElement)) return;
			e.preventDefault();
			other?.focus();
		};
		document.addEventListener("keydown", onKey);
		const unlock = lockPage();
		return () => {
			document.removeEventListener("keydown", onKey);
			unlock();
			returnTo?.focus({ preventScroll: true });
		};
	}, [open, box]);
}
