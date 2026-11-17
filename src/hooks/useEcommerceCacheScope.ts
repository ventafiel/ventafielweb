"use client";

import { useEffect } from "react";
import { qrCacheContext, useEcommerceApiCache } from "@/store/PalaPizzaEcommerce/ApiCacheStore";

export const useEcommerceCacheScope = (query: string | null) => {
    const scope = query === null ? null : qrCacheContext(query);
    const revision = useEcommerceApiCache(state => state.revision);
    const entries = useEcommerceApiCache(state => state.entries);
    const activeScope = useEcommerceApiCache(state => state.qrContext);

    useEffect(() => {
        if (scope !== null) useEcommerceApiCache.getState().setQrContext(scope);
    }, [scope]);

    useEffect(() => {
        if (scope === null || activeScope !== scope) return;
        const expirations = Object.values(entries).map(entry => entry.expiresAt);
        if (!expirations.length) return;
        const delay = Math.max(0, Math.min(...expirations) - Date.now());
        const timer = window.setTimeout(() => useEcommerceApiCache.getState().expire(scope), delay);

        return () => window.clearTimeout(timer);
    }, [scope, activeScope, entries, revision]);

    return { cacheScope: scope, cacheRevision: revision };
};
