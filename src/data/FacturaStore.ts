import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

type FacturaStoreType = {
  facturas: []
  addFactura: (factura) => void
  removeFactura: (factura) => void
}

export const useFacturasSelecionadasStore = create<FacturaStoreType>(
  devtools(
    set => ({
      facturas: [],

      addFactura: factura =>
        set(state => ({
          facturas: [
            ...state.facturas.filter(facturaItem => facturaItem.invoiceNumber !== factura.invoiceNumber),
            factura
          ]
        })),

      removeFactura: factura =>
        set(state => ({ facturas: state.facturas.filter(facturaItem => facturaItem !== factura) }))
    }),
    { enabled: true }
  )
)
