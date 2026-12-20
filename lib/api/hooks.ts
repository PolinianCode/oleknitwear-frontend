import { useEffect, useState } from "react";
import useSWR from "swr";
import { getProducts, SWR_KEY_PRODUCTS } from "./products";
import { getCategories, SWR_KEY_CATEGORIES } from "./categories";
import { getUsers, SWR_KEY_USERS } from "./users";
import { getAdminOrders, SWR_KEY_ORDERS } from "./orders";
import type { ApiCategory } from "./types";

const ADMIN_PAGE_SIZE = 10;
const ADMIN_ORDERS_PAGE_SIZE = 20;

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    return debounced;
}

export function useAdminProducts(page: number, search: string, enabled = true) {
    const key = enabled
        ? `${SWR_KEY_PRODUCTS}?page=${page}&limit=${ADMIN_PAGE_SIZE}${search ? `&search=${encodeURIComponent(search)}` : ""}`
        : null;
    const { data, error, isLoading, mutate } = useSWR(
        key,
        () => getProducts({ page, limit: ADMIN_PAGE_SIZE, search: search || undefined, cache: "no-store" }),
        { keepPreviousData: true }
    );
    return {
        products: data?.data ?? [],
        meta: data?.meta,
        error,
        isLoading,
        mutate,
    };
}

export function useCategories({ fresh = false }: { fresh?: boolean } = {}) {
    const { data, error, isLoading, mutate } = useSWR<ApiCategory[]>(
        SWR_KEY_CATEGORIES,
        () => getCategories(undefined, fresh ? "no-store" : undefined)
    );
    return { categories: data ?? [], error, isLoading, mutate };
}

export function useAdminUsers(page: number, search: string, enabled = true) {
    const key = enabled
        ? `${SWR_KEY_USERS}?page=${page}&limit=${ADMIN_PAGE_SIZE}${search ? `&search=${encodeURIComponent(search)}` : ""}`
        : null;
    const { data, error, isLoading, mutate } = useSWR(
        key,
        () => getUsers({ page, limit: ADMIN_PAGE_SIZE, search: search || undefined, cache: "no-store" }),
        { keepPreviousData: true }
    );
    return {
        users: data?.data ?? [],
        meta: data?.meta,
        error,
        isLoading,
        mutate,
    };
}

export function useAdminOrders(page: number, search: string, status?: string, enabled = true) {
    const key = enabled
        ? `${SWR_KEY_ORDERS}?page=${page}&limit=${ADMIN_ORDERS_PAGE_SIZE}${search ? `&search=${encodeURIComponent(search)}` : ""}${status ? `&status=${status}` : ""}`
        : null;
    const { data, error, isLoading, mutate } = useSWR(
        key,
        () => getAdminOrders({ page, limit: ADMIN_ORDERS_PAGE_SIZE, search: search || undefined, status: status || undefined, cache: "no-store" }),
        { keepPreviousData: true }
    );
    return {
        orders: data?.data ?? [],
        meta: data?.meta,
        error,
        isLoading,
        mutate,
    };
}
