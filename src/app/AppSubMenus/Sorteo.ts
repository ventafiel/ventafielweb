import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

export type RouteItem = {
  name: string
  route: string
}

export function Sorteo(locale: string): RouteItem[] {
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
    { name: translations.Sorteo.Parametro, route: '/Sorteo/Parametros' },
    { name: translations.Sorteo.BoletosAuto, route: '/Sorteo/BoletosAuto' },
    { name: translations.Sorteo.PrimosInsta, route: '/Sorteo/PremiosInsta' },
    { name: translations.Sorteo.GanadoresSorteoInsta, route: '/Sorteo/GanadoresSorteo' },
    { name: translations.Sorteo.ResumenGanadores, route: '/Sorteo/ResumenGanadores' }
  ]
}
