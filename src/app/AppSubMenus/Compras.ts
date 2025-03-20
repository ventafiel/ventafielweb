// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

import type { RouteItem } from '@/types/apps/RouteItemType'

export function Compras(locale: string): RouteItem[] {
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
    { name: translations.Compras.Ordenes, route: '/Shopping/Ordenes' },
    { name: translations.Compras.Clientes, route: '/Shopping/Clientes' },

    // { name: translations.Compras.Crear, route: '/Shopping' },
    { name: translations.Compras.Categoria, route: '/Shopping/Categoria' },
    { name: translations.Compras.Productos, route: '/Shopping/Productos' },
    { name: translations.Compras.Reportes, route: '/Shopping/Reportes' },

    { name: translations.Compras.Usuarios, route: '/Shopping/Usuarios' },
    { name: translations.Compras.Satisfaccion, route: '/Shopping/Satisfaccion' },
    { name: translations.Compras.Delivery, route: '/Shopping/Delivery' },

    //{ name: translations.Compras.Referidos, route: '/Shopping/Referidos' },
    { name: translations.Compras.Tutoriales, route: '/Shopping/Tutoriales' }
  ]
}
