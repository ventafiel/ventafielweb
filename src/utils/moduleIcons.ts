import { TraduccionPages } from '@/utils/TraduccionPages'

const getModuleData = (params: any): { [key: number]: { icon: string; name: string } } => {
  return {
    16: { icon: 'tabler-user-cog', name: TraduccionPages(params)!.navigation.MiEmpresa },
    17: { icon: 'tabler-file-text', name: TraduccionPages(params)!.navigation.Comprobantes },
    18: { icon: 'tabler-help-circle', name: TraduccionPages(params)!.navigation.Soporte },
    19: { icon: 'tabler-heart', name: TraduccionPages(params)!.navigation.Fidelizacion },
    20: { icon: 'tabler-gift-card', name: TraduccionPages(params)!.navigation.GiftCard },
    21: { icon: 'tabler-tags', name: TraduccionPages(params)!.navigation.Ofertas },
    22: { icon: 'tabler-shopping-cart', name: TraduccionPages(params)!.navigation.Compras },
    23: { icon: 'tabler-shopping-cart', name: TraduccionPages(params)!.navigation.Linesacredito },
    24: { icon: 'tabler-trophy', name: TraduccionPages(params)!.navigation.Sorteo },
    25: { icon: 'tabler-calendar-event', name: TraduccionPages(params)!.navigation.Reservaciones },
    26: { icon: 'tabler-ticket', name: TraduccionPages(params)!.navigation.Tickets },
    27: { icon: 'tabler-share', name: TraduccionPages(params)!.navigation.Referimientos },
    32: { icon: 'tabler-repeat', name: TraduccionPages(params)!.navigation.Suscripciones },
    36: { icon: 'tabler-building-warehouse', name: TraduccionPages(params)!.navigation.Renta },
    46: { icon: 'tabler-user', name: 'Mis Referidos' },
    47: { icon: 'tabler-check', name: TraduccionPages(params)!.navigation.Autorizaciones },
    49: { icon: 'tabler-confetti', name: TraduccionPages(params)!.navigation.Eventos },
    50: { icon: 'tabler-building-store', name: 'Marketplace' },
    53: { icon: 'tabler-ticket', name: 'Cupones' },
    54: { icon: 'tabler-bell', name: 'Notificaciones' },

    //Clients
    38: { icon: 'tabler-users', name: TraduccionPages(params)!.navigation.Usuario },
    39: { icon: 'tabler-user-circle', name: TraduccionPages(params)!.navigation.MiCuenta },
    40: { icon: 'tabler-chart-bar', name: TraduccionPages(params)!.navigation.Consumos },
    41: { icon: 'tabler-user-plus', name: TraduccionPages(params)!.navigation.Referimientos },
    44: { icon: 'tabler-gift', name: TraduccionPages(params)!.navigation.GiftCard },
    45: { icon: 'tabler-shield-check', name: TraduccionPages(params)!.navigation.Autorizaciones }

  }
}

export const getModuleIcon = (moduloid: number, params: any): string => {
  const moduleData = getModuleData(params)

  return moduleData[moduloid]?.icon || 'tabler-circle-question'
}

export const getModuleName = (moduloid: number, params: any): string => {
  const moduleData = getModuleData(params)

  return moduleData[moduloid]?.name || 'Módulo Desconocido'
}
