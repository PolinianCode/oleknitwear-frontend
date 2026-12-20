import { fetchApi, BASE_URL, ApiError } from "./client";
import type { AuthLoginResponse } from "./types";
import type { Locale } from "@/lib/i18n/config";

export interface AuthUser {
    email: string;
    role: "admin" | "customer";
    full_name?: string;
}

export async function login(email: string, password: string, language?: Locale): Promise<AuthUser> {
    const res = await fetchApi<AuthLoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, language }),
    });
    return res.user;
}

export async function register(email: string, password: string, fullName?: string, language?: Locale): Promise<void> {
    await fetchApi("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, full_name: fullName || undefined, language }),
    });
}

export async function logout(): Promise<void> {
    await fetchApi("/api/auth/logout", { method: "POST" });
}

export async function getMe(signal?: AbortSignal): Promise<AuthUser> {
    const res = await fetchApi<AuthLoginResponse>("/api/auth/me", { signal });
    return res.user;
}

export async function refreshToken(signal?: AbortSignal): Promise<boolean> {
    try {
        const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            signal,
        });
        return res.ok;
    } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") throw err;
        return false;
    }
}

export async function verifyEmail(token: string, language?: Locale): Promise<void> {
    await fetchApi("/api/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token, language }),
    });
}

export async function resendVerification(email: string, language?: Locale): Promise<void> {
    await fetchApi("/api/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email, language }),
    });
}

export async function forgotPassword(email: string, language?: Locale): Promise<void> {
    await fetchApi("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email, language }),
    });
}

export async function resetPassword(token: string, password: string): Promise<void> {
    await fetchApi("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
    });
}

export type PasswordIssue = "passwordLength" | "passwordTooLong" | "passwordUppercase" | "passwordLowercase" | "passwordNumber";

export type AuthErrorCode =
    | "generic"
    | "invalidCredentials"
    | "unverified"
    | "emailExists"
    | "disposableEmail"
    | "invalidEmail"
    | "fullNameTooShort"
    | "rateLimited"
    | "alreadyVerified"
    | PasswordIssue;

export function passwordIssue(password: string): PasswordIssue | null {
    if (password.length < 8) return "passwordLength";
    if (password.length > 128) return "passwordTooLong";
    if (!/[A-Z]/.test(password)) return "passwordUppercase";
    if (!/[a-z]/.test(password)) return "passwordLowercase";
    if (!/[0-9]/.test(password)) return "passwordNumber";
    return null;
}

const MESSAGE_CODES: [RegExp, AuthErrorCode][] = [
    [/verify your email/i, "unverified"],
    [/already exists/i, "emailExists"],
    [/disposable/i, "disposableEmail"],
    [/already verified/i, "alreadyVerified"],
    [/invalid email or password/i, "invalidCredentials"],
    [/full name/i, "fullNameTooShort"],
    [/invalid email/i, "invalidEmail"],
    [/at least 8 characters/i, "passwordLength"],
    [/at most 128/i, "passwordTooLong"],
    [/uppercase/i, "passwordUppercase"],
    [/lowercase/i, "passwordLowercase"],
    [/one number/i, "passwordNumber"],
];

export function authErrorCode(err: unknown): AuthErrorCode {
    if (!(err instanceof ApiError)) return "generic";
    if (err.status === 429) return "rateLimited";
    const match = MESSAGE_CODES.find(([pattern]) => pattern.test(err.message));
    if (match) return match[1];
    if (err.status === 401) return "invalidCredentials";
    if (err.status === 403) return "unverified";
    return "generic";
}
