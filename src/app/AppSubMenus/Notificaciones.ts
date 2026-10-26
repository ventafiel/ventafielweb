import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

type NotificationsMenuTranslations = {
  Notificaciones?: {
    Menu?: string
  }
  Empresa?: {
    Tutoriales?: string
  }
}

export function Notificaciones(locale: string): RouteItem[] {
  let translations: NotificationsMenuTranslations

  switch (locale) {
    case 'es':
      translations = esTranslations
      break
    case 'en':
      translations = enTranslations
      break
    case 'fr':
      translations = frTranslations
      break
    case 'ar':
      translations = arTranslations
      break
    default:
      translations = enTranslations
      break
  }

  return [
    { name: translations.Notificaciones?.Menu ?? 'Notificaciones', route: '/Notificaciones' },
    { name: translations.Empresa?.Tutoriales ?? 'Tutoriales', route: '/Notificaciones/Tutoriales' }
  ]
}
