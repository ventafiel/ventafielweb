import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function Referimientos(locale: string): RouteItem[] {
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

  const referimiento = (translations as any).Referimiento;
  const empresa = (translations as any).Empresa;
  const suscripciones = (translations as any).Suscripciones;

  return [
    { name: referimiento.Referidos, route: '/Referral' },
    { name: referimiento.Configuracion, route: '/Referral/Configuration' },
    { name: empresa.Tutoriales, route: '/Referral/Tutoriales' },
    { name: suscripciones.Usuarios, route: '/Referral/Usuarios' }
  ]
}
