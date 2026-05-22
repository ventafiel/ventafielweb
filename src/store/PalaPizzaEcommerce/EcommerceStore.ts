import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

interface StoreEcommerce {
    totalCartItems: number;
    contentsCart: Product[];
    addProductToCart: (product: Product) => void;
}

export const useStoreEcommerce = create<StoreEcommerce>()(
    devtools(
        persist<StoreEcommerce>(
            (set, get) => ({
                totalCartItems: 0,
                contentsCart: [],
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
                    }));

                // set((state) => ({
                //     contentsCart: [...state.contentsCart, product],
                //     totalCartItems: state.totalCartItems + 1,
                // }));
            },
        }),
        {
            name: "pala-pizza-ecommerce-store",
        }
    ))
);