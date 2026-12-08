// Opciones compartidas por los diálogos de actividades (llamadas / visitas / citas).
// TODO API: reemplazar por los catálogos del backend cuando estén disponibles.

export type ActivityStatus = 'realizada' | 'reprogramar' | 'no-realizada'

export const RESULTADOS = [
  { value: 'avanza', label: 'Avanza la negociación', icon: 'tabler-heart-handshake' },
  { value: 'seguimiento', label: 'Requiere seguimiento', icon: 'tabler-refresh' },
  { value: 'informacion', label: 'Solicita más información', icon: 'tabler-info-circle' },
  { value: 'cierre', label: 'Cierre de venta', icon: 'tabler-trophy' },
  { value: 'no-interesado', label: 'No interesado', icon: 'tabler-thumb-down' }
]

export const SIGUIENTES_ACCIONES = [
  { value: 'presentacion', label: 'Agendar presentación' },
  { value: 'propuesta', label: 'Enviar propuesta' },
  { value: 'llamada', label: 'Llamada de seguimiento' },
  { value: 'visita', label: 'Agendar visita' },
  { value: 'ninguna', label: 'Ninguna' }
]

export const MOTIVOS_NO_REALIZADA = [
  { value: 'no-contesto', label: 'No contestó' },
  { value: 'numero-equivocado', label: 'Número equivocado' },
  { value: 'cliente-cancelo', label: 'El cliente canceló' },
  { value: 'no-disponible', label: 'No estaba disponible' },
  { value: 'otro', label: 'Otro' }
]

// Resultados específicos de una presentación.
export const RESULTADOS_PRESENTACION = [
  { value: 'interesado', label: 'Interesado / En negociación', icon: 'tabler-heart-handshake' },
  { value: 'solicita-propuesta', label: 'Solicita propuesta', icon: 'tabler-file-description' },
  { value: 'evaluando', label: 'En evaluación', icon: 'tabler-hourglass' },
  { value: 'cierre', label: 'Cierre de venta', icon: 'tabler-trophy' },
  { value: 'no-interesado', label: 'No interesado', icon: 'tabler-thumb-down' }
]

export const RECORDATORIOS = [
  { value: 'ninguno', label: 'Sin recordatorio' },
  { value: '1h', label: '1 hora antes' },
  { value: '1d', label: '1 día antes' },
  { value: '2d', label: '2 días antes' },
  { value: '1w', label: '1 semana antes' }
]

export const DURACIONES = [15, 30, 45, 60, 90, 120]

export const NIVELES_INTERES: Record<number, string> = {
  1: 'Muy bajo',
  2: 'Bajo',
  3: 'Medio',
  4: 'Alto',
  5: 'Muy alto'
}
