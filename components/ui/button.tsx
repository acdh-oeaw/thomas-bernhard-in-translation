"use client";

import { compose, type GetVariantProps, styles } from "@acdh-oeaw/style-variants";
import type { ReactNode, Ref } from "react";
import {
	Button as AriaButton,
	type ButtonProps as AriaButtonProps,
	composeRenderProps,
} from "react-aria-components";

import { focusRing } from "@/components/ui/focus-ring";

export const buttonStyles = compose(
	focusRing,
	styles({
		base: "inline-flex cursor-default items-center justify-center rounded-md font-medium whitespace-nowrap transition",
		variants: {
			size: {
				sm: "h-8 rounded-md px-3 text-xs",
				md: "h-9 px-4 py-2 text-sm",
				lg: "h-10 rounded-md px-8 text-sm",
				icon: "size-9",
			},
			variant: {
				primary: "bg-primary text-on-primary shadow-xs hover:bg-primary/90 pressed:bg-primary/80",
				secondary:
					"bg-secondary text-on-secondary shadow-xs hover:bg-secondary/80 pressed:bg-secondary/70",
				negative:
					"bg-negative text-on-negative shadow-xs hover:bg-negative/90 pressed:bg-negative/80",
				outline:
					"border border-input bg-background shadow-xs hover:bg-accent hover:text-on-accent pressed:bg-accent/90",
				ghost: "hover:bg-accent hover:text-on-accent pressed:bg-accent/90",
				// link: "text-primary underline-offset-4 hover:underline",
			},
			isDisabled: {
				true: "pointer-events-none opacity-50 forced-colors:text-[GrayText]",
			},
		},
		defaults: {
			size: "md",
			variant: "primary",
		},
	}),
);

export type ButtonVariantProps = GetVariantProps<typeof buttonStyles>;

export interface ButtonProps extends AriaButtonProps, ButtonVariantProps {
	ref?: Ref<HTMLButtonElement>;
}

export function Button(props: ButtonProps): ReactNode {
	const { children, className, size, variant, ...rest } = props;

	return (
		<AriaButton
			{...rest}
			className={composeRenderProps(className, (className, renderProps) => {
				return buttonStyles({ ...renderProps, className, size, variant });
			})}
		>
			{children}
		</AriaButton>
	);
}
