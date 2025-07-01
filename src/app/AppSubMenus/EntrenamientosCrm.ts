import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'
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
    case 'cn':
      translations = cnTranslations
      break
    default:
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      translations = enTranslations
      break
  }

  const crm = (translations as any).CRM;

  return [
    { name: 'CRM', route: '/EntrenamientosCrm/VentasProducto' },
    { name: 'Ventafiel', route: '/EntrenamientosCrm/VideosVentafiel' },
    { name: 'Cursos de ventas', route: '/EntrenamientosCrm/Entrenamientos' },
    { name: crm.prospecto, route: '/EntrenamientosCrm/VideosVentafiel2' }
  ]
}
