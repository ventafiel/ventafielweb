export type PricedProduct = {
    id?: string;
    sourceProductId?: string;
    title?: string;
    price: number;
    quantity: number;
    itbis?: number | null;
};
export type OrderLine = {
    product: PricedProduct;
    amount: number;
    subTotal: number;
    itbis: number;
    unitItbis: number;
    propina: number;
    total: number;
};
export type QrOrderDto = {
    empresaid: number;
    rnc: string;
    subtotal: number;
    itbis: number;
    itbisley: number;
    total: number;
    products: { productid: number; itbis: number; price: number; qty: number; productname: string }[];
};

const amountFormat = new Intl.NumberFormat("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatOrderAmount = (value: number) => `RD$${amountFormat.format(value)}`;

// Equivalente a Math.Round(decimal, 2, MidpointRounding.AwayFromZero) para importes no negativos.
const roundedRatio = (numerator: bigint, denominator: bigint) =>
    numerator / denominator + (numerator % denominator * 2n >= denominator ? 1n : 0n);

export const amountToCents = (value: number): number => {
    if (!Number.isFinite(value) || value < 0) throw new Error("El precio debe ser un numero positivo o cero.");
    const [coefficient, exponent = "0"] = String(value).toLowerCase().split("e");
    const parts = coefficient.split(".");
    const digits = BigInt(parts.join(""));
    const scale = (parts[1]?.length ?? 0) - Number(exponent);
    const cents = scale >= 0 ? roundedRatio(digits * 100n, 10n ** BigInt(scale)) : digits * 100n * 10n ** BigInt(-scale);
    if (cents > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("El importe supera el limite permitido.");

    return Number(cents);
};

export const readProductTaxRate = (value: unknown): 0 | 0.18 | null => {
    if (value === 0 || value === "0") return 0;
    if (value === 0.18 || value === 18 || value === "0.18" || value === "18") return 0.18;

    return null;
};

export const calculateOrderTotals = (products: readonly PricedProduct[]) => {
    let subTotalCents = 0, taxCents = 0, tipCents = 0, grossCents = 0, quantity = 0;
    const issues: string[] = [];
    const lines: OrderLine[] = [];
    for (const product of products) {
        const label = product.title || product.id || "Producto";
        let unitCents: number;
        try { unitCents = amountToCents(product.price); } catch {
            issues.push(`Precio no valido: ${label}.`);
            continue;
        }
        if (!Number.isSafeInteger(product.quantity) || product.quantity < 1 || !Number.isSafeInteger(unitCents * product.quantity)) {
            issues.push(`Cantidad no valida: ${label}.`);
            continue;
        }
        const amount = unitCents * product.quantity;
        grossCents += amount;
        quantity += product.quantity;
        const rate = readProductTaxRate(product.itbis);
        if (rate === null) {
            issues.push(`Falta informacion fiscal de ${label}. Actualiza el producto antes de confirmar.`);
            continue;
        }
        const net = rate === 0 ? amount : Number(roundedRatio(BigInt(amount) * 100n, 118n));
        const tax = amount - net;
        const tip = Number(roundedRatio(BigInt(net), 10n));
        const unitNet = rate === 0 ? unitCents : Number(roundedRatio(BigInt(unitCents) * 100n, 118n));
        if (rate > 0 && unitCents > 0 && unitCents === unitNet) {
            issues.push(`El ITBIS unitario de ${label} se redondea a cero y el contrato del backend no permite identificarlo como gravado.`);
        }
        subTotalCents += net;
        taxCents += tax;
        tipCents += tip;
        lines.push({ product, amount: amount / 100, subTotal: net / 100, itbis: tax / 100,
            unitItbis: (unitCents - unitNet) / 100, propina: tip / 100, total: (amount + tip) / 100 });
    }
    if (![subTotalCents, taxCents, tipCents, grossCents, quantity, subTotalCents + taxCents + tipCents].every(Number.isSafeInteger)) issues.push("El pedido supera el limite permitido.");

    return { subTotal: subTotalCents / 100, itbis: taxCents / 100, propina: tipCents / 100,
        total: (subTotalCents + taxCents + tipCents) / 100, amount: grossCents / 100, quantity, lines, issues };
};

export const buildQrOrder = (products: readonly PricedProduct[], empresaid: number, rnc = ""): QrOrderDto => {
    if (!Number.isSafeInteger(empresaid) || empresaid <= 0) throw new Error("Falta una sucursal valida para el pedido.");
    if (!products.length) throw new Error("El carrito esta vacio.");
    const totals = calculateOrderTotals(products);
    if (totals.issues.length) throw new Error(totals.issues.join(" "));

    return {
        empresaid, rnc: rnc.trim(), subtotal: totals.subTotal, itbis: totals.itbis, itbisley: totals.propina, total: totals.total,
        products: totals.lines.map(line => {
            const rawId = line.product.sourceProductId ?? line.product.id;
            const productid = typeof rawId === "string" && /^\d+$/.test(rawId) ? Number(rawId) : NaN;
            if (!Number.isSafeInteger(productid) || productid <= 0) throw new Error(`ID de producto no valido: ${line.product.title ?? "Producto"}.`);
            if (!line.product.title) throw new Error("Falta el nombre de un producto.");

            return { productid, itbis: line.unitItbis, price: amountToCents(line.product.price) / 100,
                qty: line.product.quantity, productname: line.product.title };
        }),
    };
};
