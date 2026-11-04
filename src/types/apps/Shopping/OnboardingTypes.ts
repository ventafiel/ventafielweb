export type OnboardingContent = {
  isEnable: boolean
  etiqueta: string | null
  titulo: string | null
  textoDestacado: string | null
  descripcion: string | null
  imagenUrl: string | null
  fechaDesde: string | null
  fechaHasta: string | null
}

export type OnboardingPromotion = OnboardingContent & {
  id: number
  createdAt: string | null
  disabledAt: string | null
}
