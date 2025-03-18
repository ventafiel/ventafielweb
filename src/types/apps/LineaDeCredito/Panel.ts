export interface cxc_currentWeek {
  cxc_currentWeekDay: number
  valor: number
}

export interface cxc_lastWeek {
  valor: number
  cxc_lastWeekDay: number
}

export interface ClientsPanel {
  mes: number
  valor: number
}

export interface TarjetaTicketsPanel {
  valor: number
}

export interface TicketPanel {
  ticketLastWeek: number
  ticketCurrentWeek: number
}

export interface BalancePanel {
  balance: number
  total_credito: number
  total_prepago: number
}

export interface ConsumosPanel {
  mes: number
  total_credito: number
  total_prepago: number
}
