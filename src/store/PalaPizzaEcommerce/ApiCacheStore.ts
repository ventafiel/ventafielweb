"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const API_CACHE_TTL = 5 * 60 * 1000;
export type CacheResource = "sucursales" | "banners" | "categorias" | "productos";
type CacheEntry = { data: unknown; fetchedAt: number; expiresAt: number };
type CacheState = {
    qrContext: string | null;
    generation: number;
    revision: number;
    entries: Record<string, CacheEntry>;
    setQrContext: (context: string) => void;
    expire: (context: string, now?: number) => void;
};

export const qrCacheContext = (query: string) => {
    const params = new URLSearchParams(query);
    params.sort();

    return params.toString();
};

export const useEcommerceApiCache = create<CacheState>()(persist((set, get) => ({
    qrContext: null,
    generation: 0,
    revision: 0,
    entries: {},
    setQrContext: context => {
        if (get().qrContext !== context) {
            set(state => ({ qrContext: context, entries: {}, generation: state.generation + 1, revision: state.revision + 1 }));
        }
    },
    expire: (context, now = Date.now()) => {
        const state = get();
        if (state.qrContext !== context) return;
        const entries = Object.fromEntries(Object.entries(state.entries).filter(([, entry]) => entry.expiresAt > now));
        if (Object.keys(entries).length !== Object.keys(state.entries).length) {
            set({ entries, revision: state.revision + 1 });
        }
    },
}), {
    name: "palapizza-api-cache-v1",
    storage: createJSONStorage(() => ({
        getItem: key => {
            try { return typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(key); } catch { return null; }
        },
        setItem: (key, value) => {
            try { if (typeof sessionStorage !== "undefined") sessionStorage.setItem(key, value); } catch { /* La cache en memoria sigue disponible. */ }
        },
        removeItem: key => {
            try { if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(key); } catch { /* No impide usar la cache en memoria. */ }
        },
    })),
}));

const pending = new Map<string, Promise<unknown>>();
const cacheKey = (resource: CacheResource, params: Record<string, string | number>) =>
    JSON.stringify([resource, Object.entries(params).sort(([a], [b]) => a.localeCompare(b))]);

const validResponse = (resource: CacheResource, response: unknown) => {
    if (Array.isArray(response)) return true;
    if (resource !== "banners" || !response || typeof response !== "object") return false;
    const wrapped = response as { data?: unknown; result?: unknown };

    return Array.isArray(wrapped.data) || Array.isArray(wrapped.result);
};

export const cachedEcommerceRequest = <T>(
    context: string | null,
    resource: CacheResource,
    params: Record<string, string | number>,
    loader: () => Promise<T>,
): Promise<T> => {
    if (context === null) return loader();
    useEcommerceApiCache.getState().setQrContext(context);
    const state = useEcommerceApiCache.getState();
    const key = cacheKey(resource, params);
    const cached = state.entries[key];
    if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.data as T);
    const generation = state.generation;
    const pendingKey = JSON.stringify([generation, context, key]);
    const existing = pending.get(pendingKey);
    if (existing) return existing as Promise<T>;
    const request = Promise.resolve().then(loader).then(data => {
        if (!validResponse(resource, data)) throw new Error(`Respuesta de ${resource} no valida`);
        const current = useEcommerceApiCache.getState();
        if (current.qrContext === context && current.generation === generation) {
            const fetchedAt = Date.now();
            useEcommerceApiCache.setState({ entries: { ...current.entries, [key]: { data, fetchedAt, expiresAt: fetchedAt + API_CACHE_TTL } } });
        }

        return data;
    }).finally(() => { pending.delete(pendingKey); });
    pending.set(pendingKey, request);

    return request;
};
