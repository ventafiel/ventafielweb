import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function EntrenamientosCrm(locale: string): RouteItem[] {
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
    { name: 'Ventas de Producto', route: '/EntrenamientosCrm/VentasProducto' },
    { name: 'Videos uso Ventafiael', route: '/EntrenamientosCrm/VideosVentafiel' },
    { name: translations.CRM.submenu.entrenamiento, route: '/EntrenamientosCrm/Entrenamientos' },
    { name: translations.CRM.prospecto, route: '/EntrenamientosCrm/VideosVentafiel2' }
  ]
}
