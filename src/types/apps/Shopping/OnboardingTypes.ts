export type OnboardingPresentation = 'ImagenConTextos' | 'PantallaCompleta'

// Contenido que reciben POST y PUT. Las fechas en null indican un landing permanente.
export type OnboardingContent = {
  isEnable: boolean
  etiqueta: string | null
  titulo: string | null
  textoDestacado: string | null
  descripcion: string | null
  imagenUrl: string | null
  fechaDesde: string | null
  fechaHasta: string | null
  tipoPresentacion: OnboardingPresentation
}

// El listado agrega el Id y las fechas de creacion y desactivacion.
export type OnboardingPromotion = OnboardingContent & {
  id: number
  createdAt: string | null
  disabledAt: string | null
}
