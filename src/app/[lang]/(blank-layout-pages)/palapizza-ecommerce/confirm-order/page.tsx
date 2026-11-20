"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Poppins } from "next/font/google";
import SelectedMethodPay from "@/components/PalapizzaEcommerce/SelectedMethodPay";
import OrderConfirm from "@/components/PalapizzaEcommerce/OrderConfirm";
import HeaderPalapizza from "@/components/PalapizzaEcommerce/HeaderPalapizza";
import ProductConfigurationSummary from "@/components/PalapizzaEcommerce/ProductConfigurationSummary";
import { useEcommerceCacheScope } from "@/hooks/useEcommerceCacheScope";
import { cachedEcommerceRequest } from "@/store/PalaPizzaEcommerce/ApiCacheStore";
import { GetSucursalesApp } from "@/libs/FidelizacionApi/FidelizacionSucursales";
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";
import type { HistoryOrder } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import { calculateOrderTotals, formatOrderAmount } from "@/store/PalaPizzaEcommerce/orderTotals";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--font-poppins" });
const money = formatOrderAmount;
const panel = "rounded-[20px] border border-black/[0.05] bg-white p-3 shadow-[0_4px_14px_rgba(0,0,0,0.035)] sm:p-4";
const integer = (value: unknown): number | null => typeof value === "number" && Number.isSafeInteger(value) ? value
    : typeof value === "string" && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : null;

