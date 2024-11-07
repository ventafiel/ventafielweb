import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DataSellerState {
  SellerId: string
  plantype: string
  setSellerId: (id: string) => void
  setPlantype: (type: string) => void
}

export const useDataSeller = create<DataSellerState>()(
  persist(
    (set) => ({
      SellerId: '',
      plantype: 'todos',
      setSellerId: (id) => set({ SellerId: id }),
      setPlantype: (type) => set({ plantype: type }),
    }),
    {
      name: 'data-seller-storage', 
    }
  )
)
