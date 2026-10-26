export type categoriesWithOffersType = {
  id: number
  nombre: string
  empresaid: number
  estado: string
  descripcion: string
  offerts: OffertsIdDTO[]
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
  img2: string
  img3: string
  estado: string
  likes: number
  views: number
  comments: number
  created: string
  
}
