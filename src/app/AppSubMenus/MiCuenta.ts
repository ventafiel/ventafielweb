import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'

//mport arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function MiCuenta(locale: string): RouteItem[] {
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

    // case 'ar':
    //   translations = arTranslations
    //   break
    default:
      translations = enTranslations
      break
  }

  return [
    { name: translations.UsuarioCliente.Roles, route: '/MiCuenta/Roles' },
    { name: 'Usuarios', route: '/MiCuenta/Usuarios' },
    { name: 'Mi Cuenta', route: '/MiCuenta' }
  ]
}
