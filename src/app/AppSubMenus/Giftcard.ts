// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

// Define un tipo para los elementos de `home`
export type RouteItem = {
  name: string
  route: string
}

// Función para obtener las rutas de `home`
export function getGiftcard(locale: string): RouteItem[] {
  // Seleccionar las traducciones correspondientes al idioma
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
      translations = enTranslations // Por defecto, retorna las traducciones en inglés
      break
  }

  // Devuelve un array de RouteItem con las traducciones
  return [{ name: translations.navigation.Compras, route: '/home' }]
}