function Icon({ name, className = "h-4 w-4" }: { name: "back" | "card" | "edit" | "receipt" | "chevron"; className?: string }) {
    const paths = {
        back: "M15 18l-6-6 6-6",
        card: "M3 9h18M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
        edit: "m14 5 5 5M4 20l4-1L20 7a2 2 0 0 0-4-4L4 15v5ZM12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7",
        receipt: "M5 3h14v19l-3-2-4 2-4-2-3 2V3ZM9 7h6M9 11h6M9 15h3",
        chevron: "m9 5 7 7-7 7",
    };

    return <svg className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={paths[name]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function QuantityControl({ product }: { product: Product }) {
    const increase = useStoreEcommerce(state => state.increaseQuantityInCart);
    const decrease = useStoreEcommerce(state => state.removeQuantityFromCart);
    const control = "flex h-6 w-7 items-center justify-center rounded-full border-0 bg-transparent p-0 transition-colors hover:bg-[#cdecbd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#287d00]";

    return (
        <div className="flex w-7 shrink-0 flex-col items-center rounded-full bg-[#def4d5] py-0.5 text-[#287d00]">
            <button type="button" aria-label={`Quitar una unidad de ${product.title}`} onClick={() => decrease(product.id)} className={control}>
                <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d={product.quantity === 1 ? "M4 6H16M6 6.5V15.5C6 16.33 6.67 17 7.5 17H12.5C13.33 17 14 16.33 14 15.5V6.5M8 6V3H12V6M7 3H13" : "M4 10H16"} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            <span aria-live="polite" className="text-[11px] leading-4 tabular-nums">{product.quantity}</span>
            <button type="button" aria-label={`Agregar otra unidad de ${product.title}`} onClick={() => increase(product.id)} className={control}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
            </button>
        </div>
    );
}

export default function ConfirmOrderPage() {
    const router = useRouter();
    const params = useParams<{ lang?: string }>();
    const searchParams = useSearchParams();
    const query = searchParams.toString();
    const [returnQuery, setReturnQuery] = useState(query);
    const [contextReady, setContextReady] = useState(false);
    const { cacheScope, cacheRevision } = useEcommerceCacheScope(contextReady ? returnQuery : null);
    const [context, setContext] = useState<{ posconfig_id: number | null; table_number: number | null }>({ posconfig_id: null, table_number: null });
    const [sucursalName, setSucursalName] = useState("Cargando...");
    const [isFiscalReceiptEnabled, setIsFiscalReceiptEnabled] = useState(false);
    const [isFiscalReceiptEditing, setIsFiscalReceiptEditing] = useState(false);
    const [fiscalRnc, setFiscalRnc] = useState("");
    const [fiscalRncError, setFiscalRncError] = useState("");
    const [note, setNote] = useState("");
    const [isSelectedMethodPayOpen, setIsSelectedMethodPayOpen] = useState(false);
    const [isOrderConfirmOpen, setIsOrderConfirmOpen] = useState(false);
    const [orderConfirmCountdown, setOrderConfirmCountdown] = useState(3);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"card" | "cash" | null>(null);
    const productsInCart = useStoreEcommerce(state => state.contentsCart);
    const registerCompletedOrder = useStoreEcommerce(state => state.registerCompletedOrder);
    const removeCartCompleted = useStoreEcommerce(state => state.removeCartCompleted);
    const {
        subTotal: subTotalCart,
        propina: tipAmount,
        itbis: itbisAmount,
        total: totalAmount,
    } = calculateOrderTotals(productsInCart);
    const catalogPath = `/${params.lang ?? "es"}/palapizza-ecommerce${returnQuery ? `?${returnQuery}` : ""}`;

    useEffect(() => {
        let saved: Record<string, unknown> = {};
        try { saved = JSON.parse(sessionStorage.getItem("palapizzaCheckoutContext") ?? "{}") ?? {}; } catch { /* La URL permite recuperar el contexto sin almacenamiento. */ }
        const url = new URLSearchParams(query);
        const savedQuery = new URLSearchParams(typeof saved.query === "string" ? saved.query : "");
        savedQuery.forEach((value, key) => {
            if (!url.has(key)) url.append(key, value);
        });
        for (const key of ["posconfig_id", "floor_id", "table_number"]) {
            const value = integer(saved[key]);
            if (!url.has(key) && value !== null) url.set(key, String(value));
        }
        setReturnQuery(url.toString());
        setContextReady(true);
        setContext({ posconfig_id: integer(url.get("posconfig_id")) ?? integer(saved.posconfig_id), table_number: integer(url.get("table_number")) ?? integer(saved.table_number) });
    }, [query]);

    useEffect(() => {
        let active = true;
        if (context.posconfig_id === null) {
            setSucursalName("Sucursal no especificada");

            return;
        }
        setSucursalName("Cargando...");
        cachedEcommerceRequest(cacheScope, "sucursales", { empresaid: 1339 }, () => GetSucursalesApp({ empresaid: 1339 })).then((branches: { empresaid: number; nombre: string }[]) => {
            if (!Array.isArray(branches)) throw new Error("Respuesta de sucursales no valida");
            if (active) setSucursalName(branches.find(branch => Number(branch.empresaid) === context.posconfig_id)?.nombre ?? "Sucursal no encontrada");
        }).catch(() => { if (active) setSucursalName("No se pudo cargar la sucursal"); });

        return () => { active = false; };
    }, [context.posconfig_id, cacheScope, cacheRevision]);

    useEffect(() => {
        if (!isOrderConfirmOpen) return;
        setOrderConfirmCountdown(3);
        const interval = window.setInterval(() => setOrderConfirmCountdown(value => Math.max(0, value - 1)), 1000);
        const timeout = window.setTimeout(() => {
            const completedOrder: HistoryOrder = {
                products: productsInCart, subTotal: subTotalCart, itbis: itbisAmount, total: totalAmount,
                propina: tipAmount, date: new Date().toISOString(), note: note.trim(), paymentMethod: selectedPaymentMethod,
                fiscalReceipt: { enabled: isFiscalReceiptEnabled, rnc: fiscalRnc.trim() },
                checkoutContext: {
                    query: returnQuery,
                    posconfig_id: context.posconfig_id,
                    table_number: context.table_number,
                },
            };
            registerCompletedOrder(completedOrder);
            removeCartCompleted();
            router.push(`/${params.lang ?? "es"}/palapizza-ecommerce/order-confirm-details${returnQuery ? `?${returnQuery}` : ""}`);
        }, 3000);

        return () => { window.clearInterval(interval); window.clearTimeout(timeout); };
    }, [isOrderConfirmOpen, productsInCart, subTotalCart, itbisAmount, totalAmount, tipAmount, note, selectedPaymentMethod, isFiscalReceiptEnabled, fiscalRnc, registerCompletedOrder, removeCartCompleted, router, params.lang, returnQuery, context.posconfig_id, context.table_number]);

    const saveFiscalReceipt = () => {
        if (!fiscalRnc.trim()) {
            setFiscalRncError("El RNC es obligatorio para solicitar el comprobante fiscal.");

            return;
        }
        setIsFiscalReceiptEditing(false);
    };

    const confirm = () => {
        if (!productsInCart.length || isOrderConfirmOpen) return;
        if (isFiscalReceiptEnabled && !fiscalRnc.trim()) {
            setFiscalRncError("Escribe el RNC para solicitar el comprobante fiscal.");
            setIsFiscalReceiptEditing(true);

            return;
        }
        if (!selectedPaymentMethod) {
            setIsSelectedMethodPayOpen(true);

            return;
        }
        setIsOrderConfirmOpen(true);
    };

    return (
        <div className={`pala-pizza-font ${poppins.variable} min-h-dvh bg-[#f8f8f8] text-[#1b202b]`}>
            <div className="mx-auto w-full max-w-[680px] px-2.5 pb-28 pt-2 sm:px-5">
                <button type="button" onClick={() => router.push(catalogPath)} aria-label="Volver al menu" className="mb-3 flex h-7 w-7 items-center justify-center border-0 bg-transparent p-0"><Icon name="back" className="h-6 w-6" /></button>
                <HeaderPalapizza sucursalName={sucursalName} tableNumber={context.table_number} />
                {!productsInCart.length ? (
                    <div className={`${panel} mt-4 py-12 text-center`}><h1 className="text-lg font-semibold">Tu carrito esta vacio</h1><button type="button" onClick={() => router.push(catalogPath)} className="mt-4 rounded-full bg-[#287d00] px-5 py-2 text-sm font-medium text-white">Explorar menu</button></div>
                ) : (
                    <main className="mt-4 space-y-4">
                        <section className={panel} aria-labelledby="products-title">
                            <h1 id="products-title" className="border-b border-black/5 pb-2 text-base font-bold">Productos</h1>
                            <div className="divide-y divide-black/5">
                                {productsInCart.map(item => (
                                    <article key={item.id} className="flex items-center gap-3 py-2.5 last:pb-0">
                                        <img src={item.img || "/images/palapizzaicons/product-placeholder.png"} alt={item.title} className="h-[78px] w-[36%] max-w-[150px] shrink-0 rounded-[10px] bg-[#f1f1f1] object-cover sm:h-24" />
                                        <div className="min-w-0 flex-1">
                                            <h2 className="text-[13px] font-bold leading-snug text-[#111]">{item.title}</h2>
                                            <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[#909090]">{item.description}</p>
                                            <ProductConfigurationSummary configuration={item.configuration} />
                                            <p className="mt-1.5 text-[13px] font-bold text-[#287d00]">{money(item.price)}</p>
                                        </div>
                                        <QuantityControl product={item} />
                                    </article>
                                ))}
                            </div>
                        </section>
                        <section className={panel} aria-labelledby="payment-title">
                            <h2 id="payment-title" className="text-base font-bold">Método de Pago</h2>
                            <button type="button" onClick={() => setIsSelectedMethodPayOpen(true)} className="mt-3 flex min-h-10 w-full items-center gap-2 border-0 border-b border-solid border-black/5 bg-transparent py-2 text-left text-xs">
                                <Icon name="card" className="h-4 w-4 text-[#798292]" />
                                <span className="flex-1">{selectedPaymentMethod === "card" ? "Pago por tarjeta" : selectedPaymentMethod === "cash" ? "Pago en efectivo" : "Seleccione un m\u00e9todo"}</span>
                                <Icon name="chevron" className="h-3 w-3 text-[#798292]" />
                            </button>
                            <label htmlFor="order-note" className="mt-2 flex items-center gap-2 text-xs"><Icon name="edit" className="h-4 w-4 text-[#798292]" />Nota</label>
                            <textarea id="order-note" value={note} onChange={event => setNote(event.target.value)} rows={2} maxLength={500} placeholder="Agrega una indicacion para tu pedido" className="mt-1 block w-full resize-y rounded-md border-0 bg-transparent py-1 pl-6 text-[11px] leading-relaxed text-[#323b48] outline-none placeholder:italic placeholder:text-[#8a94a4] focus:ring-1 focus:ring-[#287d00]/30" />
                        </section>
                        <section className={panel} aria-labelledby="totals-title">
                            <h2 id="totals-title" className="border-b border-black/5 pb-2 text-base font-bold">Resumen de pago</h2>
                            <dl className="mt-3 space-y-2 text-xs">
                                <div className="flex justify-between gap-4"><dt className="text-[#788194]">Subtotal</dt><dd className="font-semibold tabular-nums">{money(subTotalCart)}</dd></div>
                                <div className="flex justify-between gap-4"><dt className="text-[#788194]">Itbis (18%)</dt><dd className="font-semibold tabular-nums">{money(itbisAmount)}</dd></div>
                                <div className="flex justify-between gap-4"><dt className="text-[#788194]">Propina de ley (10%)</dt><dd className="font-semibold tabular-nums">{money(tipAmount)}</dd></div>
                                <div className="flex justify-between gap-4 border-t border-black/5 pt-3 text-base font-bold"><dt>Total</dt><dd aria-live="polite" className="tabular-nums">{money(totalAmount)}</dd></div>
                            </dl>
                        </section>
                        <section className={panel} aria-label="Comprobante fiscal">
                            <div className="flex items-center gap-2.5">
                                <Icon name="receipt" className="h-6 w-6 text-[#10ae60]" />
                                <div className="min-w-0 flex-1"><h2 className="text-xs font-bold">Comprobante fiscal</h2><p className="mt-0.5 break-words text-[10px] text-[#788194]">{isFiscalReceiptEnabled && fiscalRnc.trim() ? `RNC: ${fiscalRnc.trim()}` : "Agregar RNC"}</p></div>
                                <button type="button" aria-label="Editar comprobante fiscal" onClick={() => { setIsFiscalReceiptEnabled(true); setIsFiscalReceiptEditing(value => !value); }} className="flex h-8 w-8 items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#10ae60] hover:bg-green-50"><Icon name="edit" className="h-5 w-5" /></button>
                                <button type="button" role="switch" aria-checked={isFiscalReceiptEnabled} aria-label="Activar comprobante fiscal" onClick={() => { setIsFiscalReceiptEnabled(value => !value); setIsFiscalReceiptEditing(!isFiscalReceiptEnabled); setFiscalRncError(""); }} className={`relative h-5 w-9 shrink-0 rounded-full border-0 p-0.5 transition-colors ${isFiscalReceiptEnabled ? "bg-[#10ae60]" : "bg-[#c6cbd1]"}`}>
                                    <span className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${isFiscalReceiptEnabled ? "translate-x-4" : "translate-x-0"}`} />
                                </button>
                            </div>
                            {isFiscalReceiptEditing && (
                                <div className="mt-3 space-y-2 border-t border-black/5 pt-3">
                                    <label htmlFor="fiscal-rnc" className="block text-xs font-medium">RNC</label>
                                    <input id="fiscal-rnc" value={fiscalRnc} onChange={event => { setFiscalRnc(event.target.value); setFiscalRncError(""); }} inputMode="numeric" placeholder="Escribe el RNC" aria-invalid={Boolean(fiscalRncError)} aria-describedby={fiscalRncError ? "rnc-error" : undefined} className="h-10 w-full rounded-lg border border-black/10 bg-white px-3 text-sm outline-none focus:border-[#10ae60]" />
                                    {fiscalRncError && <p id="rnc-error" role="alert" className="text-xs text-red-600">{fiscalRncError}</p>}
                                    <button type="button" onClick={saveFiscalReceipt} className="h-9 w-full rounded-full border-0 bg-[#287d00] text-xs font-semibold text-white">Guardar comprobante</button>
                                </div>
                            )}
                        </section>
                        <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#f8f8f8] via-[#f8f8f8] to-transparent px-3 pb-[max(24px,env(safe-area-inset-bottom))] pt-5">
                            <button type="button" onClick={confirm} disabled={isOrderConfirmOpen} className="mx-auto block h-12 w-full max-w-[640px] rounded-full border-0 bg-[#ff252e] text-sm font-semibold text-white transition-colors hover:bg-[#e51c25] disabled:opacity-50">Confirmar orden</button>
                        </div>
                    </main>
                )}
            </div>
            {isSelectedMethodPayOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={() => setIsSelectedMethodPayOpen(false)}>
                    <div role="dialog" aria-modal="true" aria-label="Seleccionar metodo de pago" className="max-h-[90dvh] max-w-full overflow-y-auto" onClick={event => event.stopPropagation()}>
                        <SelectedMethodPay paymentMethod={selectedPaymentMethod} onSelectMethod={method => { setSelectedPaymentMethod(method); setIsSelectedMethodPayOpen(false); }} onClose={() => setIsSelectedMethodPayOpen(false)} />
                    </div>
                </div>
            )}
            {isOrderConfirmOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div role="dialog" aria-modal="true" aria-label="Orden confirmada" className="flex flex-col items-center"><OrderConfirm /><p className="mt-3 rounded-full bg-white/90 px-4 py-1 text-xs font-semibold">Redirigiendo en {orderConfirmCountdown}s</p></div>
                </div>
            )}
        </div>
    );
}
