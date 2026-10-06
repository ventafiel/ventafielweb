import type { RouteItem } from '@/types/apps/RouteItemType'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import enTranslations from '@/data/dictionaries/en.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'

export default function Eventos(locale: string): RouteItem[] {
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
    { name: translations.Eventos?.MenuEventos || 'Eventos', route: '/eventos' },
    { name: translations.Eventos?.MenuBoletos || 'Boletos', route: '/eventos/Boletos' },

    // { name: 'Panel', route: '/eventos/Panel' },
    { name: translations.Eventos?.MenuTutorial || 'Tutorial', route: '/eventos/Tutorial' }
  ]
}