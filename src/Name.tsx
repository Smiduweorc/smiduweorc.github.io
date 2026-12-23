import { Fragment } from "react";

/** A project's name, allowed to break between the words inside it. */
export function Name({ children }: { children: string }) {
	return children.split(/(?<=[a-z])(?=[A-Z])/).map((part, i) => (
		<Fragment key={i}>
			{i > 0 && <wbr />}
			{part}
		</Fragment>
	));
}
