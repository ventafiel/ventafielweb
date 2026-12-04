"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Poppins } from "next/font/google";
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import { formatOrderAmount } from "@/store/PalaPizzaEcommerce/orderTotals";
import { cachedEcommerceRequest } from "@/store/PalaPizzaEcommerce/ApiCacheStore";
import { useEcommerceCacheScope } from "@/hooks/useEcommerceCacheScope";
import { GetSucursalesApp } from "@/libs/FidelizacionApi/FidelizacionSucursales";
import ProductConfigurationSummary from "@/components/PalapizzaEcommerce/ProductConfigurationSummary";
import HeaderPalapizza from "@/components/PalapizzaEcommerce/HeaderPalapizza";
import TotalsCard from "@/components/PalapizzaEcommerce/TotalsCard";
import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    display: "swap",
    variable: "--font-poppins",
});
const panel =
    "rounded-[20px] border border-black/[0.05] bg-white p-3 shadow-[0_4px_14px_rgba(0,0,0,0.035)] sm:p-4";
const integer = (value: unknown): number | null =>
    typeof value === "number" && Number.isSafeInteger(value)
        ? value
        : typeof value === "string" && /^\d+$/.test(value) && Number.isSafeInteger(Number(value))
          ? Number(value)
          : null;

function ProductCard({ title, img, configuration, quantity, price }: Product) {
    const lineTotal = (Math.round(price * 100) * quantity) / 100;

    return (
        <article className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <img
                src={img || "/images/palapizzaicons/product-placeholder.png"}
                alt={title}
                className="h-[60px] w-[66px] shrink-0 rounded-lg bg-[#f1f1f1] object-contain"
            />
            <div className="min-w-0 flex-1 py-0.5">
                <h2 className="m-0 text-xs font-semibold leading-snug text-[#111111] sm:text-sm">
                    {title}
                </h2>
                <p className="mt-1 text-[10px] text-black/70">
                    {quantity} {quantity === 1 ? "unidad" : "unidades"}
                </p>
                <ProductConfigurationSummary configuration={configuration} />
            </div>
            <span className="shrink-0 pt-0.5 text-[11px] font-semibold tabular-nums text-[#111111] sm:text-xs">
                {formatOrderAmount(lineTotal)}
            </span>
        </article>
    );
}

