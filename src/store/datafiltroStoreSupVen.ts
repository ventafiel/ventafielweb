import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DataSupSellerState {
  SupSellerId: string
  setSupSellerId: (id: string) => void
}

export const DataSupSellerState = create<DataSupSellerState>()(
  persist(
    (set) => ({
    SupSellerId: '',
    setSupSellerId: (id) => set({ SupSellerId: id }),
    }),
    {
      name: 'data-supseller-storage', 
    }
  )
)
