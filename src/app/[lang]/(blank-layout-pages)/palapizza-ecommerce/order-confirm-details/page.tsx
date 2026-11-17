"use client";

import { useStoreEcommerce } from "@/store/PalaPizzaEcommerce/EcommerceStore";
import ProductConfigurationSummary from "@/components/PalapizzaEcommerce/ProductConfigurationSummary";
import HeaderMyOrder from "../../../../../components/PalapizzaEcommerce/HeaderMyOrder";
import TotalsCard from "../../../../../components/PalapizzaEcommerce/TotalsCard";
import type { Product } from "@/components/PalapizzaEcommerce/ProductsCard";
import { Poppins } from "next/font/google";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    display: "swap",
    variable: "--font-poppins",
});

function ProductCard({ title, img, configuration }: Product) {
    return (
        <article
            className="flex min-h-[70px] w-full items-center gap-[30px] rounded-[12px] border border-[#DEDEDE] bg-white p-[6px]"
            style={{ boxShadow: "0 0 4px 0 rgba(0, 0, 0, 0.25)" }}
        >
            <div
                role="img"
                aria-label={title}
                className="flex-shrink-0 rounded-[6px]"
                style={{
                    width: "66px",
                    height: "58px",
                    backgroundImage: `url(${img})`,
                    backgroundColor: "lightgray",
                    backgroundPosition: "50%",
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                }}
            />

            <div className="min-w-0 flex-1">
            <h2
                className="flex-1"
                style={{
                    color: "#005225",
                    fontFamily: "Mulish, sans-serif",
                    fontSize: "16px",
                    fontStyle: "normal",
                    fontWeight: 700,
                    lineHeight: "150%",
                }}
            >
                {title}
            </h2>
            <ProductConfigurationSummary configuration={configuration} />
            </div>
        </article>
    );
}

export default function OrderConfirmPage() {
    const lastOrder = useStoreEcommerce(state => state.historyOrders[state.historyOrders.length - 1]);
    const products = lastOrder?.products ?? [];
    const subTotalCart = lastOrder?.subTotal ?? 0;
    const itbis = lastOrder?.itbis ?? subTotalCart * 0.18;
    const propina = lastOrder?.propina ?? 0;
    const total = lastOrder?.total ?? subTotalCart + itbis + propina;

    return (
        <div className={`pala-pizza-font ${poppins.variable} min-h-dvh bg-white p-3 sm:p-4`}>
            <div className="mx-auto flex min-h-[calc(100dvh-1.5rem)] w-full max-w-[1180px] flex-col rounded-[21px] bg-white px-3 pt-[31px] pb-[25px] sm:px-4">
                <HeaderMyOrder />

                <main className="flex flex-1 flex-col">
                    <section className="mt-2 flex flex-col gap-3">
                        {products.map((item) => (
                            <ProductCard key={item.id} {...item} />
                        ))}
                    </section>

                    <TotalsCard 
                        subTotal={subTotalCart}
                        itbis={itbis}
                        propina={propina}
                        total={total}
                        showButton={false} />

                    <section className="mt-8 flex flex-col items-center pb-2 pt-6">
                        <div
                            className="flex w-full max-w-[311px] items-center justify-center gap-[10px] rounded-[6px] px-0 py-[13px]"
                            style={{ fontFamily: "Mulish, sans-serif" }}
                        >
                            <span
                                style={{
                                    color: "#262626",
                                    textAlign: "center",
                                    fontSize: "16px",
                                    fontStyle: "normal",
                                    fontWeight: 600,
                                    lineHeight: "170%",
                                    textTransform: "capitalize",
                                }}
                            >
                                Estamos Preparando Tu Orden...
                            </span>
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}