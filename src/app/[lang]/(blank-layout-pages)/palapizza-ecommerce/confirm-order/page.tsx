"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import SelectedMethodPay from "../../../../../components/PalapizzaEcommerce/SelectedMethodPay";
import OrderConfirm from "../../../../../components/PalapizzaEcommerce/OrderConfirm";
import logoPalaPizza from "../../../../../assets/img/LogoPalaPizza.png";
import { Poppins } from "next/font/google";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    display: "swap",
    variable: "--font-poppins",
});
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";
import type { HistoryOrder } from "@/store/PalaPizzaEcommerce/EcommerceStore";

// type OrderItem = {
//     id: string;
//     title: string;
//     price: string;
//     image: string;
//     quantity: number;
// };


function QuantityControl({ quantity, product }: { quantity: number; product: Product }) {

    const increaseQuantityInCart = useStoreEcommerce(state => state.increaseQuantityInCart);
    const removeProductFromCart = useStoreEcommerce(state => state.removeProductFromCart);

    return (
        <div className="flex h-[54px] w-[28px] flex-col items-center justify-between rounded-full bg-[#d7f2d1] py-1">
            <button
                onClick={() => removeProductFromCart(product.price)}
                type="button"
                aria-label={`Quitar ${product.title}`}
                className="flex h-5 w-5 items-center justify-center border-0 bg-transparent p-0 text-[#0F7D40] outline-none focus:outline-none focus:ring-0">
                <svg width="13" height="13" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 6H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M6 6.5V15.5C6 16.3284 6.67157 17 7.5 17H12.5C13.3284 17 14 16.3284 14 15.5V6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M8 6V3H12V6M7 3H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
            </button>

            <span className="text-[13px] font-semibold leading-none text-[#0F7D40]">{quantity}</span>

            <button
                onClick={() => increaseQuantityInCart(product.price)}
                type="button"
                aria-label={`Agregar otra unidad de ${product.title}`}
                className="flex h-5 w-5 items-center justify-center border-0 bg-transparent p-0 text-[#0F7D40] outline-none focus:outline-none focus:ring-0">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
            </button>
        </div>
    );
}

