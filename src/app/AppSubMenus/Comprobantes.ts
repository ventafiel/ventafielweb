import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function Vouchers(locale: string): RouteItem[] {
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
    { name: translations.Comprobante.Comprobantes, route: '/Vouchers' },
    { name: translations.Comprobante.Secuencias, route: '/Vouchers/Secuencias' },
    { name: translations.Comprobante.Productos, route: '/Vouchers/Productos' },
    { name: translations.Comprobante.Reporte_Venta, route: '/Vouchers/Sales_Reports' },
    { name: translations.Comprobante.Cliente_Final, route: '/Vouchers/Final_Client' },

    //{ name: translations.Comprobante.Usuarios, route: '/Vouchers' },

    // { name: translations.Comprobante.Terminales, route: '/Vouchers' },
    { name: translations.Comprobante.Tutorial, route: '/Vouchers/Tutoriales' }
  ]
}
