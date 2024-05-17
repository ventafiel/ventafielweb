import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

export type RouteItem = {
  name: string
  route: string
}

export function MyCompany(locale: string): RouteItem[] {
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
    { name: translations.Empresa.Generales, route: '/MyCompany' },
    { name: translations.Empresa.Sucursales, route: '/MyCompany/Sucursales' },
    { name: translations.Empresa.Usuario_Terminales, route: '/MyCompany/Usuario_Terminales' },
    { name: translations.Empresa.Usuario_Plataforma, route: '/MyCompany/Usuario_Plataforma' },
    { name: translations.Empresa.EstadoCuenta, route: '/MyCompany/EstadoCuenta' },
    { name: translations.Empresa.Usuario, route: '/MyCompany/Users' },
    { name: translations.Empresa.terminales, route: '/MyCompany/Terminales' },
    { name: translations.Empresa.TerminosCondiciones, route: '/home' },
    { name: translations.Empresa.Tutoriales, route: '/home' }
  ]
}
