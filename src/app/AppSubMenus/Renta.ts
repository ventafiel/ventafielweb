import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'
import Configuracion from '../[lang]/(dashboard)/Suscripciones/Configuracion/page'

export function Renta(locale: string): RouteItem[] {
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
    { name: translations.renta.Renta, route: '/Renta' },
    { name: translations.renta.Ordenes, route: '/Renta/Ordenes' },
    { name: translations.renta.Clientes, route: '/Renta/Clientes' },
    { name: translations.renta.Sucursales, route: '/Renta/Sucursales' },
    { name: translations.renta.Configuracion, route: '/Renta/Configuracion' },
    { name: translations.renta.Satisfaccion, route: '/Renta/Satisfaccion' },
    { name: translations.renta.Usuarios, route: '/Renta/Usuarios' }
  ]
}
