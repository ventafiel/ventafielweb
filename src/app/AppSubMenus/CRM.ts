import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'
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
    case 'cn':
      translations = cnTranslations
      break
    default:
      translations = enTranslations
      break
  }

  const crm = (translations as any).CRM;

  return [
    { name: crm.submenu.prospecto, route: '/CRM' },
    { name: crm.submenu.Negociaciones, route: '/CRM/Negociaciones' },
    { name: 'Marketplace', route: '/CRM/Marketplace' },
    { name: crm.submenu.cliente, route: '/CRM/Cliente' },
    { name: crm.submenu.ventas, route: '/CRM/ventas' },
    { name: crm.submenu.comisiones, route: '/CRM/Comisiones' },
    { name: crm.submenu.vendedores, route: '/CRM/Vendedores' },
    { name: crm.submenu.estado_de_cuenta, route: '/CRM/Estado_de_Cuenta' },
    { name: crm.submenu.Tutoriales, route: '/CRM/Tutoriales' }
  ]
}
