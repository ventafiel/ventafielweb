"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Poppins } from "next/font/google";
import HeaderPalapizza from "@/components/PalapizzaEcommerce/HeaderPalapizza";
import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";
import { GetProductsDetailsApp } from "@/libs/ShoppingApi/ProductosRequest";
import { useEcommerceCacheScope } from "@/hooks/useEcommerceCacheScope";
import { cachedEcommerceRequest } from "@/store/PalaPizzaEcommerce/ApiCacheStore";
import { GetSucursalesApp } from "@/libs/FidelizacionApi/FidelizacionSucursales";
import {
    configuration, configurationId, groupDisplayName, groupKind, groupOptions, optionDisplayName, halfNumber, initialSelections,
    isHalf, optionKey, orderedGroups, unitPrice, visibleGroups,
} from "@/libs/ShoppingApi/ProductDetails";
import type { DetailGroup, DetailSelection, ProductDetailsResponse } from "@/libs/ShoppingApi/ProductDetails";
import { formatOrderAmount, readProductTaxRate } from "@/store/PalaPizzaEcommerce/orderTotals";
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });
const money = formatOrderAmount;
const integerParam = (value: string | null) => value && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : null;
const placeholder = "/images/palapizzaicons/product-placeholder.png";

export default function ProductDetailPage() {
    const router = useRouter();
    const params = useParams<{ lang: string; productId: string }>();
    const searchParams = useSearchParams();
    const sucursalId = integerParam(searchParams.get("posconfig_id"));
    const productId = integerParam(params.productId);
    const tableNumber = integerParam(searchParams.get("table_number"));
    const [detail, setDetail] = useState<ProductDetailsResponse | null>(null);
    const [selections, setSelections] = useState<DetailSelection>({});
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const [sucursalName, setSucursalName] = useState("Cargando...");
    const [adding, setAdding] = useState(false);
    const addProductToCart = useStoreEcommerce(state => state.addProductToCart);
    const query = searchParams.toString();
    const { cacheScope, cacheRevision } = useEcommerceCacheScope(query);
    const catalogPath = `/${params.lang}/palapizza-ecommerce${query ? `?${query}` : ""}`;

    useEffect(() => {
        const controller = new AbortController();
        setDetail(null);
        setSelections({});
        setQuantity(1);
        setLoading(true);
        setError("");
        setAdding(false);
        if (sucursalId === null || productId === null) {
            setError("Falta un producto o una sucursal valida en la URL.");
            setLoading(false);

            return;
        }

        GetProductsDetailsApp({ empresaid: sucursalId, productoId: productId }, { signal: controller.signal })
            .then((result: ProductDetailsResponse) => {
                if (!result?.infoProduct || !Number.isFinite(Number(result.infoProduct.precio))) {
                    throw new Error("Respuesta de detalle no valida");
                }
                if (controller.signal.aborted) return;
                setDetail(result);
                setSelections(initialSelections(orderedGroups(result)));
            })
            .catch((reason: Error) => {
                if (!controller.signal.aborted) {
                    console.error("Error al cargar detalle:", reason);
                    setError("No se pudo cargar el detalle del producto.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [productId, sucursalId, retry]);

    useEffect(() => {
        let active = true;
        setSucursalName("Cargando...");
        cachedEcommerceRequest(cacheScope, "sucursales", { empresaid: 1339 }, () => GetSucursalesApp({ empresaid: 1339 }))
            .then((branches: { empresaid: number; nombre: string }[]) => {
                if (!Array.isArray(branches)) throw new Error("Respuesta de sucursales no valida");
                if (active) setSucursalName(branches.find(branch => Number(branch.empresaid) === sucursalId)?.nombre ?? "Sucursal no encontrada");
            })
            .catch(() => {
                if (active) setSucursalName("No se pudo cargar la sucursal");
            });

        return () => { active = false; };
    }, [sucursalId, cacheScope, cacheRevision]);

    const groups = detail ? orderedGroups(detail) : [];
    const visible = visibleGroups(groups, selections);
    const price = detail ? unitPrice(Number(detail.infoProduct.precio), groups, selections) : 0;
    const chosenConfiguration = configuration(groups, selections);
    const title = detail?.infoProduct.nombre || detail?.product?.name || "";
    const image = [detail?.infoProduct.imagenUrl, ...(detail?.infoProduct.productImages ?? []).map(item => item.imageUrl)]
        .find(url => typeof url === "string" && url.trim().length > 0) || placeholder;

    const choose = (group: DetailGroup, id: number) => {
        setSelections(current => {
            const multiple = groupKind(group) === "extra";
            const chosen = current[group.id] ?? [];
            const next: DetailSelection = { ...current, [group.id]: multiple
                ? chosen.includes(id) ? chosen.filter(item => item !== id) : [...chosen, id]
                : [id] };
            const allowed = new Set(visibleGroups(groups, next).map(item => String(item.id)));

            return Object.fromEntries<number[]>(Object.entries(next).filter(([key]) => allowed.has(key)));
        });
    };

    const renderGroup = (group: DetailGroup) => (
        <fieldset key={group.id} className="mt-3 min-w-0 border-0 p-0">
            <legend className="mb-2 text-xs font-medium text-black/60">{groupDisplayName(group)}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {groupOptions(group).map(option => {
                    const id = optionKey(option);
                    const selected = (selections[group.id] ?? []).includes(id);
                    const extra = Number(option.extra_price ?? 0);
                    const kind = groupKind(group);

                    return (
                        <button key={id} type="button" aria-pressed={selected}
                            onClick={() => choose(group, id)}
                            className={`min-h-11 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${selected
                                ? kind === "ingredient" ? "border-[#0F7D40] bg-[#195b38] text-white" : "border-[#ed2127] bg-[#ed2127] text-white"
                                : "border-[#0F7D40]/40 bg-white text-[#111]"}`}>
                            <span className="block font-medium">{selected ? "\u2713 " : ""}{optionDisplayName(option.product_name, kind)}</span>
                            {extra !== 0 && <span className="mt-1 block text-[11px]">{extra > 0 ? "+" : ""}{money(extra)}</span>}
                        </button>
                    );
                })}
            </div>
            {Number(group.base_price ?? 0) !== 0 && <p className="mt-1 text-xs text-black/60">Precio del grupo: {money(Number(group.base_price))}</p>}
        </fieldset>
    );

    const renderSection = (kind: "ingredient" | "extra", label: string) => {
        const items = visible.filter(group => groupKind(group) === kind);
        if (!items.length) return null;
        const halves = items.filter(group => isHalf(group.name));

        return (
            <section className="mt-5">
                <h2 className="text-sm font-semibold">{label}</h2>
                {items.filter(group => !isHalf(group.name)).map(renderGroup)}
                {[1, 2].map(half => {
                    const part = halves.filter(group => halfNumber(group.name) === half);

                    return part.length > 0 ? (
                        <div key={half} className="mt-3 rounded-xl border border-black/10 p-3">
                            <h3 className="text-xs font-semibold text-[#0F7D40]">Selección {half}</h3>
                            {part.map(renderGroup)}
                        </div>
                    ) : null;
                })}
            </section>
        );
    };

    const confirm = () => {
        if (!detail || adding || loading) return;
        setAdding(true);
        const product: Product = {
            id: configurationId(String(productId), groups, selections),
            sourceProductId: String(productId),
            title,
            description: detail.infoProduct.descripcion ?? "",
            img: image,
            type: detail.infoProduct.type,
            price,
            itbis: readProductTaxRate(detail.infoProduct.itbis),
            quantity: 1,
            configuration: chosenConfiguration,
        };
        addProductToCart(product, quantity);
        router.push(catalogPath);
    };

    return (
        <div className={`${poppins.className} min-h-dvh bg-white text-[#151515]`}>
            <div className="mx-auto max-w-[600px] px-3 pb-32 pt-2 sm:px-5">
                <button type="button" onClick={() => router.push(catalogPath)} aria-label="Volver al menu" className="mb-2 bg-transparent px-1 py-2 text-xl">&lsaquo;</button>
                <HeaderPalapizza sucursalName={sucursalName} tableNumber={tableNumber} />
                {loading ? (
                    <div role="status" className="mt-4 animate-pulse space-y-4">
                        <div className="aspect-video rounded-2xl bg-black/10" />
                        <p className="text-sm">Cargando detalle...</p>
                    </div>
                ) : error ? (
                    <div role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                        <p>{error}</p>
                        <button type="button" onClick={() => setRetry(value => value + 1)} className="mt-3 rounded-lg border border-red-300 px-4 py-2">Reintentar</button>
                    </div>
                ) : detail ? (
                    <>
                        <img src={image} alt={title} onError={event => { if (!event.currentTarget.src.endsWith(placeholder)) event.currentTarget.src = placeholder; }}
                            className="mt-3 aspect-video w-full rounded-2xl bg-white object-contain object-center" />
                        <h1 className="mt-3 text-xl font-semibold">{title}</h1>
                        <p className="mt-3 text-xs text-black/60">Precio unitario</p>
                        <p aria-live="polite" className="text-lg font-bold">{money(price)}</p>
                        {detail.infoProduct.descripcion && <p className="mt-3 text-sm leading-relaxed text-black/50">{detail.infoProduct.descripcion}</p>}
                        <div className="mt-4 flex items-center justify-between border-y border-black/5 py-3">
                            <span className="text-sm">Cantidad</span>
                            <div className="inline-flex h-9 w-[100px] shrink-0 items-center justify-between overflow-hidden rounded-full bg-[#def4d5] px-1 text-[#287d00]">
                                <button type="button" aria-label="Disminuir cantidad" disabled={quantity <= 1}
                                    onClick={() => setQuantity(value => Math.max(1, value - 1))}
                                    className="flex h-8 w-8 shrink-0 appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#287d00] shadow-none transition-colors hover:bg-[#cdecbd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#287d00] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent">
                                    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                        <path d="M4 6H16M6 6.5V15.5C6 16.33 6.67 17 7.5 17H12.5C13.33 17 14 16.33 14 15.5V6.5M8 6V3H12V6M7 3H13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>
                                <span aria-live="polite" className="min-w-5 text-center text-sm font-medium leading-none tabular-nums">{quantity}</span>
                                <button type="button" aria-label="Aumentar cantidad" onClick={() => setQuantity(value => value + 1)}
                                    className="flex h-8 w-8 shrink-0 appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#287d00] shadow-none transition-colors hover:bg-[#cdecbd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#287d00]">
                                    <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                        <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        {visible.some(group => groupKind(group) === "size") && (
                            <section className="mt-5"><h2 className="text-sm font-semibold">Tamaños</h2>{visible.filter(group => groupKind(group) === "size").map(renderGroup)}</section>
                        )}
                        {visible.some(group => groupKind(group) === "preparation") && (
                            <section className="mt-5"><h2 className="text-sm font-semibold">¿Cómo quieres los toppings?</h2>{visible.filter(group => groupKind(group) === "preparation").map(renderGroup)}</section>
                        )}
                        {renderSection("ingredient", "Ingredientes")}
                        {renderSection("extra", "Adicionales")}
                        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-black/10 bg-white">
                            <div className="mx-auto max-w-[600px] px-4 py-3">
                                <div className="mb-3 flex items-center justify-between text-sm"><span>Subtotal</span><strong aria-live="polite">{money(Math.round(price * quantity * 100) / 100)}</strong></div>
                                <button type="button" disabled={adding} onClick={confirm} className="w-full rounded-full bg-[#FE281D] py-3 text-sm font-semibold text-white disabled:opacity-50">{adding ? "Agregando..." : "Confirmar orden"}</button>
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
}
