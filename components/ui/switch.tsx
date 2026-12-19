"use client";

import { cn } from "@acdh-oeaw/style-variants";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
	SwitchButton as AriaSwitchButton,
	type SwitchButtonProps as AriaSwitchButtonProps,
	SwitchField as AriaSwitchField,
} from "react-aria-components";

export const SwitchField = AriaSwitchField;

export function SwitchButton({ className, ...props }: AriaSwitchButtonProps): ReactNode {
	return (
		<AriaSwitchButton
			className={(values) => {
				return cn(
					"group flex items-center gap-2 text-primary forced-color-adjust-none",
					typeof className === "function" ? className(values) : className,
				);
			}}
			{...props}
		/>
	);
}

export function SwitchIndicator({
	className,
	...props
}: ComponentPropsWithoutRef<"span">): ReactNode {
	return (
		<span
			aria-hidden={true}
			className={cn(
				"w-9 rounded-full border-2 border-primary bg-background outline-2 outline-offset-2 outline-focus-ring transition group-focus-visible:outline group-pressed:border-muted group-selected:bg-primary group-selected:group-pressed:border-transparent group-selected:group-pressed:bg-primary/80",
				className,
			)}
			{...props}
		>
			<span className="m-0.5 block size-3.5 rounded-full bg-on-background transition group-pressed:bg-on-muted group-selected:translate-x-full group-selected:bg-background" />
		</span>
	);
}
