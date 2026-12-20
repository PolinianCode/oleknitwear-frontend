"use client";

import NextLink from "next/link";
import { usePathname as useNextPathname, useRouter as useNextRouter } from "next/navigation";
import { forwardRef, useMemo, type ComponentProps } from "react";
import { localizePath, splitLocale, type Locale } from "./config";
import { useI18n } from "./client";

type LinkProps = ComponentProps<typeof NextLink> & { locale?: Locale };

function localizeHref(href: LinkProps["href"], locale: Locale): LinkProps["href"] {
    if (typeof href === "string") return localizePath(locale, href);
    if (href.pathname) return { ...href, pathname: localizePath(locale, href.pathname) };
    return href;
}

const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ href, locale, ...rest }, ref) {
    const { locale: current } = useI18n();
    return <NextLink ref={ref} href={localizeHref(href, locale ?? current)} {...rest} />;
});

export default Link;
export { Link };

export function useRouter() {
    const router = useNextRouter();
    const { locale } = useI18n();
    return useMemo(
        () => ({
            ...router,
            push: (href: string, options?: Parameters<typeof router.push>[1]) => router.push(localizePath(locale, href), options),
            replace: (href: string, options?: Parameters<typeof router.replace>[1]) => router.replace(localizePath(locale, href), options),
            prefetch: (href: string) => router.prefetch(localizePath(locale, href)),
        }),
        [router, locale]
    );
}

export function usePathname(): string {
    return splitLocale(useNextPathname()).path;
}
