// IDs de acciones comunes
export const ACTION_IDS = {
  // Acciones de Clientes
  RECARGA_BALANCE: 66,
  DISMINUIR_BALANCE: 67,
  AJUSTE_CXC: 68,
  REALIZAR_COBRO: 69,
  GENERAR_USUARIO: 70,
  EDITAR_CLIENTE: 65,
  DETALLE_CLIENTE: 64,

  // Acciones de Tutorials
  VER_TUTORIAL: 73,
  CREAR_TUTORIAL: 74,
  EDITAR_TUTORIAL: 75,
  ELIMINAR_TUTORIAL: 76,

  // Acciones de Referidos
  VER_REFERIDOS: 77,
  CREAR_REFERIDO: 78,
  EDITAR_REFERIDO: 79,

  // Acciones generales
  CREAR: 80,
  EDITAR: 81,
  ELIMINAR: 82,
  VER: 83,
  EXPORTAR: 71,
  IMPORTAR: 85,

  // Acciones de reportes
  GENERAR_REPORTE: 86,
  DESCARGAR_REPORTE: 87,

  // Acciones de configuración
  CONFIGURAR: 88,
  ADMINISTRAR: 89
} as const

// Nombres de acciones comunes
export const ACTION_NAMES = {
  RECARGA_BALANCE: 'Recarga Balance',
  DISMINUIR_BALANCE: 'Disminuir Balance',
  AJUSTE_CXC: 'Ajuste Cuenta por Cobrar',
  REALIZAR_COBRO: 'Realizar Cobro',
  GENERAR_USUARIO: 'Generar Usuario',
  EDITAR_CLIENTE: 'Editar',
  DETALLE_CLIENTE: 'Detalle Cliente',
  CREAR_CLIENTE: 'Crear Cliente'
} as const

// IDs de submodulos comunes
export const SUBMODULE_IDS = {
  TUTORIALS: 149,
  REFERRED: 150,
  CLIENTES: 151,
  CRM: 152,
  ECOMMERCE: 153,
  TICKETS: 154,
  GIFT_CARDS: 155,
  LINEA_CREDITO: 156,
  CLIENTES_LC: 125
} as const

// Nombres de submodulos comunes
export const SUBMODULE_NAMES = {
  TUTORIALS: 'Tutorials',
  REFERRED: 'Referred',
  CLIENTES: 'Clientes',
  CRM: 'CRM',
  ECOMMERCE: 'E-Commerce',
  TICKETS: 'Tickets',
  GIFT_CARDS: 'Gift Cards',
  LINEA_CREDITO: 'Línea de Crédito'
} as const
