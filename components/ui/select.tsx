"use client";

import { cn } from "@acdh-oeaw/style-variants";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { type ComponentPropsWithoutRef, Fragment, type ReactNode } from "react";
import {
	Button as AriaButton,
	type ButtonProps as AriaButtonProps,
	Collection as AriaCollection,
	Header as AriaHeader,
	ListBox as AriaListBox,
	ListBoxItem as AriaListBoxItem,
	type ListBoxItemProps as AriaListBoxItemProps,
	type ListBoxProps as AriaListBoxProps,
	Popover as AriaPopover,
	type PopoverProps as AriaPopoverProps,
	Select as AriaSelect,
	SelectValue as AriaSelectValue,
	type SelectValueProps as AriaSelectValueProps,
	Separator as AriaSeparator,
	type SeparatorProps as AriaSeparatorProps,
} from "react-aria-components";

export const Select = AriaSelect;

export const SelectCollection = AriaCollection;

export function SelectValue<T extends object>({
	className,
	...props
}: AriaSelectValueProps<T>): ReactNode {
	return (
		<AriaSelectValue
			className={(values) => {
				return cn(
					"data-[placeholder]:text-on-muted",
					typeof className === "function" ? className(values) : className,
				);
			}}
			{...props}
		/>
	);
}

export function SelectTrigger({ className, children, ...props }: AriaButtonProps): ReactNode {
	return (
		<AriaButton
			className={(values) => {
				return cn(
					"flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs ring-offset-background placeholder:text-on-muted focus:ring-1 focus:ring-focus-ring focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
					typeof className === "function" ? className(values) : className,
				);
			}}
			{...props}
		>
			{(values) => {
				return (
					<Fragment>
						{typeof children === "function" ? children(values) : children}
						<ChevronsUpDownIcon className="size-4 opacity-50" />
					</Fragment>
				);
			}}
		</AriaButton>
	);
}

export function SelectPopover({ className, offset = 0, ...props }: AriaPopoverProps): ReactNode {
	return (
		<AriaPopover
			className={(values) => {
				return cn(
					"relative z-50 w-(--trigger-width) min-w-32 overflow-y-auto rounded-md border bg-overlay text-on-overlay shadow-md data-[entering]:animate-in data-[entering]:fade-in-0 data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[exiting]:zoom-out-95 data-[placement=bottom]:slide-in-from-top-2 data-[placement=left]:slide-in-from-right-2 data-[placement=right]:slide-in-from-left-2 data-[placement=top]:slide-in-from-bottom-2",
					"data-[placement=bottom]:translate-y-1 data-[placement=left]:-translate-x-1 data-[placement=right]:translate-x-1 data-[placement=top]:-translate-y-1",
					typeof className === "function" ? className(values) : className,
				);
			}}
			offset={offset}
			{...props}
		/>
	);
}

export function SelectContent<T extends object>({
	className,
	...props
}: AriaListBoxProps<T>): ReactNode {
	return <AriaListBox className={cn("p-1", className)} {...props} />;
}

export function SelectHeader({
	className,
	...props
}: ComponentPropsWithoutRef<typeof AriaHeader>): ReactNode {
	return <AriaHeader className={cn("px-2 py-1.5 text-sm font-semibold", className)} {...props} />;
}

export function SelectItem({ className, children, ...props }: AriaListBoxItemProps): ReactNode {
	return (
		<AriaListBoxItem
			className={(values) => {
				return cn(
					"relative flex w-full cursor-default items-center rounded-xs py-1.5 pr-8 pl-2 text-sm select-none focus:bg-accent focus:text-on-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
					typeof className === "function" ? className(values) : className,
				);
			}}
			{...props}
		>
			{(values) => {
				return (
					<Fragment>
						{values.isSelected ? (
							<span className="absolute right-2 flex size-4 items-center justify-center">
								<CheckIcon className="size-4" />
							</span>
						) : null}
						{typeof children === "function" ? children(values) : children}
					</Fragment>
				);
			}}
		</AriaListBoxItem>
	);
}

export function SelectSeparator({ className, ...props }: AriaSeparatorProps): ReactNode {
	return <AriaSeparator className={cn("-mx-1 my-1 h-px bg-muted", className)} {...props} />;
}

export type { AriaPopoverProps as SelectPopoverProps };
