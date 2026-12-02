"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ConfiguredSelection } from "@/libs/ShoppingApi/ProductDetails";
import { formatOrderAmount } from "@/store/PalaPizzaEcommerce/orderTotals";
import { useStoreEcommerce } from "../../store/PalaPizzaEcommerce/EcommerceStore";
 
export type Product = {
    id: string;
    title: string;
    description: string;
    price: number;
    img: string;
    quantity: number;
    itbis?: number | null;
    type?: string | null;
    sourceProductId?: string;
    configuration?: ConfiguredSelection[];
    productConfg?: ProductConfiguration[];
    productConfgFood?: FoodConfiguration[];
    variantCategory?: number;
    VariantesCategorias?: VariantCategory[];
};

export type ProductConfiguration = {
    config_id?: number;
    size?: string;
    quantity?: number;
    eneable?: boolean;
};

export type FoodConfiguration = {
    config_id?: number;
    productOption?: string;
    priceAdded?: number;
    eneable?: boolean;
};

export type VariantCategory = {
    name?: string;
    isActive?: boolean;
    opciones?: Array<{
        name?: string;
        additionalPrice?: number;
        isActive?: boolean;
    }>;
};

type Props = {
    product: Product;
    onAdd?: () => void;
};

export default function ProductsCard({ product }: Props) {

    const addProductToCart = useStoreEcommerce(state => state.addProductToCart);
    const increaseQuantityInCart = useStoreEcommerce(state => state.increaseQuantityInCart);
    const removeQuantityFromCart = useStoreEcommerce(state => state.removeQuantityFromCart);
    const cartProduct = useStoreEcommerce(state =>
        state.contentsCart.find(item => item.id === product.id)
    );
    const quantity = cartProduct?.quantity ?? 0;
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const isCombo = product.type?.trim().toLowerCase() === "combo";
    const openDetail = () => {
        const root = pathname.split("/palapizza-ecommerce")[0];
        const query = searchParams.toString();

        router.push(`${root}/palapizza-ecommerce/product-detail/${encodeURIComponent(product.id)}${query ? `?${query}` : ""}`);
    };
    const addProduct = () => {
        if (isCombo) openDetail();
        else addProductToCart(product);
    };

    return (
        <article
            onClick={openDetail}
            tabIndex={0}
            onKeyDown={event => {
                if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    openDetail();
                }
            }}
            aria-label={`Ver detalle de ${product.title}`}
            className="flex min-h-[104px] cursor-pointer items-stretch gap-3 rounded-xl bg-white p-1 shadow-[0_2px_10px_rgba(0,0,0,0.025)] outline-none transition-shadow hover:shadow-[0_3px_14px_rgba(0,0,0,0.06)] focus-visible:ring-2 focus-visible:ring-[#287d00]/40"
        >
            <div role="img" aria-label={product.title}
                className="h-24 w-32 shrink-0 rounded-[9px] bg-[#f1f1f1] bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url(${product.img})` }} />
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 py-1">
                <h3 className="m-0 text-[13px] font-bold leading-snug text-[#111111] sm:text-sm">{product.title}</h3>
                <p className="m-0 line-clamp-2 text-[11px] font-normal leading-[1.4] text-[#8a8a8a]">{product.description}</p>
                <span className="mt-0.5 text-[13px] font-bold leading-snug text-[#287d00]">{formatOrderAmount(product.price)}</span>
            </div>
            <div className="flex shrink-0 items-end py-1 pr-1" onClick={event => event.stopPropagation()}>
                {quantity > 0 ? (
                    <div className="flex w-7 flex-col items-center rounded-full bg-[#def4d5] py-0.5 text-[#287d00]">
                        <button type="button" aria-label={`Quitar ${product.title}`}
                            onClick={() => { if (cartProduct) removeQuantityFromCart(cartProduct.id); }}
                            className="flex h-6 w-7 items-center justify-center rounded-full border-0 bg-transparent p-0 transition-colors hover:bg-[#cdecbd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#287d00]">
                            {quantity === 1 ? (
                                <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="M4 6H16M6 6.5V15.5C6 16.33 6.67 17 7.5 17H12.5C13.33 17 14 16.33 14 15.5V6.5M8 6V3H12V6M7 3H13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            ) : (
                                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10H16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
                            )}
                        </button>
                        <span className="text-[11px] font-normal leading-4">{quantity}</span>
                        <button type="button" aria-label={`Agregar otra unidad de ${product.title}`}
                            onClick={() => { if (isCombo) openDetail(); else if (cartProduct) increaseQuantityInCart(cartProduct.id); }}
                            className="flex h-6 w-7 items-center justify-center rounded-full border-0 bg-transparent p-0 transition-colors hover:bg-[#cdecbd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#287d00]">
                            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
                        </button>
                    </div>
                ) : (
                    <button type="button" onClick={addProduct} aria-label={`Agregar ${product.title}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full border-0 bg-[#def4d5] p-0 text-[#287d00] transition-colors hover:bg-[#cdecbd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#287d00]">
                        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
                    </button>
                )}
            </div>
        </article>
    );
}
