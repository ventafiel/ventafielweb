export type FilterTicketsType = {
  initDate: Date | null
  endDate: Date | null
  state: string | null
  company: number | null | string
  sucursals: string | null
  clients: number | null | string
  terminal: string | null
  ticketNumber: string | null
  value: number | null | string
  initSequence: number | null | string
  endSequence: number | null | string
  ncf: string | null
  bill: string | null
}
