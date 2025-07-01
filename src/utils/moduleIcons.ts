import { TraduccionPages } from '@/utils/TraduccionPages'

const getModuleData = (params: any): { [key: number]: { icon: string; name: string } } => {
  return {
    4: { icon: 'tabler-ticket', name: TraduccionPages(params)!.navigation.Tickets },
    7: { icon: 'tabler-settings', name: TraduccionPages(params)!.navigation.Administracion },
    12: { icon: 'tabler-gift', name: TraduccionPages(params)!.navigation.Sorteo },
    16: { icon: 'tabler-user-cog', name: TraduccionPages(params)!.navigation.MiEmpresa },
    17: { icon: 'tabler-file-text', name: TraduccionPages(params)!.navigation.Comprobantes },
    18: { icon: 'tabler-help-circle', name: TraduccionPages(params)!.navigation.Soporte },
    19: { icon: 'tabler-heart', name: TraduccionPages(params)!.navigation.Fidelizacion },
    20: { icon: 'tabler-gift-card', name: TraduccionPages(params)!.navigation.GiftCard },
    21: { icon: 'tabler-tags', name: TraduccionPages(params)!.navigation.Ofertas },
    22: { icon: 'tabler-shopping-cart', name: TraduccionPages(params)!.navigation.Compras },
    23: { icon: 'tabler-credit-card-pay', name: TraduccionPages(params)!.navigation.Linesacredito },
    24: { icon: 'tabler-trophy', name: TraduccionPages(params)!.navigation.Sorteo },
    25: { icon: 'tabler-calendar-event', name: TraduccionPages(params)!.navigation.Reservaciones },
    26: { icon: 'tabler-ticket', name: TraduccionPages(params)!.navigation.Tickets },
    27: { icon: 'tabler-share', name: TraduccionPages(params)!.navigation.Referimientos },
    28: { icon: 'tabler-cash', name: TraduccionPages(params)!.navigation.Ventas },
    29: { icon: 'tabler-brand-parsinta', name: TraduccionPages(params)!.Empresa.Tutoriales },
    32: { icon: 'tabler-repeat', name: TraduccionPages(params)!.navigation.Suscripciones },
    34: { icon: 'tabler-device-mobile', name: TraduccionPages(params)!.navigation.AppModule },
    36: { icon: 'tabler-building-warehouse', name: TraduccionPages(params)!.navigation.Renta },
    37: { icon: 'tabler-share', name: TraduccionPages(params)!.navigation.Referimientos },
    38: { icon: 'tabler-user', name: TraduccionPages(params)!.navigation.Usuario },
    39: { icon: 'tabler-user-circle', name: TraduccionPages(params)!.navigation.MiCuenta },
    40: { icon: 'tabler-receipt', name: TraduccionPages(params)!.navigation.Consumos },
    44: { icon: 'tabler-gift-card', name: TraduccionPages(params)!.navigation.GiftCard }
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
