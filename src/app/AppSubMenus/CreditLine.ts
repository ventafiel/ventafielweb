import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'

//import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function CreditLine(locale: string): RouteItem[] {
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

  return [
    //Proveedor
    //{ name: 'Panel', route: '/CreditLine' },
    { name: 'Clientes', route: '/CreditLine/Clientes' },
    { name: 'Productos', route: '/CreditLine/Productos' },
    { name: 'Reportes', route: '/CreditLine/Reportes' },
    { name: 'Tutorial', route: '/CreditLine/Tutorial' },

    //Cliente
    { name: 'Tarjetas', route: '/CreditLine/Cliente/Tarjetas' },
    { name: 'Tarjeta Habiente', route: '/CreditLine/Cliente/TarjetaHabiente' },
    { name: 'Grupos', route: '/CreditLine/Cliente/Grupo' },
    { name: 'Reportes', route: '/CreditLine/Cliente/Reportes' },

    //{ name: 'Recargas', route: '/CreditLine/Cliente/Recargas' }
    
  ]
}
