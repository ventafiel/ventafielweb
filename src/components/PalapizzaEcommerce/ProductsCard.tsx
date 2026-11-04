"use client";

import React, { useMemo, useState } from "react";
import { useStoreEcommerce } from "../../store/PalaPizzaEcommerce/EcommerceStore";
 
export type Product = {
    id: string;
    title: string;
    description: string;
    price: number;
    img: string;
    quantity: number;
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
    const removeProductFromCart = useStoreEcommerce(state => state.removeProductFromCart);
    const cartProduct = useStoreEcommerce(state =>
        state.contentsCart.find(item =>
            item.id === product.id || item.id.startsWith(`${product.id}-`)
        )
    );
    const quantity = cartProduct?.quantity ?? 0;
    const customOptions: FoodConfiguration[] = (product.VariantesCategorias ?? []).flatMap(category =>
        (category.opciones ?? [])
            .filter(option => option.isActive !== false)
            .map(option => ({
                productOption: option.name,
                priceAdded: option.additionalPrice,
                config_id: undefined,
            }))
    );
    const hasVariants = Boolean(
        Number(product.variantCategory) > 0 ||
        product.productConfg?.length ||
        product.productConfgFood?.length ||
        customOptions.length
    );
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const availableSizes = useMemo(
        () => (product.productConfg ?? []).filter(option => option.eneable !== false),
        [product.productConfg]
    );
    const availableFoods = useMemo(
        () => [...(product.productConfgFood ?? []), ...customOptions].filter(option => option.eneable !== false),
        [product.productConfgFood, customOptions]
    );
    const [selectedSize, setSelectedSize] = useState(availableSizes[0]?.size ?? "");
    const [selectedFoods] = useState<number[]>([]);
    const [selectedQuantity, setSelectedQuantity] = useState(1);
    const [selectedIngredients, setSelectedIngredients] = useState(["Salsa de tomate", "Queso mozzarella", "Orégano", "Aceite de oliva", "Albahaca"]);
    const [selectedToppingMode, setSelectedToppingMode] = useState("Pizza completa");
    const [selectedToppings, setSelectedToppings] = useState(["Pepperoni"]);
    const selectedSizePrice = availableSizes.find(option => option.size === selectedSize)?.quantity ?? 0;
    const extrasPrice = selectedFoods.reduce((total, index) => total + Number(availableFoods[index]?.priceAdded ?? 0), 0);
    const detailPrice = product.price + selectedSizePrice + extrasPrice;
    const detailSizes = availableSizes.length > 0
        ? availableSizes
        : [
            { size: "Personal", quantity: 0 },
            { size: "Mediana", quantity: 528 },
            { size: "Grande", quantity: 786 },
        ];
    const detailToppings = ["Pepperoni", "Extra queso", "Jamón", "Tocineta", "Maíz", "Pollo"];

    const addConfiguredProduct = () => {
        for (let index = 0; index < selectedQuantity; index += 1) {
            addProductToCart({
                ...product,
                id: `${product.id}-${selectedSize || "default"}-${selectedFoods.join("-")}`,
                price: detailPrice,
                title: selectedSize ? `${product.title} - ${selectedSize}` : product.title,
            });
        }
        setIsDetailOpen(false);
    };

    return (
        <article
            onClick={() => hasVariants && setIsDetailOpen(true)}
            className={hasVariants ? "cursor-pointer" : undefined}
            style={{
                display: "flex",
                padding: "6px",
                justifyContent: "center",
                alignItems: "center",
                gap: "9px",
                alignSelf: "stretch",
                borderRadius: "9px",
                border: "1px solid #ededed",
                background: "#FFF",
                minHeight: "68px",
            }}
        >
            <div
                role="img"
                aria-label={product.title}
                onClick={event => {
                    event.stopPropagation();
                    if (hasVariants) setIsDetailOpen(true);
                }}
                style={{
                    width: "111px",
                    height: "58px",
                    borderRadius: "8px",
                    background: `url(${product.img}) lightgray 50% / cover no-repeat`,
                    flexShrink: 0,
                }}
            />

            <div className="flex min-w-0 flex-1 flex-col self-stretch">
                <div className="flex flex-col gap-[2px]">
                    <h3
                        onClick={event => {
                            event.stopPropagation();
                            if (hasVariants) setIsDetailOpen(true);
                        }}
                        style={{
                            alignSelf: "stretch",
                            color: "#005225",
                            fontFamily: "Mulish, sans-serif",
                            fontSize: "12px",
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
                            height: "25px",
                            overflow: "hidden",
                            color: "rgba(0, 20, 9, 0.60)",
                            textOverflow: "ellipsis",
                            fontFamily: "Mulish, sans-serif",
                            fontSize: "9px",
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
                            fontSize: "11px",
                            fontStyle: "normal",
                            fontWeight: 800,
                            lineHeight: "150%",
                        }}
                    >
                        RD${product.price}
                    </span>

                    {quantity > 0 ? (
                        <div className="flex h-[54px] w-[28px] flex-col items-center justify-between rounded-full bg-[#d7f2d1] py-1">
                            <button
                                type="button"
                                onClick={event => {
                                    event.stopPropagation();
                                    if (cartProduct) removeProductFromCart(cartProduct.price);
                                }}
                                aria-label={`Quitar ${product.title}`}
                                className="flex h-4 w-4 items-center justify-center border-0 bg-transparent p-0 text-[#0F7D40]"
                            >
                                <svg width="13" height="13" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M4 6H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                    <path d="M6 6.5V15.5C6 16.3284 6.67157 17 7.5 17H12.5C13.3284 17 14 16.3284 14 15.5V6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                    <path d="M8 6V3H12V6M7 3H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                            </button>
                            <span className="text-[13px] font-semibold leading-none text-[#0F7D40]">{quantity}</span>
                            <button
                                type="button"
                                onClick={event => {
                                    event.stopPropagation();
                                    if (cartProduct) increaseQuantityInCart(cartProduct.price);
                                }}
                                aria-label={`Agregar otra unidad de ${product.title}`}
                                className="flex h-4 w-4 items-center justify-center border-0 bg-transparent p-0 text-[#0F7D40]"
                            >
                                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                </svg>
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={event => {
                                event.stopPropagation();
                                addProductToCart(product);
                            }}
                            aria-label={`Agregar ${product.title}`}
                            style={{ width: "24px", height: "24px", flexShrink: 0, background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 20 20" fill="none">
                                <circle cx="10" cy="10" r="7.5" fill="#d7f2d1" stroke="#d7f2d1" strokeWidth="1.49092" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M7.5 10.0007H12.5" stroke="#0F7D40" strokeWidth="1.49092" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M9.99967 7.5V12.5" stroke="#0F7D40" strokeWidth="1.49" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
            {isDetailOpen ? (
                <div
                    className="fixed inset-0 z-50 flex justify-center bg-white"
                    onClick={() => setIsDetailOpen(false)}
                >
                    <div
                        className="flex h-full w-full max-w-[430px] flex-col overflow-y-auto bg-white pb-[72px]"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="flex h-[38px] shrink-0 items-center border-b border-black/5 px-3">
                            <button type="button" onClick={() => setIsDetailOpen(false)} className="border-0 bg-transparent p-0 text-xl text-[#111]">‹</button>
                            <span className="ml-2 text-[11px] font-semibold text-[#111]">Detalle del producto</span>
                        </div>
                        <div
                            className="mx-2 mt-1 h-[130px] shrink-0 rounded-[12px] bg-cover bg-center"
                            style={{ backgroundImage: `url(${product.img})` }}
                        />
                        <div className="px-3 pt-2">
                            <h2 className="text-[14px] font-bold text-[#111]">{product.title}</h2>
                            <div className="mt-1 text-[9px] text-black/60">Precio Unitario</div>
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold text-[#111]">RD${detailPrice.toFixed(2)}</span>
                                <span className="text-[9px] text-[#ed2127] line-through">RD$1,591.00</span>
                            </div>
                            <p className="mt-1 text-[10px] text-black/60">{product.description}</p>
                        </div>
                        <div className="mt-2 flex items-center justify-between border-y border-black/5 px-3 py-2">
                            <span className="text-[10px] text-black/60">Cantidad</span>
                            <div className="flex items-center gap-3 rounded-full bg-[#d7f2d1] px-2 py-1 text-[#0F7D40]">
                                <button type="button" onClick={() => setSelectedQuantity(value => Math.max(1, value - 1))} className="border-0 bg-transparent text-[16px] leading-none">−</button>
                                <span className="text-[11px] font-bold">{selectedQuantity}</span>
                                <button type="button" onClick={() => setSelectedQuantity(value => value + 1)} className="border-0 bg-transparent text-[16px] leading-none">+</button>
                            </div>
                        </div>

                        {availableSizes.length > 0 ? (
                            <section className="px-3 pt-3">
                                <h3 className="text-[11px] font-bold text-[#111]">Elige el tamaño</h3>
                                <div className="mt-2 grid grid-cols-3 gap-2">
                                    {detailSizes.map(option => {
                                        const optionPrice = product.price + Number(option.quantity ?? 0);
                                        const active = selectedSize === option.size;

                                        return (
                                            <button
                                                type="button"
                                                key={`${option.size}-${option.quantity}`}
                                                onClick={() => setSelectedSize(option.size ?? "")}
                                                className={`rounded-lg border px-1 py-1.5 text-[8px] ${active ? "border-[#FE281D] bg-[#FE281D] text-white" : "border-[#0F7D40] text-[#111]"}`}
                                            >
                                                <span className="block font-bold">{option.size}</span>
                                                <span>RD${optionPrice.toFixed(0)}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        ) : null}

                        <div className="mx-3 mt-3 rounded-lg bg-[#d7f2d1] px-2 py-2 text-[9px] font-medium text-[#0F7D40]">
                            Grande seleccionado · el precio cambió a RD${detailPrice.toFixed(2)}
                        </div>

                        <section className="px-3 pt-4">
                            <h3 className="text-[11px] font-bold text-[#111]">Ingredientes</h3>
                            <p className="mt-1 text-[9px] font-medium text-[#0F7D40]">ⓘ Puedes quitar ingredientes que no desees</p>
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                {["Salsa de tomate", "Queso mozzarella", "Orégano", "Aceite de oliva", "Albahaca", "Cebolla"].map(ingredient => {
                                    const active = selectedIngredients.includes(ingredient);

                                    return (
                                        <button
                                            type="button"
                                            key={ingredient}
                                            onClick={() => setSelectedIngredients(current => active ? current.filter(item => item !== ingredient) : [...current, ingredient])}
                                            className={`rounded-full px-2 py-1.5 text-left text-[8px] ${active ? "bg-[#0F7D40] text-white" : "bg-[#f3f3f3] text-[#111]"}`}
                                        >
                                            {active ? "✓ " : "○ "}{ingredient}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="mx-2 mt-4 px-1 pb-2">
                            <h3 className="text-[10px] font-semibold text-[#111]">¿Cómo quieres los toppings?</h3>
                            <div className="mt-1 grid grid-cols-2 gap-2">
                                {["Pizza completa", "Mitad y mitad"].map(mode => (
                                    <button
                                        type="button"
                                        key={mode}
                                        onClick={() => setSelectedToppingMode(mode)}
                                        className={`rounded-full border px-2 py-1.5 text-[8px] ${selectedToppingMode === mode ? "border-[#ed2127] bg-[#ed2127] text-white" : "border-[#0F7D40] text-[#111]"}`}
                                    >
                                        {mode}
                                    </button>
                                ))}
                            </div>
                            <h3 className="mt-3 text-[10px] font-semibold text-[#111]">Adicionales</h3>
                            <div className="mt-1 grid grid-cols-2 gap-2">
                                {detailToppings.map(topping => {
                                    const active = selectedToppings.includes(topping);

                                    return (
                                        <button
                                            type="button"
                                            key={topping}
                                            onClick={() => setSelectedToppings(current => active ? current.filter(item => item !== topping) : [...current, topping])}
                                            className={`rounded-full px-2 py-1.5 text-left text-[8px] ${active ? "bg-[#ed2127] text-white" : "bg-[#f3f3f3] text-[#111]"}`}
                                        >
                                            {active ? "✓ " : ""}{topping}
                                            <span className="float-right">+RD$136</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="mt-2 rounded bg-[#d7f2d1] px-2 py-1.5 text-[8px] text-[#0F7D40]">
                                Toppings agregados · el precio cambió a RD${detailPrice.toFixed(2)}
                            </div>
                        </section>

                        <div className="fixed bottom-0 flex h-[58px] w-full max-w-[430px] items-center justify-between border-t border-black/10 bg-white px-3">
                            <div>
                                <div className="text-[9px] text-black/60">Subtotal</div>
                                <div className="text-[14px] font-bold">RD${(detailPrice * selectedQuantity).toFixed(2)}</div>
                            </div>
                            <button
                                type="button"
                                onClick={addConfiguredProduct}
                                className="h-9 rounded-full border-0 bg-[#FE281D] px-8 text-[11px] font-semibold text-white"
                            >
                                Confirmar orden
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </article>
    );
}
