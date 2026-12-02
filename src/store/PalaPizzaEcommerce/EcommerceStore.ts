import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";
import { calculateOrderTotals } from "./orderTotals";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export type HistoryOrder = {
    products: Product[];
    subTotal: number;
    itbis: number;
    total: number;
    propina: number;
    date: string;
    serverResponse?: unknown;
    checkoutContext?: {
        query: string;
        posconfig_id: number | null;
        table_number: number | null;
        floor_id?: number | null;
    };
    note?: string;
    paymentMethod?: "card" | "cash" | null;
    fiscalReceipt?: {
        enabled: boolean;
        rnc: string;
    };
}

interface StoreEcommerce {
    totalCartItems: number;
    subTotalCart: number;
    contentsCart: Product[];
    historyOrders: HistoryOrder[];
    addProductToCart: (product: Product, quantity?: number) => void;
    updateProductTaxRates: (rates: Record<string, number>) => void;
    increaseQuantityInCart: (id: string) => void;
    removeProductFromCart: (id: string) => void;
    removeQuantityFromCart: (id: string) => void;
    registerCompletedOrder: (order: HistoryOrder) => void;
    removeCartCompleted: () => void;
}

const cartTotals = (contentsCart: Product[]) => ({
    contentsCart,
    totalCartItems: contentsCart.reduce((total, item) => total + item.quantity, 0),
    subTotalCart: calculateOrderTotals(contentsCart).amount,
});

export const useStoreEcommerce = create<StoreEcommerce>()(
    devtools(
        persist<StoreEcommerce>(
            (set) => ({
                totalCartItems: 0,
                subTotalCart: 0,
                contentsCart: [],
                historyOrders: [],
                addProductToCart: (product, quantity = 1) => {
                    if (!Number.isSafeInteger(quantity) || quantity < 1 || !Number.isFinite(product.price)) return;

                    set(state => {
                        const existing = state.contentsCart.find(item => item.id === product.id);
                        const contentsCart = existing
                            ? state.contentsCart.map(item => item.id === product.id
                                ? { ...product, quantity: item.quantity + quantity }
                                : item)
                            : [...state.contentsCart, { ...product, quantity }];

                        return cartTotals(contentsCart);
                    });
                },
                updateProductTaxRates: rates => {
                    set(state => ({ contentsCart: state.contentsCart.map(item => Object.prototype.hasOwnProperty.call(rates, item.id)
                        ? { ...item, itbis: rates[item.id] }
                        : item) }));
                },
                increaseQuantityInCart: id => {
                    set(state => cartTotals(state.contentsCart.map(item => item.id === id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item)));
                },
                removeProductFromCart: id => {
                    set(state => cartTotals(state.contentsCart.filter(item => item.id !== id)));
                },
                removeQuantityFromCart: id => {
                    set(state => cartTotals(state.contentsCart.map(item => item.id === id
                        ? { ...item, quantity: item.quantity - 1 }
                        : item).filter(item => item.quantity > 0)));
                },
                registerCompletedOrder: (order) => {
                    set((state) => ({
                        historyOrders: [...state.historyOrders, order],
                    }));
                },
            removeCartCompleted: () => {
                set(() => ({
                    contentsCart: [],
                    totalCartItems: 0,
                    subTotalCart: 0,
                }));
            }
        }),
        {
            name: "pala-pizza-ecommerce-store",
        }
    ))
);