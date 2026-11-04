import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export type HistoryOrder = {
    products: Product[];
    subTotal: number;
    itbis: number;
    total: number;
    propina: number;
    date: string;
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
    addProductToCart: (product: Product) => void;
    increaseQuantityInCart: (price: number) => void;
    removeProductFromCart: (price: number) => void;
    removeQuantityFromCart: (price: number) => void;
    registerCompletedOrder: (order: HistoryOrder) => void;
    removeCartCompleted: () => void;
}

export const useStoreEcommerce = create<StoreEcommerce>()(
    devtools(
        persist<StoreEcommerce>(
            (set, get) => ({
                totalCartItems: 0,
                subTotalCart: 0,
                contentsCart: [],
                historyOrders: [],
                addProductToCart: (product) => {
                    let contentsCart : Product[] = [];

                    const duplicate = get().contentsCart.findIndex((p) => p.price === product.price);

                    if (duplicate >= 0) {
                        contentsCart = get().contentsCart.map(p => p.price === product.price ? {
                            ...p,
                            quantity: p.quantity + 1
                        } : p);
                    } else {
                        contentsCart = [
                            ...get().contentsCart, 
                            { ...product, quantity: 1 }
                        ];
                    }

                    set(() => ({
                        contentsCart,
                        totalCartItems: get().totalCartItems + 1,
                        subTotalCart: get().subTotalCart + product.price
                    }));

                // set((state) => ({
                //     contentsCart: [...state.contentsCart, product],
                //     totalCartItems: state.totalCartItems + 1,
                // }));
            },
            increaseQuantityInCart: (price) => {
                const product = get().contentsCart.find(item => item.price === price);

                if (!product) {
                    console.error("No se encontro el producto en el carrito para aumentar su cantidad.", price);

                    return;
                }

                set((state) => ({
                    contentsCart: state.contentsCart.map(item => item.price === price
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                    ),
                    totalCartItems: state.totalCartItems + 1,
                    subTotalCart: state.subTotalCart + price,
                }));
            },
            removeProductFromCart: (price) => {
                const contentsCart = get().contentsCart.filter((p) => p.price !== price);
                const quantity = get().contentsCart.find((p) => p.price === price)!.quantity;
                const productPrice = get().contentsCart.find((p) => p.price === price)!.price;

                set(() => ({
                    contentsCart,
                    totalCartItems: get().totalCartItems - quantity,
                    subTotalCart: get().subTotalCart - (productPrice * quantity)
                }));
            },
            removeQuantityFromCart: (price) => {
                const product = get().contentsCart.find((p) => p.price === price);

                if (product?.quantity === 1) {
                    const contentsCart = get().contentsCart.filter((p) => p.price !== price);

                    set(() => ({
                        contentsCart,
                        totalCartItems: get().totalCartItems - 1,
                        subTotalCart: get().subTotalCart - product.price
                    }));

                    return;
                }

                const contentsCart = get().contentsCart.map(p => p.price === price ? {
                    ...p,
                    quantity: p.quantity - 1
                } : p);

                set(() => ({
                    contentsCart,
                    totalCartItems: get().totalCartItems - 1,
                    subTotalCart: get().subTotalCart - product!.price
                }));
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