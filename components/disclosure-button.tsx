import type { ReactNode } from "react";

interface DisclosureButtonProps {
	controls: string;
	label: string;
	state: boolean;
	setState: Function;
}

export function DisclosureButton(props: DisclosureButtonProps): ReactNode {
	const className = props.state
		? "lowercase transition font-medium text-link-active"
		: "lowercase text-link transition hover:text-link-hover focus-visible:text-link-hover";
	return (
		<button
			aria-controls={props.controls}
			// aria-current={props.state}
			aria-expanded={props.state}
			className={className}
			onClick={() => {
				props.setState(true);
			}}
			type="button"
		>
			{props.label}
		</button>
	);
}
