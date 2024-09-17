import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import arTranslations from '@/data/dictionaries/ar.json'
import type { RouteItem } from '@/types/apps/RouteItemType'

export function Tickets(locale: string): RouteItem[] {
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
    { name: translations.Tickets.Tickets, route: '/Tickets' },

    // { name: translations.Tickets.Productos, route: '/Tickets/Products' },
    { name: translations.Tickets.Ordenes, route: '/Tickets/Ordenes' },
    { name: translations.Tickets.Verificacion_de_Tickets, route: '/Tickets/Verificacion_de_Tickets' },
    { name: 'Generar Tickets', route: '/Tickets/GenerarTickets' },

    { name: translations.Tickets.Lista_Clientes, route: '/Tickets/Products' },
    { name: translations.Tickets.Configuracion, route: '/Tickets/Configuracion' },
    { name: translations.Tickets.Auditoria, route: '/Tickets/Auditoria' },
    { name: translations.Empresa.Tutoriales, route: '/Tickets/Tutoriales' }
  ]
}
