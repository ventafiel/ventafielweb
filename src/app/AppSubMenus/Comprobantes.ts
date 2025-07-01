import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'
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
    case 'cn':
      translations = cnTranslations
      break
    default:
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      translations = enTranslations
      break
  }

  const comprobante = (translations as any).Comprobante;

  return [
    { name: comprobante.Comprobantes, route: '/Vouchers' },
    { name: comprobante.Secuencias, route: '/Vouchers/Secuencias' },
    { name: comprobante.Productos, route: '/Vouchers/Productos' },
    { name: comprobante.Reporte_Venta, route: '/Vouchers/Sales_Reports' },
    { name: comprobante.Cliente_Final, route: '/Vouchers/Final_Client' },

    //{ name: comprobante.Usuarios, route: '/Vouchers' },

    // { name: comprobante.Terminales, route: '/Vouchers' },
    { name: comprobante.Tutorial, route: '/Vouchers/Tutoriales' }
  ]
}
