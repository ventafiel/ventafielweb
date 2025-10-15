import { atom } from 'jotai'

export type SellerInfo = {
    sellerId: number
    dealId: number
}

export const sellerAtom = atom<SellerInfo | null>(null)

export const sellerListAtom = atom<SellerInfo[]>([])
