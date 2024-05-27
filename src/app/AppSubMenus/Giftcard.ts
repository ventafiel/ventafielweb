// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

export type RouteItem = {
  name: string
  route: string
}

export function getGiftcard(locale: string): RouteItem[] {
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
    { name: translations.Giftcard.Clientes, route: '/Giftcard' },
    { name: translations.Giftcard.Balance, route: '/Giftcard/Balance' },

    // { name: translations.Giftcard.Compras, route: '/Giftcard/Compras' },
    { name: translations.Giftcard.Ventas, route: '/Giftcard/Ventas' },

    // { name: translations.Giftcard.Sucursales, route: '/Giftcard/Sucursales' },
    // { name: translations.Giftcard.Transferencias, route: '/Giftcard/Transferencias' },

    // { name: translations.Giftcard.Compras, route: '/Giftcard/Compras' },
    // { name: translations.Giftcard.Ventas, route: '/Giftcard/Ventas' },

    // { name: translations.Giftcard.Sucursales, route: '/Giftcard/Sucursales' },
    { name: translations.Giftcard.Transferencias, route: '/Giftcard/Transferencias' }

    // { name: translations.Giftcard.Reprote, route: '/Giftcard' },
    // { name: translations.Giftcard.Configuracion, route: '/Giftcard' }
  ]
}
