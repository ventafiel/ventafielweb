import { atom } from "jotai";


export type tarjetasNavigation = {
    tarjetaid: string,
    tarjetaHabiente: number
    empresaid?: number
}

export const misTarjetasNavigation = atom<tarjetasNavigation>({
    tarjetaid: '',
    tarjetaHabiente: 0,
    empresaid: 0
});
