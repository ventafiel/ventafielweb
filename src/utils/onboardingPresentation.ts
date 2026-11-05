import type { OnboardingPresentation } from '@/types/apps/Shopping/OnboardingTypes'

export const DEFAULT_ONBOARDING_PRESENTATION: OnboardingPresentation = 'ImagenConTextos'

export const ONBOARDING_PRESENTATIONS = [
  {
    value: 'ImagenConTextos',
    title: 'Imagen con textos',
    description: 'Imagen cuadrada con título y subtítulo.',
    icon: 'tabler-photo'
  },
  {
    value: 'PantallaCompleta',
    title: 'Pantalla completa',
    description: 'Imagen vertical, sin textos adicionales.',
    icon: 'tabler-device-mobile'
  }
] as const
