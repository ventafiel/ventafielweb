import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function CRM(locale: string): RouteItem[] {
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
    { name: translations.CRM.submenu.prospecto, route: '/CRM' },
    { name: translations.CRM.submenu.cliente, route: '/CRM/Cliente' },
    { name: translations.CRM.submenu.ventas, route: '/CRM/ventas' },
    { name: translations.CRM.submenu.comisiones, route: '/CRM/Comisiones' },
    { name: translations.CRM.submenu.vendedores, route: '/CRM/Vendedores' },
    { name: translations.CRM.submenu.estado_de_cuenta, route: '/CRM/Estado_de_Cuenta' },
    { name: translations.CRM.submenu.entrenamiento, route: '/CRM/Entrenamientos' },
    { name: translations.CRM.submenu.Tutoriales, route: '/CRM/Tutoriales' }
  ]
}
