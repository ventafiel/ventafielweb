"use client";

import { useState } from "react";
import DraweCategories from "../../../../components/PalapizzaEcommerce/DraweCategories";
import HeaderPalapizza from "../../../../components/PalapizzaEcommerce/HeaderPalapizza";
import SearchFilter from "../../../../components/PalapizzaEcommerce/SearchFilter";
import { usePathname, useSearchParams } from "next/navigation";
import ProductsCard from "../../../../components/PalapizzaEcommerce/ProductsCard";
import FooterPalapizza from "../../../../components/PalapizzaEcommerce/FooterPalapizza";
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";

type Product = {
    id: string;
    title: string;
    description: string;
    price: number;
    img: string;
    quantity: number;
};

const MOCK_PRODUCTS: Product[] = Array.from({ length: 15 }).map((_, i) => ({
    id: `p-${i}`,
    title: `Palitos Mozzarella - ${i + 1}`,
    description: "Golden fried mozzarella sticks served with our signature dip",
    price: 580 + i,
    img: `/images/cards/${(i % 6) + 1}.png`,
    quantity: 1 + i
}));

export default function PalapizzaEcommercePage() {
    // const [cartCount, setCartCount] = useState(3);

    const cartCount = useStoreEcommerce(state => state.totalCartItems);
    const [activeCategory, setActiveCategory] = useState("Todos");
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const confirmOrderPath = `${pathname.replace(/\/$/, "")}/confirm-order`;

    const saveCheckoutContext = () => {
        const empresaId = searchParams.get("empresaid") ?? "";
        const mesaId = searchParams.get("mesaid") ?? "";

        sessionStorage.setItem(
            "palapizzaCheckoutContext",
            JSON.stringify({
                empresaid: empresaId,
                mesaid: mesaId,
            })
        );
    };

    

    return (
        <div className="h-dvh overflow-hidden bg-white">
            <div className="mx-auto flex h-full min-h-0 max-w-[1180px] flex-col px-3 sm:px-4 pt-3 sm:pt-4 pb-3 sm:pb-4">
                <HeaderPalapizza />

                <div className="mt-3 sm:mt-4">
                    <SearchFilter className="w-full" />
                </div>

                <div className="mt-3 flex min-h-0 flex-1 gap-3 overflow-hidden sm:mt-4 sm:gap-4 items-stretch">
                    <aside className="h-full w-[74px] shrink-0 sm:w-[80px] md:w-[86px]">
                        <DraweCategories activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
                    </aside>

                    <main className="min-h-0 min-w-0 flex flex-1 flex-col overflow-hidden">
                        <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-black/5 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-4 sm:p-3">
                            <div className="space-y-2 sm:space-y-3 pb-28 sm:pb-36">
                                {MOCK_PRODUCTS.map((p) => (
                                    <ProductsCard key={p.id} product={p} />
                                ))}
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            <FooterPalapizza cartCount={cartCount} confirmOrderPath={confirmOrderPath} onSaveCheckoutContext={saveCheckoutContext} />
        </div>
    );
}
