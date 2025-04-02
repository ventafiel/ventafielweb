import { atom } from "jotai";


export type tarjetasNavigation = {
    tarjetaid: string,
    tarjetaHabiente: number
}

export const misTarjetasNavigation = atom<tarjetasNavigation>({
    tarjetaid: '',
    tarjetaHabiente: 0
});
