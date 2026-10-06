"use client";

import React from "react";
import { useStoreEcommerce } from "../../store/PalaPizzaEcommerce/EcommerceStore";
 
export type Product = {
    id: string;
    title: string;
    description: string;
    price: number;
    img: string;
    quantity: number;
};

type Props = {
    product: Product;
    onAdd?: () => void;
};

export default function ProductsCard({ product }: Props) {

    const addProductToCart = useStoreEcommerce(state => state.addProductToCart);

    return (
        <article
            style={{
                display: "flex",
                padding: "6px",
                justifyContent: "center",
                alignItems: "flex-end",
                gap: "11.431px",
                alignSelf: "stretch",
                borderRadius: "10px",
                border: "1px solid #F2F2F2",
                background: "#FFF",
            }}
        >
            <div
                role="img"
                aria-label={product.title}
                style={{
                    width: "87px",
                    height: "114px",
                    borderRadius: "12px 0 0 12px",
                    background: `url(${product.img}) lightgray 50% / cover no-repeat`,
                    flexShrink: 0,
                }}
            />

            <div className="flex min-w-0 flex-1 flex-col self-stretch">
                <div className="flex flex-col gap-[2px]">
                    <h3
                        style={{
                            alignSelf: "stretch",
                            color: "#005225",
                            fontFamily: "Mulish, sans-serif",
                            fontSize: "16px",
                            fontStyle: "normal",
                            fontWeight: 700,
                            lineHeight: "150%",
                            margin: 0,
                        }}
                    >
                        {product.title}
                    </h3>

                    <p
                        className="line-clamp-2 sm:line-clamp-1"
                        style={{
                            height: "36px",
                            overflow: "hidden",
                            color: "rgba(0, 20, 9, 0.60)",
                            textOverflow: "ellipsis",
                            fontFamily: "Mulish, sans-serif",
                            fontSize: "14px",
                            fontStyle: "normal",
                            fontWeight: 500,
                            lineHeight: "150%",
                            margin: 0,
                        }}
                    >
                        {product.description}
                    </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2">
                    <span
                        style={{
                            flex: "1 0 0",
                            color: "var(--primary, #0F7D40)",
                            fontFamily: "Mulish, sans-serif",
                            fontSize: "14px",
                            fontStyle: "normal",
                            fontWeight: 800,
                            lineHeight: "150%",
                        }}
                    >
                        RD${product.price}
                    </span>

                    <button
                        onClick={() => addProductToCart(product)}
                        aria-label={`Agregar ${product.title}`}
                        style={{ width: "30px", height: "30px", flexShrink: 0, background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 20 20" fill="none">
                            <circle cx="10" cy="10" r="7.5" fill="#0F7D40" stroke="#0F7D40" strokeWidth="1.49092" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M7.5 10.0007H12.5" stroke="white" strokeWidth="1.49092" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M9.99967 7.5V12.5" stroke="white" strokeWidth="1.49" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>
            </div>
        </article>
    );
}
