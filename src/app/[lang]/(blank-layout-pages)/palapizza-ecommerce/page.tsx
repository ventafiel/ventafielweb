"use client";

import { useEffect, useState } from "react";
import DraweCategories from "../../../../components/PalapizzaEcommerce/DraweCategories";
import HeaderPalapizza from "../../../../components/PalapizzaEcommerce/HeaderPalapizza";
import SearchFilter from "../../../../components/PalapizzaEcommerce/SearchFilter";
import { usePathname, useSearchParams } from "next/navigation";
import ProductsCard, { type Product } from "../../../../components/PalapizzaEcommerce/ProductsCard";
import FooterPalapizza from "../../../../components/PalapizzaEcommerce/FooterPalapizza";
import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import { GetAllCategories, GetProductsApp } from "@/libs/ShoppingApi/ProductosRequest";
import { GetPromocionesApp } from "@/libs/ShoppingApi/BannersRequest";
import type { BannerApi } from "@/types/apps/Shopping/BannerTypes";
import { Poppins } from "next/font/google";
import { useEcommerceCacheScope } from "@/hooks/useEcommerceCacheScope";
import { cachedEcommerceRequest } from "@/store/PalaPizzaEcommerce/ApiCacheStore";
import { readProductTaxRate } from "@/store/PalaPizzaEcommerce/orderTotals";
import { GetSucursalesApp } from "@/libs/FidelizacionApi/FidelizacionSucursales";

type Sucursal = {
    empresaid: number;
    nombre: string;
};

const parseIntegerParam = (value: string | null): number | null => {
    if (!value || !/^\d+$/.test(value)) return null;

    const number = Number(value);

    return Number.isSafeInteger(number) ? number : null;
};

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

// Los banners pertenecen a la empresa oficial de Pala Pizza.
const PALA_PIZZA_EMPRESA_ID = 1339;

const DRAWER_CATEGORIES: DrawerCategory[] = [
    { id: 87, label: "Entradas" },
    { id: 91, label: "Pizzas" },
    { id: 92, label: "Pastas" },
    { id: 94, label: "Bebidas" },
    { id: 106, label: "Postres" },
    { id: 107, label: "Extras" },
];

