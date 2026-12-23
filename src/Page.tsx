import App from "./App";
import { Simple } from "./Simple";
import { SIMPLE_PATH } from "./view";

/** Whichever of the two views an address is for. */
export function Page({ path }: { path: string }) {
	return path === SIMPLE_PATH || `${path}/` === SIMPLE_PATH ? <Simple /> : <App path={path} />;
}
