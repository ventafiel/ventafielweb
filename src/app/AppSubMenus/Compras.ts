// Importar las traducciones según el idioma
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'

import cnTranslations from '@/data/dictionaries/cn.json'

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
    case 'cn':
      translations = cnTranslations
      break
    default:
      translations = enTranslations
      break
  }

  const compras = (translations as any).Compras;

  return [
    { name: compras.Ordenes, route: '/Shopping/Ordenes' },
    { name: compras.Banner, route: '/Shopping/BannerPage' },
    { name: compras.Clientes, route: '/Shopping/Clientes' },

    // { name: compras.Crear, route: '/Shopping' },
    { name: compras.Categoria, route: '/Shopping/Categoria' },
    { name: compras.Productos, route: '/Shopping/Productos' },
    { name: compras.Reportes, route: '/Shopping/Reportes' },

    { name: compras.Usuarios, route: '/Shopping/Usuarios' },
    { name: compras.Satisfaccion, route: '/Shopping/Satisfaccion' },
    { name: compras.Delivery, route: '/Shopping/Delivery' },

    //{ name: compras.Referidos, route: '/Shopping/Referidos' },
    { name: compras.Tutoriales, route: '/Shopping/Tutoriales' }
  ]
}
