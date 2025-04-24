import { atom } from 'jotai'

export type pagination = {
    rows: number,
    page: number,
    loading: boolean
}
export const paginationTickets = atom<pagination>({
    rows: 10,
    page: 1,
    loading: false
});
