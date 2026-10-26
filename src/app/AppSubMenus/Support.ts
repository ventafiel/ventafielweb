import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function Support(locale: string): RouteItem[] {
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
    { name: translations.Support.Soporte, route: '/Support' },
    { name: 'Clientes Web', route: '/Support/ClientesWeb' },
    
    // { name: 'Clientes App', route: '/Support/ClientesApp' },
    { name: 'Solicitudes', route: '/Support/Solicitudes' },


    /*{ name: translations.Support.Contactos, route: '/Support/Contactos' },*/
    { name: translations.Empresa.Tutoriales, route: '/Support/Tutoriales' }
  ]
}
