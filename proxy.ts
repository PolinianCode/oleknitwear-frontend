import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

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

function redirectToLogin(request: NextRequest) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
}

export function proxy(request: NextRequest) {
    if (request.nextUrl.pathname.startsWith('/api/')) return proxyApi(request);

    const accessToken = request.cookies.get('accessToken');
    if (!accessToken) return redirectToLogin(request);

    const payload = decodeJwtPayload(accessToken.value);
    if (!payload) return redirectToLogin(request);

    if (request.nextUrl.pathname.startsWith('/admin') && payload.role !== 'admin') {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/api/:path*', '/admin/:path*', '/profile/:path*'],
};