const mapDrawerCategories = (items: { id: number; nombre: string }[]): DrawerCategory[] => {
    const normalize = (name: string) => name.trim().toLowerCase().replace(/^postres$/, "postre");

    return DRAWER_CATEGORIES.flatMap(category => {
        const match = items.find(item => normalize(item.nombre) === normalize(category.label));

        return match ? [{ id: match.id, label: category.label }] : [];
    });
};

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
    const { cacheScope, cacheRevision } = useEcommerceCacheScope(searchParams.toString());

    const posconfig_id = parseIntegerParam(searchParams.get("posconfig_id"));
    const floor_id = parseIntegerParam(searchParams.get("floor_id"));
    const table_number = parseIntegerParam(searchParams.get("table_number"));
    const [categories, setCategories] = useState<DrawerCategory[]>([]);
    const [categoriesError, setCategoriesError] = useState("");
    const [categoryScope, setCategoryScope] = useState<string | null>(null);
    const [sucursales, setSucursales] = useState<Sucursal[]>([]);
    const [isSucursalesLoading, setIsSucursalesLoading] = useState(true);
    const [sucursalesError, setSucursalesError] = useState("");

    useEffect(() => {
        setCategories([]);
        setCategoryScope(null);
        setActiveCategory(0);
        setProducts([]);
    }, [cacheScope]);

    const sucursal = posconfig_id === null ? undefined : sucursales.find(
        item => Number(item.empresaid) === posconfig_id
    );

    const sucursalName = posconfig_id === null
        ? "Sucursal no especificada"
        : isSucursalesLoading
            ? "Cargando..."
            : sucursalesError || sucursal?.nombre || "Sucursal no encontrada";

    useEffect(() => {
        let active = true;

        setIsSucursalesLoading(true);
        setSucursalesError("");
        cachedEcommerceRequest(cacheScope, "sucursales", { empresaid: PALA_PIZZA_EMPRESA_ID }, () => GetSucursalesApp({ empresaid: PALA_PIZZA_EMPRESA_ID }))
            .then(result => {
                if (!Array.isArray(result)) throw new Error("Respuesta de sucursales no valida");

                if (active) setSucursales(result);
            })
            .catch(error => {
                console.error("Error al cargar sucursales:", error);

                if (active) setSucursalesError("No se pudo cargar la sucursal");
            })
            .finally(() => {
                if (active) setIsSucursalesLoading(false);
            });

        return () => { active = false; };
    }, [cacheScope, cacheRevision]);

    useEffect(() => {
        let active = true;

        setCategoriesError("");

        if (posconfig_id === null) return;

        cachedEcommerceRequest(cacheScope, "categorias", { EmpresaId: posconfig_id }, () => GetAllCategories({ EmpresaId: posconfig_id }))
            .then(result => {
                if (!Array.isArray(result)) throw new Error("Respuesta de categorias no valida");

                if (active) {
                    const matchedCategories = mapDrawerCategories(result);

                    setCategories(matchedCategories);
                    setCategoryScope(cacheScope);
                    setActiveCategory(current => matchedCategories.some(category => category.id === current) ? current : matchedCategories[0]?.id ?? 0);
                }
            })
            .catch(error => {
                console.error("Error al cargar categorias:", error);

                if (active) setCategoriesError("No se pudieron cargar las categorias.");
            });

        return () => { active = false; };
    }, [posconfig_id, cacheScope, cacheRevision]);

    const confirmOrderPath = `${pathname.replace(/\/$/, "")}/confirm-order?${searchParams.toString()}`;

    const mapProducts = (result: any): Product[] => {
        const items = Array.isArray(result) ? result : [];

        return items.map((item: any) => ({
            id: String(item.id ?? item.ID ?? item.productId ?? item.nombre),
            title: item.nombre ?? item.Nombre ?? "Producto",
            description: item.descripcion ?? "",
            price: Number(item.precio ?? 0),
            itbis: readProductTaxRate(item.itbis),
            img: [item.imagenUrl, item.imageUrl, ...(item.productImages ?? []).map((image: any) => image.imageUrl)]
                .find((url: unknown) => typeof url === "string" && url.trim().length > 0)
                ?? "/images/palapizzaicons/product-placeholder.png",
            quantity: Number(item.quantity ?? 1),
            type: item.type ?? null,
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

        if (posconfig_id === null) {
            setProducts([]);
            setProductsError("Falta una sucursal valida en la URL (posconfig_id).");
            setIsProductsLoading(false);

            return;
        }

        if (categoryScope !== cacheScope || activeCategory === 0 || !categories.some(category => category.id === activeCategory)) {
            setProducts([]);
            setIsProductsLoading(false);

            return;
        }

        cachedEcommerceRequest(cacheScope, "productos", {
            empresaid: 1339, categoriaId: activeCategory, sucursalId: posconfig_id,
        }, () => GetProductsApp({
            empresaid: 1339, categoriaId: activeCategory, sucursalId: posconfig_id,
        }))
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
    }, [activeCategory, posconfig_id, categories, categoryScope, cacheScope, cacheRevision]);

    useEffect(() => {
        let active = true;

        setBanners([]);
        setBannersError("");
        setIsBannersLoading(true);

        if (posconfig_id === null) {
            setBannersError("Falta una sucursal valida en la URL para cargar las promociones.");
            setIsBannersLoading(false);

            return;
        }

        cachedEcommerceRequest(cacheScope, "banners", { empresaId: PALA_PIZZA_EMPRESA_ID, sucursalId: posconfig_id }, () => GetPromocionesApp({ empresaId: PALA_PIZZA_EMPRESA_ID, sucursalId: posconfig_id }))
            .then(result => {
                const bannerResponse = result as BannerApi[] | {
                    data?: BannerApi[];
                    result?: BannerApi[];
                } | null;
                const bannerItems = Array.isArray(bannerResponse)
                    ? bannerResponse
                    : Array.isArray(bannerResponse?.data)
                        ? bannerResponse.data
                        : Array.isArray(bannerResponse?.result)
                            ? bannerResponse.result
                            : null;

                if (!bannerItems) throw new Error("Respuesta de banners no valida");

                if (active) setBanners(bannerItems);
            })
            .catch(error => {
                console.error("Error al cargar banners:", error);

                if (active) setBannersError("No se pudieron cargar los banners.");
            })
            .finally(() => {
                if (active) setIsBannersLoading(false);
            });

        return () => { active = false; };
    }, [posconfig_id, cacheScope, cacheRevision]);

    const saveCheckoutContext = () => {
        const empresaId = searchParams.get("empresaid") ?? "";
        const mesaId = searchParams.get("mesaid") ?? "";

        sessionStorage.setItem(
            "palapizzaCheckoutContext",
            JSON.stringify({
                query: searchParams.toString(),
                posconfig_id,
                floor_id,
                table_number,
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
        <div className={`pala-pizza-font ${poppins.variable} h-dvh overflow-hidden bg-[#f8f8f8]`}>
            <div className="mx-auto flex h-full min-h-0 max-w-[1180px] flex-col px-2 pb-2 pt-2 sm:px-4 sm:pt-3">
                <HeaderPalapizza sucursalName={sucursalName} tableNumber={table_number} />

                <div className="mt-2">
                    <SearchFilter className="w-full" value={searchText} onChange={setSearchText} />
                </div>

                <main className="mt-2 flex min-h-0 flex-1 flex-col overflow-hidden">
                    <DraweCategories
                        activeCategory={activeCategory}
                        setActiveCategory={setActiveCategory}
                        categories={categories}
                    />
                    {categoriesError && (
                        <p role="alert" className="mt-2 text-sm text-red-600">{categoriesError}</p>
                    )}
                    <div className="mt-2 min-h-0 flex-1 overflow-y-auto pb-20">

                        {/* Los banners se mantienen en 16:9 porque las imágenes se crean en 1600x900. */}
                        {isBannersLoading ? (

                            /* El skeleton conserva la misma proporción para evitar saltos al cargar la imagen. */
                            <div className="mx-auto aspect-video w-full max-w-[760px] animate-pulse rounded-[10px] bg-black/10" aria-label="Cargando banners" />
                        ) : bannersError ? (
                            <div role="alert" className="flex h-[60px] items-center justify-center rounded-[10px] bg-red-50 px-3 text-center text-[11px] text-red-600">
                                {bannersError}
                            </div>
                        ) : banners.length > 0 ? (
                            <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                {/* Se limita el ancho en escritorio, pero en móvil ocupa el espacio disponible. */}
                                {banners.map((banner) => (
                                    <div
                                        key={banner.id}
                                        className="mx-auto aspect-video w-full max-w-[760px] shrink-0 snap-center overflow-hidden rounded-[10px] bg-[#281b16]"
                                    >
                                        <img
                                            src={banner.imagenUrl}
                                            alt={banner.titulo || "Banner promocional"}
                                            className="block h-full w-full object-cover object-center"
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : null}
                        <div className="mt-2 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-[#111111]">
                                {categories.find(category => category.id === activeCategory)?.label}
                            </h2>
                            <button type="button" className="text-xs font-medium text-[#287d00]">Ver todo ›</button>
                        </div>
                        <div className="mt-2 space-y-2">
                                {isProductsLoading ? (
                                    Array.from({ length: 5 }).map((_, index) => (
                                        <div
                                            key={`product-skeleton-${index}`}
                                            className="flex min-h-[104px] animate-pulse items-center gap-3 rounded-xl bg-white p-1"
                                            aria-hidden="true"
                                        >
                                            <div className="h-[96px] w-[128px] shrink-0 rounded-[8px] bg-[#e5e5e5]" />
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
