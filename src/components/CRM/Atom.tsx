import { atom } from "jotai";

type AppFromCRM = {
    fromCRM: boolean;
    search: string;
}
export const AppFromCRM = atom<AppFromCRM>({
    fromCRM: false,
    search: ''
})
