import { Ecommerce } from "@/libs/ApiConfi";
import type { QrOrderDto } from "@/store/PalaPizzaEcommerce/orderTotals";

export class OrderQrError extends Error {
    constructor(message: string, public status: number) { super(message); this.name = "OrderQrError"; }
}

export const postOrderQr = async (order: QrOrderDto, floorId: number, tableNumber: number): Promise<unknown> => {
    if (!Number.isSafeInteger(floorId) || floorId < 0 || !Number.isSafeInteger(tableNumber) || tableNumber < 0) {
        throw new Error("Faltan piso o mesa validos en los parametros del QR.");
    }
    const query = new URLSearchParams({ floorId: String(floorId), table_number: String(tableNumber) });
    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/PostOrderQr?${query}`, {
        method: "POST",
        headers: { Accept: "*/*", "Content-Type": "application/json" },
        body: JSON.stringify(order),
    });
    const text = await response.text();
    let body: unknown = text;
    try { body = text ? JSON.parse(text) : null; } catch { /* El endpoint tambien devuelve texto plano. */ }
    if (!response.ok) {
        const error = body && typeof body === "object" ? body as { message?: unknown; title?: unknown; error?: unknown } : null;
        const message = typeof body === "string" ? body : error?.message ?? error?.error ?? error?.title;
        throw new OrderQrError(typeof message === "string" && message ? message : `No se pudo registrar el pedido (HTTP ${response.status}).`, response.status);
    }

    return body;
};
