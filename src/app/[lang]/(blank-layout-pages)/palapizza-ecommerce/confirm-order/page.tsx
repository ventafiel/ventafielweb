"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import HeaderMyOrder from "../../../../../components/PalapizzaEcommerce/HeaderMyOrder";
import TotalsCard from "../../../../../components/PalapizzaEcommerce/TotalsCard";
import SelectedMethodPay from "../../../../../components/PalapizzaEcommerce/SelectedMethodPay";
import OrderConfirm from "../../../../../components/PalapizzaEcommerce/OrderConfirm";
import PropinaCard from "../../../../../components/PalapizzaEcommerce/PropinaCard";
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


function TrashIcon({ price }: { price: number }) {

    const removeProductFromCart = useStoreEcommerce(state => state.removeProductFromCart);

    return (
        <button
            type="button"
            onClick={() => removeProductFromCart(price)}
            aria-label="Eliminar"
            className="shrink-0 bg-transparent p-0 hover:bg-transparent"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M3.33301 5.83268H16.6663" stroke="#ED2127" strokeWidth={1.49092} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8.33366 9.16602V14.166" stroke="#ED2127" strokeWidth={0.87} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M11.6667 9.16602V14.166" stroke="#FE281D" strokeWidth={0.869702} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4.16699 5.83398L5.00033 15.834C5.00033 16.7545 5.74652 17.5007 6.66699 17.5007H13.3337C14.2541 17.5007 15.0003 16.7545 15.0003 15.834L15.8337 5.83398" stroke="#FE281D" strokeWidth={0.869702} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.5 5.83333V3.33333C7.5 2.8731 7.8731 2.5 8.33333 2.5H11.6667C12.1269 2.5 12.5 2.8731 12.5 3.33333V5.83333" stroke="#FE281D" strokeWidth={0.869702} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </button>
    );
}

function QuantityControl({ quantity, product }: { quantity: number; product: Product }) {

    const updateProductQuantity = useStoreEcommerce(state => state.addProductToCart);
    const removeQuantityFromCart = useStoreEcommerce(state => state.removeQuantityFromCart);

    return (
        <div className="inline-flex items-center gap-[3px] rounded-[50px] p-[4px]" style={{ background: "rgba(74,156,111,0.3)" }}>
            <button
                onClick={() => removeQuantityFromCart(product.price)}
                type="button" className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F7D40] text-white">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1.5 5H8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
            </button>

            <span className="min-w-[18px] text-center text-[12px] font-extrabold leading-none text-[#0F7D40]">{quantity}</span>

            <button 
                onClick={() => updateProductQuantity(product)}
                type="button" className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F7D40] text-white">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1.5 5H8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    <path d="M5 1.5V8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
            </button>
        </div>
    );
}

export default function ConfirmOrderPage() {
    const router = useRouter();
    const params = useParams<{ lang?: string }>();
    const [selectedTip, setSelectedTip] = useState(0);
    const [customTipAmount, setCustomTipAmount] = useState(0);
    const [tipMode, setTipMode] = useState<"percentage" | "custom">("percentage");
    const [isSelectedMethodPayOpen, setIsSelectedMethodPayOpen] = useState(false);
    const [isOrderConfirmOpen, setIsOrderConfirmOpen] = useState(false);
    const [orderConfirmCountdown, setOrderConfirmCountdown] = useState(3);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"card" | "cash" | null>(null);

    const productsInCart = useStoreEcommerce(state => state.contentsCart);
    const subTotalCart = useStoreEcommerce(state => state.subTotalCart);
    const registerCompletedOrder = useStoreEcommerce(state => state.registerCompletedOrder);
    const removeCartCompleted = useStoreEcommerce(state => state.removeCartCompleted);
    const tipAmount = tipMode === "custom" ? customTipAmount : subTotalCart * (selectedTip / 100);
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
    }, [isOrderConfirmOpen, params.lang, productsInCart, registerCompletedOrder, removeCartCompleted, router, subTotalCart, itbisAmount, totalAmount, tipAmount]);

    return (
        <div className="min-h-dvh bg-white">
            <div className="mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col px-3 pb-4 pt-[4px] sm:px-4 sm:pb-6 sm:pt-[4px]">

                <div className="mx-auto flex w-full flex-1 flex-col">
                    <HeaderMyOrder />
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
                        <main className="flex-1 pb-6 pt-2">
                            <section className="space-y-3">
                                {productsInCart.map((item) => (
                                    <article
                                        key={item.id}
                                        className="flex items-center bg-white w-full h-auto p-[6px] gap-[30px] rounded-[12px]"
                                        style={{ border: "0.4px solid #DEDEDE", boxShadow: "0 0 4px 0 rgba(0,0,0,0.25)" }}
                                    >
                                        <div
                                            role="img"
                                            aria-label={item.title}
                                            className="flex-shrink-0"
                                            style={{
                                                width: "66px",
                                                height: "74px",
                                                borderRadius: "6px",
                                                backgroundImage: `url(${item.img})`,
                                                backgroundColor: "lightgray",
                                                backgroundPosition: "50%",
                                                backgroundSize: "cover",
                                                backgroundRepeat: "no-repeat",
                                            }}
                                        />

                                        <div className="flex-1 flex flex-col gap-[25px] h-full">
                                            <div className="flex items-start justify-between">
                                                <h2 className="text-[16px] truncate" style={{ flex: '1 0 0', color: '#005225', fontFamily: 'Mulish, sans-serif', fontSize: '16px', fontStyle: 'normal', fontWeight: 700, lineHeight: '24px' }}>
                                                    {item.title}
                                                </h2>
                                                <button type="button" className="shrink-0 bg-transparent p-0 hover:bg-transparent">
                                                    <TrashIcon price={Number(String(item.price).replace(/[^0-9.-]+/g, ''))} />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-[16px]" style={{ flex: '1 0 0', color: 'var(--primary, #0F7D40)', fontFamily: 'Mulish, sans-serif', fontSize: '16px', fontStyle: 'normal', fontWeight: 800, lineHeight: '24px' }}>
                                                    {item.price}
                                                </span>
                                                <QuantityControl quantity={item.quantity} product={item} />
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </section>

                            <PropinaCard
                                selectedTip={selectedTip}
                                isCustomAmountOpen={tipMode === "custom"}
                                onChange={(t) => {
                                    setTipMode("percentage");
                                    setSelectedTip(t);
                                }}
                                onAddCustom={() => setTipMode("custom")}
                                onCloseCustom={() => setTipMode("percentage")}
                                onCustomAmountChange={(amount) => setCustomTipAmount(amount)}
                            />

                            <TotalsCard
                                subTotal={subTotalCart}
                                itbis={itbisAmount}
                                propina={tipAmount}
                                total={totalAmount}
                                buttonLabel={selectedPaymentMethod ? "Confirmar Orden" : "Confirmar Metodo De Pago"}
                                onConfirm={() => {
                                    if (selectedPaymentMethod) {
                                        setIsOrderConfirmOpen(true);

                                        return;
                                    }

                                    setIsSelectedMethodPayOpen(true);
                                }}
                            />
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
