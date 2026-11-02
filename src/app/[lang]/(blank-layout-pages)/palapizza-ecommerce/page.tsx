"use client";

import { useEffect, useState } from "react";
import DraweCategories from "../../../../components/PalapizzaEcommerce/DraweCategories";
import HeaderPalapizza from "../../../../components/PalapizzaEcommerce/HeaderPalapizza";
import SearchFilter from "../../../../components/PalapizzaEcommerce/SearchFilter";
import { usePathname, useSearchParams } from "next/navigation";
import ProductsCard, { type Product } from "../../../../components/PalapizzaEcommerce/ProductsCard";
import FooterPalapizza from "../../../../components/PalapizzaEcommerce/FooterPalapizza";
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import { GetProducts } from "@/libs/ShoppingApi/ProductosRequest";
import { GetBanners } from "@/libs/ShoppingApi/BannersRequest";
import type { BannerApi } from "@/types/apps/Shopping/BannerTypes";
import { Poppins } from "next/font/google";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    display: "swap",
    variable: "--font-poppins",
});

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
    const [isProductsLoading, setIsProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState("");
    const [banners, setBanners] = useState<BannerApi[]>([]);
    const [isBannersLoading, setIsBannersLoading] = useState(true);
    const [bannersError, setBannersError] = useState("");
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
            productConfg: Array.isArray(item.productConfg) ? item.productConfg : [],
            productConfgFood: Array.isArray(item.productConfgFood) ? item.productConfgFood : [],
            variantCategory: Number(item.variantCategory ?? 0),
            VariantesCategorias: Array.isArray(item.VariantesCategorias) ? item.VariantesCategorias : [],
        }));
    };

    useEffect(() => {
        let active = true;

        setIsProductsLoading(true);
        setProductsError("");
        GetProducts({
            empresaid: 8,
            status: "0",
            statusCategoria: activeCategory,
            sucursalID: 0,
        })
            .then(result => {
                if (!Array.isArray(result)) throw new Error("Respuesta de productos no valida");

                if (active) setProducts(mapProducts(result));
            })
            .catch(error => {
                console.error("Error al cargar productos:", error);

                if (active) {
                    setProducts([]);
                    setProductsError("No se pudieron cargar los productos. Revisa tu conexion e intenta nuevamente.");
                }
            })
            .finally(() => {
                if (active) setIsProductsLoading(false);
            });

        return () => { active = false; };
    }, [activeCategory]);

    useEffect(() => {
        let active = true;

        setIsBannersLoading(true);
        setBannersError("");
        GetBanners({ empresaid: 8 })
            .then(result => {
                if (!Array.isArray(result)) throw new Error("Respuesta de banners no valida");

                const visibleBanners = result.filter((banner: BannerApi) =>
                    banner.estado?.toLowerCase() === "activo" || banner.activo === true
                );

                if (active) setBanners(visibleBanners);
            })
            .catch(error => {
                console.error("Error al cargar banners:", error);

                if (active) {
                    setBanners([]);
                    setBannersError("No se pudieron cargar los banners.");
                }
            })
            .finally(() => {
                if (active) setIsBannersLoading(false);
            });

        return () => { active = false; };
    }, []);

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
        <div className={`pala-pizza-font ${poppins.variable} h-dvh overflow-hidden bg-[#fafafa]`}>
            <div className="mx-auto flex h-full min-h-0 max-w-[1180px] flex-col px-3 pb-2 pt-1 sm:px-4 sm:pt-2">
                <HeaderPalapizza />

                <div className="mt-2">
                    <SearchFilter className="w-full" value={searchText} onChange={setSearchText} />
                </div>

                <main className="mt-2 flex min-h-0 flex-1 flex-col overflow-hidden">
                    <DraweCategories
                        activeCategory={activeCategory}
                        setActiveCategory={setActiveCategory}
                        categories={DRAWER_CATEGORIES}
                    />
                    <div className="mt-2 min-h-0 flex-1 overflow-y-auto pb-16">
                        {isBannersLoading ? (
                            <div className="h-[96px] animate-pulse rounded-[10px] bg-black/10" aria-label="Cargando banners" />
                        ) : bannersError ? (
                            <div role="alert" className="flex h-[60px] items-center justify-center rounded-[10px] bg-red-50 px-3 text-center text-[11px] text-red-600">
                                {bannersError}
                            </div>
                        ) : banners.length > 0 ? (
                            <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                {banners.map((banner) => (
                                    <div
                                        key={banner.id}
                                        className="relative flex h-[96px] min-w-full snap-center items-end overflow-hidden rounded-[10px] bg-[#281b16] p-3"
                                        style={{
                                            backgroundImage: `linear-gradient(90deg, rgba(20,12,8,.72), rgba(20,12,8,.08)), url(${banner.imagenUrl})`,
                                            backgroundPosition: "center",
                                            backgroundSize: "cover",
                                        }}
                                    >
                                        <div className="relative z-10 max-w-[75%] text-white">
                                            {banner.titulo ? <div className="text-[18px] font-black leading-tight">{banner.titulo}</div> : null}
                                            {banner.descripcion ? <div className="text-[11px] font-semibold leading-tight">{banner.descripcion}</div> : null}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : null}
                        <div className="mt-2 flex items-center justify-between">
                            <h2 className="text-[17px] font-extrabold text-[#151515]">
                                {DRAWER_CATEGORIES.find(category => category.id === activeCategory)?.label === "Todos"
                                    ? "Pizzas"
                                    : DRAWER_CATEGORIES.find(category => category.id === activeCategory)?.label}
                            </h2>
                            <button type="button" className="text-[10px] font-semibold text-[#0F7D40]">Ver todo ›</button>
                        </div>
                        <div className="mt-1 space-y-1.5">
                                {isProductsLoading ? (
                                    Array.from({ length: 5 }).map((_, index) => (
                                        <div
                                            key={`product-skeleton-${index}`}
                                            className="flex min-h-[68px] animate-pulse items-center gap-[9px] rounded-[9px] border border-[#ededed] bg-white p-[6px]"
                                            aria-hidden="true"
                                        >
                                            <div className="h-[58px] w-[111px] shrink-0 rounded-[8px] bg-[#e5e5e5]" />
                                            <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-1">
                                                <div className="h-3 w-2/3 rounded-full bg-[#e5e5e5]" />
                                                <div className="h-2 w-full rounded-full bg-[#eeeeee]" />
                                                <div className="flex items-center justify-between">
                                                    <div className="h-3 w-16 rounded-full bg-[#e5e5e5]" />
                                                    <div className="h-6 w-6 rounded-full bg-[#d7d7d7]" />
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : productsError ? (
                                    <div role="alert" className="py-10 text-center text-sm font-medium text-red-600">
                                        {productsError}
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

            <FooterPalapizza cartCount={cartCount} confirmOrderPath={confirmOrderPath} onSaveCheckoutContext={saveCheckoutContext} />
        </div>
    );
}
