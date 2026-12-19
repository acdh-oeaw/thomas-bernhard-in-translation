import { createNavigation } from "next-intl/navigation";
import type { ComponentPropsWithRef, FC } from "react";

import { routing } from "@/config/i18n.config";

const { Link, redirect, usePathname, useRouter } = createNavigation(routing);

export { redirect, usePathname, useRouter };

export type LocaleLinkProps = Omit<ComponentPropsWithRef<typeof Link>, "href"> & {
	href?: string | undefined;
};

export const LocaleLink = Link as FC<LocaleLinkProps>;
