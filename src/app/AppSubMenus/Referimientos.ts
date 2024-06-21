import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

export type RouteItem = {
    name: string
    route: string
  }

  export function Referimientos(locale: string): RouteItem[] {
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
      case 'ar':
        translations = arTranslations
        break
      default:
        translations = enTranslations
        break
    }

    return [
        { name: translations.Referimiento.Referidos, route: '/Referral' },
        { name: translations.Referimiento.Configuracion, route: '/Referral/Configuration' },
      ]
}
