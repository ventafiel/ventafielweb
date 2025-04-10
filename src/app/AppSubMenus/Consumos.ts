// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'

// import arTranslations from '@/data/dictionaries/ar.json'

import type { RouteItem } from '@/types/apps/RouteItemType'

export function Consumos(locale: string): RouteItem[] {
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
    { name: translations.Suscripciones.Clientes, route: '/Suscripciones' },

    // { name: translations.Suscripciones.Configuracion, route: '/Suscripciones/Configuracion' },
    // { name: translations.Suscripciones.Tutoriales, route: '/Suscripciones/Tutoriales' },
    // { name: translations.Suscripciones.Usuarios, route: '/Suscripciones/Usuarios' }
  ]
}
