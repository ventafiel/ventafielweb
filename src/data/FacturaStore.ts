import { create } from 'zustand'

type FacturaStoreType = {
  facturas: any[]
  addFactura: (factura: any) => void
  removeFactura: (factura: any) => void
}

export const useFacturasSelecionadasStore = create<FacturaStoreType>(set => ({
  facturas: [],

  addFactura: factura =>
    set(state => ({
      facturas: [...state.facturas.filter(facturaItem => facturaItem.invoiceNumber !== factura.invoiceNumber), factura]
    })),

  removeFactura: factura => set(state => ({ facturas: state.facturas.filter(facturaItem => facturaItem !== factura) }))
}))
