// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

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

    { name: translations.Giftcard.Ventas, route: '/Giftcard/Ventas' },

    { name: translations.Giftcard.Transferencias, route: '/Giftcard/Transferencias' },
    { name: translations.Giftcard.Configuracion, route: '/Giftcard/Configuracion' },
    { name: translations.FidelizacionSubmenu.Tutorial, route: '/Giftcard/Tutoriales' },
    { name: translations.FidelizacionSubmenu.Usuarios, route: '/Giftcard/Usuarios' }
  ]
}
