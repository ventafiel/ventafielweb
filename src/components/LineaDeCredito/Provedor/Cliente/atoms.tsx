import { atom } from "jotai";

export type paramsNavigationLC = {
    clienteId: number,
    empresaId: number
}

export const paramsNavigationLc = atom<paramsNavigationLC>({
    clienteId: 0,
    empresaId: 0
});
