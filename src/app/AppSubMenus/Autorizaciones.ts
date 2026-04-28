import type { RouteItem } from '@/types/apps/RouteItemType'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'
import enTranslations from '@/data/dictionaries/en.json'
import arTranslations from '@/data/dictionaries/ar.json'
import cnTranslations from '@/data/dictionaries/cn.json'

export default function Autorizaciones(locale: string): RouteItem[] {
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

  const giftcard = (translations as any).Giftcard;
  const fidelizacionSubmenu = (translations as any).FidelizacionSubmenu;
  const empresa = (translations as any).Empresa;
  const reservaciones = (translations as any).Reseervaciones;

  return [
    { name: reservaciones.Calendario, route: '/Autorizaciones/Calendario' },
    { name: giftcard.Clientes, route: '/Autorizaciones/Clientes' },
    { name: fidelizacionSubmenu.Usuarios, route: '/Autorizaciones/Usuarios' },
    { name: empresa.EstadoCuenta, route: '/Autorizaciones/EstadoCuenta' },
    { name: giftcard.Configuracion, route: '/Autorizaciones/configuracion' },
    { name: fidelizacionSubmenu.Tutorial, route: '/Autorizaciones/Tutoriales' }
  ]
}