export default function ConfirmOrderPage() {
    const router = useRouter();
    const params = useParams<{ lang?: string }>();
    const [selectedTip] = useState(10);
    const [isFiscalReceiptEnabled, setIsFiscalReceiptEnabled] = useState(false);
    const [isFiscalReceiptEditing, setIsFiscalReceiptEditing] = useState(false);
    const [fiscalRnc, setFiscalRnc] = useState("");
    const [fiscalRncError, setFiscalRncError] = useState("");
    const [isSelectedMethodPayOpen, setIsSelectedMethodPayOpen] = useState(false);
    const [isOrderConfirmOpen, setIsOrderConfirmOpen] = useState(false);
    const [orderConfirmCountdown, setOrderConfirmCountdown] = useState(3);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"card" | "cash" | null>(null);

    const productsInCart = useStoreEcommerce(state => state.contentsCart);
    const subTotalCart = useStoreEcommerce(state => state.subTotalCart);
    const registerCompletedOrder = useStoreEcommerce(state => state.registerCompletedOrder);
    const removeCartCompleted = useStoreEcommerce(state => state.removeCartCompleted);
    const tipAmount = subTotalCart * (selectedTip / 100);
    const itbisAmount = subTotalCart * 0.18;
    const totalAmount = subTotalCart + itbisAmount + tipAmount;


    useEffect(() => {
        if (!isOrderConfirmOpen) {
            setOrderConfirmCountdown(3);

            return;
        }

        setOrderConfirmCountdown(3);

        const intervalId = window.setInterval(() => {
            setOrderConfirmCountdown((currentCountdown) => {
                if (currentCountdown <= 1) {
                    window.clearInterval(intervalId);
                    const lang = params.lang ?? "es";

                    const completedOrder: HistoryOrder = {
                        products: productsInCart,
                        subTotal: subTotalCart,
                        itbis: itbisAmount,
                        total: totalAmount,
                        propina: tipAmount,
                        date: new Date().toISOString(),
                        fiscalReceipt: {
                            enabled: isFiscalReceiptEnabled,
                            rnc: fiscalRnc.trim(),
                        },
                    };

                    registerCompletedOrder(completedOrder);

                    router.push(`/${lang}/palapizza-ecommerce/order-confirm-details`);
                    removeCartCompleted();

                    return 0;
                }

                return currentCountdown - 1;
            });
        }, 1000);

        return () => window.clearInterval(intervalId);
    }, [fiscalRnc, isFiscalReceiptEnabled, isOrderConfirmOpen, params.lang, productsInCart, registerCompletedOrder, removeCartCompleted, router, subTotalCart, itbisAmount, totalAmount, tipAmount]);

    return (
        <div className={`pala-pizza-font ${poppins.variable} min-h-dvh bg-[#fafafa]`}>
            <div className="mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col px-3 pb-[78px] pt-1 sm:px-4">
                <header className="flex h-[73px] shrink-0 items-center justify-between rounded-b-[14px] bg-white px-2 shadow-[0_1px_5px_rgba(0,0,0,.06)]">
                    <div className="flex min-w-0 items-center gap-1">
                        <button type="button" onClick={() => router.back()} aria-label="Volver" className="border-0 bg-transparent p-0 text-[27px] leading-none text-[#111]">‹</button>
                        <img src={logoPalaPizza.src} alt="Palapizza" className="h-[52px] w-[66px] object-contain" />
                        <div className="min-w-0 leading-tight">
                            <span className="block text-[7px] text-[#666]">Sucursal</span>
                            <span className="block text-[11px] font-bold text-[#111]">Centro</span>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 text-[10px] text-[#111]">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <circle cx="5.99967" cy="4.66667" r="2.66667" stroke="#111" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 14V12.6667C2 11.1939 3.19391 10 4.66667 10H7.33333C8.80609 10 10 11.1939 10 12.6667V14" stroke="#111" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M10.667 2.08594C11.8469 2.38805 12.6722 3.45126 12.6722 4.66927C12.6722 5.88728 11.8469 6.95049 10.667 7.2526" stroke="#111" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M14 13.9996V12.6663C13.993 11.456 13.1719 10.4022 12 10.0996" stroke="#111" strokeWidth="1.53333" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Mesa 5
                    </div>
                </header>

                <div className="mx-auto flex w-full flex-1 flex-col pt-3">
                    {productsInCart.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center px-4 text-center">
                            <span
                                className="text-[18px]"
                                style={{ color: '#005225', fontFamily: 'Mulish, sans-serif', fontSize: '18px', fontStyle: 'normal', fontWeight: 700, lineHeight: '28px' }}
                            >
                                No hay productos en el carrito
                            </span>
                        </div>
                    ) : (
                        <main className="flex-1 space-y-3">
                            <section className="rounded-[14px] bg-white p-2.5 shadow-[0_1px_5px_rgba(0,0,0,.06)]">
                                <h2 className="mb-2 text-[13px] font-bold text-[#202020]">Productos</h2>
                                <div className="space-y-2">
                                {productsInCart.map((item) => (
                                    <article
                                        key={item.id}
                                        className="flex items-center gap-2 rounded-[10px] border border-black/5 p-1.5"
                                    >
                                        <div
                                            role="img"
                                            aria-label={item.title}
                                            className="flex-shrink-0"
                                            style={{
                                                width: "108px",
                                                height: "58px",
                                                borderRadius: "8px",
                                                backgroundImage: `url(${item.img})`,
                                                backgroundColor: "lightgray",
                                                backgroundPosition: "50%",
                                                backgroundSize: "cover",
                                                backgroundRepeat: "no-repeat",
                                            }}
                                        />

                                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
                                            <div className="flex items-start justify-between gap-1">
                                                <div className="min-w-0">
                                                <h2 className="truncate text-[11px] font-bold text-[#202020]">
                                                    {item.title}
                                                </h2>
                                                <p className="line-clamp-1 text-[8px] text-black/50">{item.description}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-extrabold text-[#0F7D40]">
                                                    RD${Number(item.price).toFixed(2)}
                                                </span>
                                                <QuantityControl quantity={item.quantity} product={item} />
                                            </div>
                                        </div>
                                    </article>
                                ))}
                                </div>
                            </section>

                            <section className="rounded-[14px] bg-white p-2.5 shadow-[0_1px_5px_rgba(0,0,0,.06)]">
                                <h2 className="text-[13px] font-bold text-[#202020]">Método de Pago</h2>
                                <button
                                    type="button"
                                    onClick={() => setIsSelectedMethodPayOpen(true)}
                                    className="mt-2 flex w-full items-center justify-between border-0 border-t border-black/5 bg-transparent px-0 pt-2 text-left text-[9px] text-[#202020] outline-none focus:outline-none focus:ring-0"
                                >
                                    <span>{selectedPaymentMethod ? (selectedPaymentMethod === "card" ? "Pago por tarjeta" : "Pago en efectivo") : "Seleccione un método"}</span>
                                    <span className="text-[14px] text-black/50">›</span>
                                </button>
                                <div className="mt-2 flex items-center gap-1 text-[9px] text-[#202020]">
                                    <span className="text-black/50">▧</span> Nota
                                </div>
                                <p className="ml-4 mt-1 text-[8px] italic text-black/40">Deja cualquier 5 cosas interesa</p>
                            </section>

                            <section className="rounded-[14px] bg-white p-2.5 shadow-[0_1px_5px_rgba(0,0,0,.06)]">
                                <h2 className="mb-2 text-[13px] font-bold text-[#202020]">Resumen de pago</h2>
                                <div className="space-y-2 border-t border-black/5 pt-2 text-[9px]">
                                    <div className="flex justify-between"><span className="text-black/50">Subtotal</span><strong>RD${subTotalCart.toFixed(2)}</strong></div>
                                    <div className="flex justify-between"><span className="text-black/50">Itbis (18%)</span><strong>RD${itbisAmount.toFixed(2)}</strong></div>
                                    <div className="flex justify-between"><span className="text-black/50">Propina del 10%</span><strong>RD${tipAmount.toFixed(2)}</strong></div>
                                    <div className="flex justify-between border-t border-black/5 pt-2 text-[13px]"><strong>Total</strong><strong>RD${totalAmount.toFixed(2)}</strong></div>
                                </div>
                            </section>

                            <section className="rounded-[14px] bg-white p-2.5 shadow-[0_1px_5px_rgba(0,0,0,.06)]">
                                <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-[20px] text-[#0F7D40]">▤</span>
                                    <div>
                                        <strong className="block text-[10px]">Comprobante fiscal</strong>
                                        <span className="text-[8px] text-black/50">
                                            {isFiscalReceiptEnabled ? `RNC: ${fiscalRnc}` : "Agregar RNC"}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        aria-label="Editar comprobante fiscal"
                                        disabled={!isFiscalReceiptEnabled}
                                        onClick={() => {
                                            if (isFiscalReceiptEnabled) {
                                                setIsFiscalReceiptEditing(value => !value);
                                            }
                                        }}
                                        className={`border-0 bg-transparent p-0 text-[19px] outline-none focus:outline-none focus:ring-0 ${isFiscalReceiptEnabled ? "text-[#0F7D40]" : "cursor-not-allowed text-[#bdbdbd]"}`}
                                    >
                                        ✎
                                    </button>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={isFiscalReceiptEnabled}
                                        aria-label="Activar comprobante fiscal"
                                        onClick={() => {
                                            if (isFiscalReceiptEnabled) {
                                                setIsFiscalReceiptEnabled(false);
                                                setIsFiscalReceiptEditing(false);
                                                setFiscalRncError("");

                                                return;
                                            }

                                            setFiscalRncError("");
                                            setIsFiscalReceiptEnabled(true);
                                            setIsFiscalReceiptEditing(true);
                                        }}
                                        className={`h-4 w-7 rounded-full border-0 p-0.5 transition-colors outline-none focus:outline-none focus:ring-0 ${isFiscalReceiptEnabled ? "bg-[#14a85b]" : "bg-[#bdbdbd]"}`}
                                    >
                                        <span className={`block h-3 w-3 rounded-full bg-white transition-transform ${isFiscalReceiptEnabled ? "translate-x-3" : ""}`} />
                                    </button>
                                </div>
                                </div>
                                {isFiscalReceiptEditing ? (
                                    <div className="mt-3 grid gap-2 border-t border-black/5 pt-3">
                                        <input
                                            value={fiscalRnc}
                                            onChange={event => {
                                                setFiscalRnc(event.target.value);
                                                setFiscalRncError("");
                                            }}
                                            placeholder="Escribe el RNC"
                                            inputMode="numeric"
                                            className="h-8 rounded-md border border-black/10 px-2 text-[10px] outline-none focus:border-[#0F7D40]"
                                        />
                                        {fiscalRncError ? <span className="text-[9px] text-red-600">{fiscalRncError}</span> : null}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (!fiscalRnc.trim()) {
                                                    setFiscalRncError("El RNC es obligatorio para activar el comprobante fiscal.");

                                                    return;
                                                }

                                                setIsFiscalReceiptEnabled(true);
                                                setIsFiscalReceiptEditing(false);
                                            }}
                                            className="h-8 rounded-full border-0 bg-[#0F7D40] text-[10px] font-semibold text-white outline-none focus:outline-none focus:ring-0"
                                        >
                                            Guardar comprobante
                                        </button>
                                    </div>
                                ) : null}
                            </section>
                            <button
                                type="button"
                                className="fixed bottom-3 left-3 right-3 z-20 mx-auto h-11 max-w-[1150px] rounded-full border-0 bg-[#FE281D] text-[12px] font-bold text-white outline-none focus:outline-none focus:ring-0"
                                onClick={() => {
                                    if (selectedPaymentMethod) {
                                        setIsOrderConfirmOpen(true);

                                        return;
                                    }

                                    setIsSelectedMethodPayOpen(true);
                                }}
                            >
                                Confirmar orden
                            </button>
                        </main>
                    )}
                </div>
            </div>

            {isSelectedMethodPayOpen ? (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
                    onClick={() => setIsSelectedMethodPayOpen(false)}
                >
                    <div onClick={(event) => event.stopPropagation()}>
                        <SelectedMethodPay
                            paymentMethod={selectedPaymentMethod}
                            onSelectMethod={(method) => setSelectedPaymentMethod(method)}
                            onClose={() => setIsSelectedMethodPayOpen(false)}
                        />
                    </div>
                </div>
            ) : null}

            {isOrderConfirmOpen ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="flex flex-col items-center">
                        <OrderConfirm />

                        <div
                            className="mt-3 rounded-full bg-white/90 px-4 py-1 text-[12px] font-semibold text-[#353535] shadow-sm"
                            style={{ fontFamily: "Mulish, sans-serif" }}
                        >
                            Redirigiendo en {orderConfirmCountdown}s
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
