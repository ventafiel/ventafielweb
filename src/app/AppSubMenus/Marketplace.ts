import type { RouteItem } from '@/types/apps/RouteItemType'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import enTranslations from '@/data/dictionaries/en.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'

export default function Marketplace(locale: string): RouteItem[] {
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


  const empresa = (translations as any).Empresa;

  return [
    { name: 'Tiendas', route: '/Marketplace/Tiendas' },   
    { name: 'Renglones', route: '/Marketplace/Renglones' },
    { name: empresa.Tutoriales, route: '/Marketplace/Tutoriales' },
  ]
}