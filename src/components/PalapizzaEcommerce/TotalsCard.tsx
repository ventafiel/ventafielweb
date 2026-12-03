import { formatOrderAmount } from "@/store/PalaPizzaEcommerce/orderTotals";

type TotalsCardProps = {
    subTotal?: number;
    itbis?: number;
    total?: number;
    propina?: number;
    buttonLabel?: string;
    onConfirm?: () => void;
    showButton?: boolean;
};

export default function TotalsCard({
    buttonLabel,
    onConfirm,
    showButton = true,
    subTotal = 0,
    itbis = 0,
    total = 0,
    propina = 0,
}: TotalsCardProps) {
    return (
        <section
            className="rounded-[20px] border border-black/[0.05] bg-white p-3 shadow-[0_4px_14px_rgba(0,0,0,0.035)] sm:p-4"
            aria-labelledby="payment-summary-title"
        >
            <h2 id="payment-summary-title" className="mb-3 text-sm font-bold text-[#111111]">
                Resumen de pago
            </h2>
            <dl className="space-y-3 text-xs text-[#111111]">
                <div className="flex justify-between gap-4">
                    <dt>Subtotal</dt>
                    <dd className="font-semibold tabular-nums">{formatOrderAmount(subTotal)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                    <dt>ITBIS incluido (18%)</dt>
                    <dd className="font-semibold tabular-nums">{formatOrderAmount(itbis)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                    <dt>10% de ley</dt>
                    <dd className="font-semibold tabular-nums">{formatOrderAmount(propina)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-black/10 pt-3 text-base font-bold">
                    <dt>Total a pagar</dt>
                    <dd className="tabular-nums">{formatOrderAmount(total)}</dd>
                </div>
            </dl>
            {showButton && (
                <button
                    type="button"
                    onClick={onConfirm}
                    className="mt-5 h-12 w-full rounded-full border-0 bg-[#ff252e] text-sm font-semibold text-white"
                >
                    {buttonLabel}
                </button>
            )}
        </section>
    );
}
