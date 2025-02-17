import { atom } from "jotai";

export type paramsNavigationLC = {
    clienteId: number,
    empresaId: number,
    rnc_cliente: string
}

export const paramsNavigationLc = atom<paramsNavigationLC>({
    clienteId: 0,
    empresaId: 0,
    rnc_cliente: ''
});
