import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'

//import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function CreditLine(locale: string): RouteItem[] {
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

    // case 'ar':
    //   translations = arTranslations
    //   break
    default:
      translations = enTranslations
      break
  }

  return [
    { name: translations.CreditLine.Panel, route: '/CreditLine' },
    { name: translations.CreditLine.Client, route: '/CreditLine/Clientes' },
    { name: translations.CreditLine.Reports, route: '/CreditLine/Reportes' },
    { name: translations.CreditLine.Tutorials, route: '/CreditLine/Tutorial' }
  ]
}
