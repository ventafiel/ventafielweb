// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'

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
    case 'ar':
      translations = arTranslations
      break
    case 'cn':
      translations = cnTranslations
      break
    default:
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      translations = enTranslations
      break
  }

  const suscripciones = (translations as any).Suscripciones;

  return [
    { name: suscripciones.Clientes, route: '/Suscripciones' },

    // { name: suscripciones.Configuracion, route: '/Suscripciones/Configuracion' },
    // { name: suscripciones.Tutoriales, route: '/Suscripciones/Tutoriales' },
    // { name: suscripciones.Usuarios, route: '/Suscripciones/Usuarios' }
  ]
}
