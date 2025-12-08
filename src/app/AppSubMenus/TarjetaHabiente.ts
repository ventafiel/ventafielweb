import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function TarjetaHabiente(locale: string): RouteItem[] {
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
      translations = enTranslations
      break
  }

  const crm = (translations as any).CRM;

  return [
    { name: 'General', route: '/TarjetaHabiente' },
    { name: 'Sucursales', route: '/TarjetaHabiente/Sucursales' },
    { name: crm.submenu.Tutoriales, route: '/TarjetaHabiente/Tutoriales' }
  ]
}
