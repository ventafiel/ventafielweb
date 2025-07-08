// IDs de acciones comunes
export const ACTION_IDS = {
  //*****Línea de credito*****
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

  //Comprobantes - Secuencia
  CREAR_NCF: 77,
  MODIFICAR_NCF: 78,
  ELIMINAR_NCF: 79,
  EXPORTAR_NCF: 82,

  // ***** Autorizaciones *****
  AGREGAR_NUEVO_USUARIO_AUTORIZACIONES: 117,
  EXPORTAR_AUTORIZACIONES: 118,
  DETALLE_CLIENTE_AUTORIZACIONES: 119,
  APROBACION_SERVICIO: 120,
  EDITAR_AUTORIZACIONES: 121,

  // ***** Calendario *****
  AGREGAR_EVENTO: 122,
  AÑADIR_DIA_FERIADO: 123,

  // ***** Mesas *****
  AGREGAR_MESA: 124,
  MODIFICAR_MESA: 125,
  EXPORTAR_MESAS: 127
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
  CLIENTES_LC: 125,
  VOUCHERS: 48,
  AUTORIZACIONES: 166,
  CALENDARIO: 73,
  MESAS: 74
} as const
