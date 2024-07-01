// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

export type RouteItem = {
  name: string
  route: string
}

export function Reservaciones(locale: string): RouteItem[] {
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
    { name: translations.Reseervaciones.Listado, route: '/Reservaciones' },
    { name: translations.Reseervaciones.Calendario, route: '/Reservaciones/Calendario' },
    { name: translations.Reseervaciones.Configuracion, route: '/Reservaciones/Configuracion' }
  ]
}
