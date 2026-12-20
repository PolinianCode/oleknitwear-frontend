import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
    CURRENCY_COOKIE,
    DEFAULT_LOCALE,
    LOCALE_COOKIE,
    currencyForCountry,
    isLocale,
    localeForCountry,
    localeFromAcceptLanguage,
    splitLocale,
    type Locale,
} from './lib/i18n/config';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY;

function decodeJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
        return JSON.parse(json);
    } catch {
        return null;
    }
}

function clientIp(request: NextRequest): string | null {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
        const entries = forwarded.split(',').map((entry) => entry.trim()).filter(Boolean);
        const last = entries[entries.length - 1];
        if (last) return last;
    }
    return request.headers.get('x-real-ip')?.trim() || null;
}

function proxyApi(request: NextRequest) {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, API_URL);
    const headers = new Headers(request.headers);
    headers.delete('x-internal-key');
    headers.delete('x-client-ip');

    const ip = clientIp(request);
    if (INTERNAL_API_KEY && ip) {
        headers.set('x-internal-key', INTERNAL_API_KEY);
        headers.set('x-client-ip', ip);
    }

    return NextResponse.rewrite(target, { request: { headers } });
}

const YEAR_SECONDS = 60 * 60 * 24 * 365;

function country(request: NextRequest): string | null {
    return request.headers.get('x-vercel-ip-country') ?? request.headers.get('cf-ipcountry');
}

function detectLocale(request: NextRequest): Locale {
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    if (isLocale(saved)) return saved;
    return localeForCountry(country(request))
        ?? localeFromAcceptLanguage(request.headers.get('accept-language'))
        ?? DEFAULT_LOCALE;
}

function withRegionalCurrency(request: NextRequest, response: NextResponse) {
    if (!request.cookies.has(CURRENCY_COOKIE)) {
        response.cookies.set(CURRENCY_COOKIE, currencyForCountry(country(request)), { path: '/', maxAge: YEAR_SECONDS, sameSite: 'lax' });
    }
    return response;
}

function redirectToLogin(request: NextRequest, locale: Locale, from: string) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set('from', from);
    return NextResponse.redirect(loginUrl);
}

function guardAccount(request: NextRequest, locale: Locale, path: string) {
    const accessToken = request.cookies.get('accessToken');
    const payload = accessToken ? decodeJwtPayload(accessToken.value) : null;
    if (!payload) return redirectToLogin(request, locale, path);

    if (path.startsWith('/admin') && payload.role !== 'admin') {
        return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }

    return null;
}

export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    if (pathname.startsWith('/api/')) return proxyApi(request);

    const { locale, path } = splitLocale(pathname);

    if (!locale) {
        const target = detectLocale(request);
        const url = new URL(`/${target}${pathname === '/' ? '' : pathname}${search}`, request.url);
        return withRegionalCurrency(request, NextResponse.redirect(url, 307));
    }

    if (path.startsWith('/admin') || path.startsWith('/profile')) {
        const denied = guardAccount(request, locale, path);
        if (denied) return denied;
    }

    return withRegionalCurrency(request, NextResponse.next());
}

export const config = {
    matcher: ['/((?!_next/|images/|favicon|apple-touch-icon|site.webmanifest|og-image|robots.txt|sitemap.xml|.*\\.[a-zA-Z0-9]+$).*)'],
};
