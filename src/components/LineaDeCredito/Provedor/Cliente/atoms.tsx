import { atom } from "jotai";

export type paramsNavigationLC = {
    clienteId: number,
    empresaId: number,
    rnc_cliente: string
}

const valor = JSON.parse(localStorage.getItem('Values')!)

export const paramsNavigationLc = atom<paramsNavigationLC>({
    clienteId: 0,
    empresaId: Number(valor?.empresaId),
    rnc_cliente: ''
});
