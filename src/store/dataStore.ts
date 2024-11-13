import { create } from 'zustand'

interface DataEmpresaState {
  empresaid: number
  setEmpresaid: (id: number) => void
  changedatalogged: (id: number) => void
}

export const useDataEmpresa = create<DataEmpresaState>(set => ({
  empresaid: 8,
  setEmpresaid: id => set({ empresaid: id }),
  changedatalogged: id => set({ empresaid: id })
}))
