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

import { GetSucursales } from "@/libs/FidelizacionApi/FidelizacionSucursales";

type Sucursal = {
    empresaid: number;
    nombre: string;
};

const parseIntegerParam = (value: string | null): number | null => {
    if (!value || !/^\d+$/.test(value)) return null;

    const number = Number(value);

    return Number.isSafeInteger(number) ? number : null;
};

type DrawerCategory = {
    id: number;
    label: string;
};

type ApiCategory = {
    id: number;
    nombre: string;
};

const DRAWER_CATEGORIES = ["Entradas", "Pizzas", "Pastas", "Bebidas", "Postres", "Extras"];
const normalizeCategoryName = (name: string) => name.trim().toLowerCase().replace(/^postres$/, "postre");

const mapDrawerCategories = (items: ApiCategory[]): DrawerCategory[] => [
    ...DRAWER_CATEGORIES.flatMap(label => {
        const category = items.find(item => normalizeCategoryName(item.nombre) === normalizeCategoryName(label));

        return category ? [{ id: category.id, label }] : [];
    }),
];

export default function PalapizzaEcommercePage() {
    const cartCount = useStoreEcommerce(state => state.totalCartItems);
    const [activeCategory, setActiveCategory] = useState(0);
    const [searchText, setSearchText] = useState("");
    const [products, setProducts] = useState<Product[]>([]);
    const [isProductsLoading, setIsProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState("");
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const posconfig_id = parseIntegerParam(searchParams.get("posconfig_id"));
    const floor_id = parseIntegerParam(searchParams.get("floor_id"));
    const table_number = parseIntegerParam(searchParams.get("table_number"));
    const [categories, setCategories] = useState<DrawerCategory[]>([]);
    const [categoriesError, setCategoriesError] = useState("");
    const [sucursales, setSucursales] = useState<Sucursal[]>([]);
    const [isSucursalesLoading, setIsSucursalesLoading] = useState(true);
    const [sucursalesError, setSucursalesError] = useState("");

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

        GetSucursales({ rnc: "0000000136", status: "ACT" })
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
    }, []);

    useEffect(() => {
        let active = true;

        setActiveCategory(0);
        setCategories([]);
        setCategoriesError("");

        if (posconfig_id === null) return;

        GetAllCategories({ EmpresaId: posconfig_id })
            .then(result => {
                if (!Array.isArray(result)) throw new Error("Respuesta de categorias no valida");

                if (active) {
                    const matchedCategories = mapDrawerCategories(result);

                    setCategories(matchedCategories);
                    setActiveCategory(matchedCategories[0]?.id ?? 0);
                }
            })
            .catch(error => {
                console.error("Error al cargar categorias:", error);

                if (active) setCategoriesError("No se pudieron cargar las categorias.");
            });

        return () => { active = false; };
    }, [posconfig_id]);

    const confirmOrderPath = `${pathname.replace(/\/$/, "")}/confirm-order`;

    const mapProducts = (result: any): Product[] => {
        const items = Array.isArray(result) ? result : [];

        return items.map((item: any) => ({
            id: String(item.id ?? item.ID ?? item.productId ?? item.nombre),
            title: item.nombre ?? item.Nombre ?? "Producto",
            description: item.descripcion ?? "",
            price: Number(item.precio ?? 0),
            img: [item.imagenUrl, item.imageUrl, ...(item.productImages ?? []).map((image: any) => image.imageUrl)]
                .find((url: unknown) => typeof url === "string" && url.trim().length > 0)
                ?? "/images/palapizzaicons/product-placeholder.png",
            quantity: Number(item.quantity ?? 1),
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

        if (activeCategory === 0 || !categories.some(category => category.id === activeCategory)) {
            setProducts([]);
            setIsProductsLoading(false);

            return;
        }

        GetProductsApp({
            empresaid: 1339,
            categoriaId: activeCategory,
            sucursalId: posconfig_id,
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
    }, [activeCategory, posconfig_id, categories]);

    const saveCheckoutContext = () => {
        const empresaId = searchParams.get("empresaid") ?? "";
        const mesaId = searchParams.get("mesaid") ?? "";

        sessionStorage.setItem(
            "palapizzaCheckoutContext",
            JSON.stringify({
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
        <div className="h-dvh overflow-hidden bg-white">
            <div className="mx-auto flex h-full min-h-0 max-w-[1180px] flex-col px-3 sm:px-4 pt-3 sm:pt-4 pb-3 sm:pb-4">
                <HeaderPalapizza sucursalName={sucursalName} tableNumber={table_number} />

                <div className="mt-3 sm:mt-4">
                    <SearchFilter className="w-full" value={searchText} onChange={setSearchText} />
                </div>

                <div className="mt-3 flex min-h-0 flex-1 gap-3 overflow-hidden sm:mt-4 sm:gap-4 items-stretch">
                    <aside className="h-full w-[74px] shrink-0 sm:w-[80px] md:w-[86px]">
                        <DraweCategories
                            activeCategory={activeCategory}
                            setActiveCategory={setActiveCategory}
                            categories={categories}
                        />
                        {categoriesError && (
                            <p role="alert" className="mt-2 text-xs text-red-600">{categoriesError}</p>
                        )}
                    </aside>

                    <main className="min-h-0 min-w-0 flex flex-1 flex-col overflow-hidden">
                        <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-black/5 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-4 sm:p-3">
                            <div className="space-y-2 sm:space-y-3 pb-28 sm:pb-36">
                                {isProductsLoading ? (
                                    <div className="py-10 text-center text-sm font-medium text-black/60">
                                        Cargando productos...
                                    </div>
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
            </div>

            <FooterPalapizza cartCount={cartCount} confirmOrderPath={confirmOrderPath} onSaveCheckoutContext={saveCheckoutContext} />
        </div>
    );
}