export default function OrderConfirmPage() {
    const router = useRouter();
    const params = useParams<{ lang?: string }>();
    const searchParams = useSearchParams();
    const query = searchParams.toString();
    const lastOrder = useStoreEcommerce(
        (state) => state.historyOrders[state.historyOrders.length - 1]
    );
    const orderContext = lastOrder?.checkoutContext;
    const products = lastOrder?.products ?? [];
    const totals = { subTotal: lastOrder?.subTotal ?? 0, itbis: lastOrder?.itbis ?? 0,
        propina: lastOrder?.propina ?? 0, total: lastOrder?.total ?? 0,
        quantity: products.reduce((total, product) => total + product.quantity, 0) };
    const [returnQuery, setReturnQuery] = useState(query);
    const [contextReady, setContextReady] = useState(false);
    const [context, setContext] = useState<{
        posconfig_id: number | null;
        table_number: number | null;
    }>({ posconfig_id: null, table_number: null });
    const [sucursalName, setSucursalName] = useState("Cargando...");
    const { cacheScope, cacheRevision } = useEcommerceCacheScope(contextReady ? returnQuery : null);
    const catalogPath =
        "/" +
        (params.lang ?? "es") +
        "/palapizza-ecommerce" +
        (returnQuery ? "?" + returnQuery : "");
    const ratingPath =
        "/" +
        (params.lang ?? "es") +
        "/palapizza-ecommerce/calificar-orden" +
        (returnQuery ? "?" + returnQuery : "");

    // Recupera la sucursal y la mesa del pedido, de la URL o de la sesión.
    useEffect(() => {
        let saved: Record<string, unknown> = {};
        try {
            saved = JSON.parse(sessionStorage.getItem("palapizzaCheckoutContext") ?? "{}") ?? {};
        } catch {
            /* Recupera el contexto desde la URL si no hay almacenamiento. */
        }
        const url = new URLSearchParams(
            orderContext?.query || query || (typeof saved.query === "string" ? saved.query : "")
        );
        for (const key of ["posconfig_id", "table_number"] as const) {
            const value =
                integer(orderContext?.[key]) ?? integer(url.get(key)) ?? integer(saved[key]);
            if (value !== null) url.set(key, String(value));
        }
        if (!url.has("floor_id") && integer(saved.floor_id) !== null)
            url.set("floor_id", String(saved.floor_id));
        setReturnQuery(url.toString());
        setContext({
            posconfig_id: integer(url.get("posconfig_id")),
            table_number: integer(url.get("table_number")),
        });
        setContextReady(true);
    }, [query, orderContext]);

    // Consulta el nombre de la sucursal usando la caché existente del catálogo.
    useEffect(() => {
        if (!contextReady) return;
        let active = true;
        if (context.posconfig_id === null) {
            setSucursalName("Sucursal no especificada");

            return;
        }
        setSucursalName("Cargando...");
        cachedEcommerceRequest(cacheScope, "sucursales", { empresaid: 1339 }, () =>
            GetSucursalesApp({ empresaid: 1339 })
        )
            .then((branches: { empresaid: number; nombre: string }[]) => {
                if (!Array.isArray(branches)) throw new Error("Respuesta de sucursales no valida");
                if (active)
                    setSucursalName(
                        branches.find((branch) => Number(branch.empresaid) === context.posconfig_id)
                            ?.nombre ?? "Sucursal no encontrada"
                    );
            })
            .catch(() => {
                if (active) setSucursalName("No se pudo cargar la sucursal");
            });

        return () => {
            active = false;
        };
    }, [contextReady, context.posconfig_id, cacheScope, cacheRevision]);

    return (
        <div
            className={
                "pala-pizza-font " + poppins.variable + " min-h-dvh bg-[#f8f8f8] text-[#111111]"
            }
        >
            <div className="mx-auto w-full max-w-[640px] px-3 pb-8 pt-3 sm:px-4 sm:pt-5">
                <button
                    type="button"
                    onClick={() => router.push(catalogPath)}
                    aria-label="Volver al menú"
                    className="mb-2 flex h-7 w-7 items-center justify-center border-0 bg-transparent p-0"
                >
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                            d="m15 18-6-6 6-6"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
                <HeaderPalapizza sucursalName={sucursalName} tableNumber={context.table_number} />
                <main className="mt-4 space-y-4">
                    <section className={panel} aria-labelledby="order-title">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h1 id="order-title" className="text-sm font-bold">
                                Tu pedido
                            </h1>
                            <span className="text-[10px]">
                                {totals.quantity} {totals.quantity === 1 ? "producto" : "productos"}
                            </span>
                        </div>
                        {products.length ? (
                            <div className="divide-y divide-black/10">
                                {products.map((item) => (
                                    <ProductCard key={item.id} {...item} />
                                ))}
                            </div>
                        ) : (
                            <div className="py-8 text-center">
                                <p className="text-sm text-black/60">
                                    Todavía no tienes un pedido confirmado.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => router.push(catalogPath)}
                                    className="mt-3 rounded-full border-0 bg-[#287d00] px-5 py-2 text-xs font-semibold text-white"
                                >
                                    Explorar menú
                                </button>
                            </div>
                        )}
                        {lastOrder?.note && (
                            <p className="mt-3 border-t border-black/10 pt-3 text-[11px] text-black/70">
                                <span className="font-semibold">Nota: </span>
                                {lastOrder.note}
                            </p>
                        )}
                    </section>
                    {lastOrder && (
                        <TotalsCard
                            subTotal={totals.subTotal}
                            itbis={totals.itbis}
                            propina={totals.propina}
                            total={totals.total}
                            showButton={false}
                        />
                    )}
                    {lastOrder && (
                        <button
                            type="button"
                            onClick={() => router.push(ratingPath)}
                            className="h-11 w-full rounded-full border-0 bg-[#df1018] text-sm font-semibold text-white hover:bg-[#c80e16]"
                        >
                            Calificar orden
                        </button>
                    )}
                </main>
            </div>
        </div>
    );
}
