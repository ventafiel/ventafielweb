import type { RouteItem } from '@/types/apps/RouteItemType'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import enTranslations from '@/data/dictionaries/en.json'

export default function Autorizaciones(locale: string): RouteItem[] {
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
    { name: translations.Giftcard.Clientes, route: '/Autorizaciones' },
  ]
}