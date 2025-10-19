import { atom } from 'jotai'

export type SellerInfo = {
  dealId: number
  sellerId: number
}

export const sellerAtom = atom<SellerInfo | null>(null)

export const sellerListAtom = atom<SellerInfo[]>([])
