export const isSupervisorUser = (): boolean => {
  try {
    const v = JSON.parse(localStorage.getItem('Values') || '{}')

    return String(v.sellerId) === '4' && Number(v.usuarioid) === 3077
  } catch {
    return false
  }
}

export const isOverdueCloseDate = (closeDate: string | null | undefined): boolean => {
  if (!closeDate) return false

  const d = new Date(closeDate)

  if (isNaN(d.getTime())) return false

  d.setHours(0, 0, 0, 0)
  const today = new Date()

  today.setHours(0, 0, 0, 0)

  return d.getTime() < today.getTime()
}

export const OVERDUE_EDIT_MSG =
  'No puede editar negociaciones con fecha de cierre vencida. Contacte a su supervisor.'

export const OVERDUE_CREATE_MSG =
  'No puede crear nuevas negociaciones porque tiene negociaciones con fecha de cierre vencida. Contacte a su supervisor.'
