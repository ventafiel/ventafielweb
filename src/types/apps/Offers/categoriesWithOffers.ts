import type { OfertasType } from './Oferta'

export type categoriesWithOffersType = {
  categoryWithId: OfertasType
  offertsIdDTOs: OffertsIdDTO[]
}

type OffertsIdDTO = {
  id: number
  empresaid: number
  nombre: string
  categoriaid: number
  descripcion: string
  fecha_inicio: string
  fecha_fin: string
  img1: string
  estado: string
}
