// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function getMisReferidos(locale: string): RouteItem[] {
  let translations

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
    default:
      translations = enTranslations
      break
  }

  return [
    { name: translations.Giftcard.Clientes, route: '/MisReferidos' },
    { name: 'Tutoriales', route: '/MisReferidos/Tutorial' }
  ]
}
