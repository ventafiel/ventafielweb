type PricedProduct = { price: number; quantity: number };

const amountFormat = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export const formatOrderAmount = (value: number) => `RD$${amountFormat.format(value)}`;

// El precio del carrito ya incluye la configuración del producto. Calcula en centavos
// para sumar cantidades, impuestos y propina sin diferencias de redondeo entre pantallas.
export const calculateOrderTotals = (products: readonly PricedProduct[], savedTip?: number) => {
    const subTotalCents = products.reduce(
        (total, product) => total + Math.round(product.price * 100) * product.quantity,
        0
    );
    const taxCents = Math.round((subTotalCents * 18) / 100);
    const tipCents =
        savedTip === undefined
            ? Math.round((subTotalCents * 10) / 100)
            : Math.round(savedTip * 100);

    return {
        subTotal: subTotalCents / 100,
        itbis: taxCents / 100,
        propina: tipCents / 100,
        total: (subTotalCents + taxCents + tipCents) / 100,
        quantity: products.reduce((total, product) => total + product.quantity, 0),
    };
};
