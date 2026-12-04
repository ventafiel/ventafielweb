"use client";

import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import { formatOrderAmount } from "@/store/PalaPizzaEcommerce/orderTotals";
import Link from "next/link";
import React from "react";

type Props = {
    cartCount: number;
    confirmOrderPath: string;
    onSaveCheckoutContext: () => void;
};

export default function FooterPalapizza({ cartCount, confirmOrderPath, onSaveCheckoutContext }: Props) {
    const subTotalCart = useStoreEcommerce(state => state.subTotalCart);
    
    return (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-black/[0.03] bg-white shadow-[0_-3px_16px_rgba(0,0,0,0.025)]">
            <div className="mx-auto flex h-[64px] max-w-[1180px] shrink-0 items-center justify-between px-3 py-2">
                <div className="flex items-center justify-between w-full">
                    <div className="leading-tight text-[#111111]">
                        <div className="text-xs font-normal text-[#555]">Importe de productos</div>
                        <div className="text-lg font-bold">{formatOrderAmount(subTotalCart)}</div>
                    </div>

                    <Link
                        href={confirmOrderPath}
                        onClick={onSaveCheckoutContext}
                        className="flex items-center justify-center gap-1 rounded-full bg-[#ff252e] px-5 py-2 transition-colors hover:bg-[#e51c25]"
                    >
                        <span
                            style={{
                                color: "#FFF",
                                textAlign: "center",
                                fontFamily: "Mulish, sans-serif",
                                fontSize: "14px",
                                fontStyle: "normal",
                                fontWeight: 700,
                                lineHeight: "170%",
                                textTransform: "capitalize",
                            }}
                        >
                            Ver Pedido ({cartCount})
                        </span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M6 4L10 8L6 12" stroke="white" strokeWidth="1.49092" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    );
}
