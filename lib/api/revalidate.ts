"use server";

import { cookies } from "next/headers";
import { updateTag } from "next/cache";
import { fetchApi } from "./client";
import { CACHE_TAG_CATEGORIES, CACHE_TAG_PRODUCTS } from "./cache-tags";

async function isAdminSession(): Promise<boolean> {
    const accessToken = (await cookies()).get("accessToken")?.value;
    if (!accessToken) return false;

    try {
        const res = await fetchApi<{ user?: { role?: string } }>("/api/auth/me", {
            headers: { cookie: `accessToken=${accessToken}` },
            cache: "no-store",
        });
        return res.user?.role === "admin";
    } catch {
        return false;
    }
}

export async function revalidateCatalog(): Promise<void> {
    if (!(await isAdminSession())) return;
    updateTag(CACHE_TAG_PRODUCTS);
    updateTag(CACHE_TAG_CATEGORIES);
}
