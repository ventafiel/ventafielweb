"use client";

import { useState } from "react";
import DraweCategories from "../../../../components/PalapizzaEcommerce/DraweCategories";
import HeaderPalapizza from "../../../../components/PalapizzaEcommerce/HeaderPalapizza";
import SearchFilter from "../../../../components/PalapizzaEcommerce/SearchFilter";
import { usePathname, useSearchParams } from "next/navigation";
import ProductsCard, { type Product } from "../../../../components/PalapizzaEcommerce/ProductsCard";
import FooterPalapizza from "../../../../components/PalapizzaEcommerce/FooterPalapizza";
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import { GetProducts } from "@/libs/ShoppingApi/ProductosRequest";

type DrawerCategory = {
    id: number;
    label: string;
};

const DRAWER_CATEGORIES: DrawerCategory[] = [
    { id: 0, label: "Todos" },
    { id: 87, label: "Entradas" },
    { id: 91, label: "Pizzas" },
    { id: 92, label: "Pastas" },
    { id: 94, label: "Bebidas" },
    { id: 106, label: "Postres" },
    { id: 107, label: "Extras" },
];

export default function PalapizzaEcommercePage() {
    const cartCount = useStoreEcommerce(state => state.totalCartItems);
    const [activeCategory, setActiveCategory] = useState(0);
    const [searchText, setSearchText] = useState("");
    const [products, setProducts] = useState<Product[]>([]);
    const [isProductsLoading, setIsProductsLoading] = useState(false);
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const confirmOrderPath = `${pathname.replace(/\/$/, "")}/confirm-order`;

    const mapProducts = (result: any): Product[] => {
        const items = Array.isArray(result) ? result : [];

        return items.map((item: any) => ({
            id: String(item.id ?? item.ID ?? item.productId ?? item.nombre),
            title: item.nombre ?? item.Nombre ?? "Producto",
            description: item.descripcion ?? "",
            price: Number(item.precio ?? 0),
            img: item.imagenUrl ?? item.imageUrl ?? item.productImages?.[0]?.imageUrl ?? "/images/cards/1.png",
            quantity: Number(item.quantity ?? 1),
        }));
    };

    const loadProductsByCategory = async (categoryId: number) => {
        setActiveCategory(categoryId);
        setIsProductsLoading(true);

        try {
            const result = await GetProducts({
                empresaid: 8,
                status: "0",
                statusCategoria: Number(categoryId),
                sucursalID: 0,
            });

            setProducts(mapProducts(result));
        } catch {
            setProducts([]);
        } finally {
            setIsProductsLoading(false);
        }
    };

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

    const filteredProducts = products.filter((product) => {
        const search = searchText.trim().toLowerCase();

        if (!search) {
            return true;
        }

        return (
            product.title.toLowerCase().includes(search) ||
            product.description.toLowerCase().includes(search)
        );
    });

    return (
        <div className="h-dvh overflow-hidden bg-white">
            <div className="mx-auto flex h-full min-h-0 max-w-[1180px] flex-col px-3 sm:px-4 pt-3 sm:pt-4 pb-3 sm:pb-4">
                <HeaderPalapizza />

                <div className="mt-3 sm:mt-4">
                    <SearchFilter className="w-full" value={searchText} onChange={setSearchText} />
                </div>

                <div className="mt-3 flex min-h-0 flex-1 gap-3 overflow-hidden sm:mt-4 sm:gap-4 items-stretch">
                    <aside className="h-full w-[74px] shrink-0 sm:w-[80px] md:w-[86px]">
                        <DraweCategories
                            activeCategory={activeCategory}
                            setActiveCategory={loadProductsByCategory}
                            categories={DRAWER_CATEGORIES}
                        />
                    </aside>

                    <main className="min-h-0 min-w-0 flex flex-1 flex-col overflow-hidden">
                        <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-black/5 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-4 sm:p-3">
                            <div className="space-y-2 sm:space-y-3 pb-28 sm:pb-36">
                                {isProductsLoading ? (
                                    <div className="py-10 text-center text-sm font-medium text-black/60">
                                        Cargando productos...
                                    </div>
                                ) : filteredProducts.length > 0 ? (
                                    filteredProducts.map((product) => <ProductsCard key={product.id} product={product} />)
                                ) : (
                                    <div className="py-10 text-center text-sm font-medium text-black/60">
                                        No hay productos que coincidan con la búsqueda.
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            <FooterPalapizza cartCount={cartCount} confirmOrderPath={confirmOrderPath} onSaveCheckoutContext={saveCheckoutContext} />
        </div>
    );
}
