// The site has two views: the vivarium, and a plain list of the projects at an
// address of its own. index.html sends somebody who chose the list last time
// straight to it, so the key is read there as well.

export const SIMPLE_PATH = "/simple/";

const VIEW_KEY = "smiduweorc-view";

export function rememberView(view: "simple" | "full"): void {
	try {
		localStorage.setItem(VIEW_KEY, view);
	} catch {
		// Not remembered. The link still goes where it says.
	}
}
