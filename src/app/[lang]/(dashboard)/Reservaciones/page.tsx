import { Grid } from '@mui/material'
import ReservacionesListTable from '../../../../components/Reservaciones/Listas/ReservacionesListTable'
import ReservacionesListCards from '../../../../components/Reservaciones/Listas/ReservacionesListCards'
// import { ThemeColor } from '@/@core/types'
// Type Imports
import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'

export default function ListadoReservaciones() {
  // const userData = [{}]
  const users: any[] = [
    {
      id: 1,
      fecha: '2023-05-15',
      tarjeta: 'Visa',
      puntos: '120',
      avatar: 'avatar1.png',
      valor: '$50.00',
      boletos: 'A1, A2, A3',
      identificacion: 'ID-001',
      nombre: 'Juan Pérez',
      detalle: 'Compra de productos electrónicos',
      cantidad: '3'
    },
    {
      id: 2,
      fecha: '2023-06-10',
      tarjeta: 'MasterCard',
      puntos: '80',
      avatar: 'avatar2.png',
      valor: '$30.00',
      boletos: 'B1, B2',
      identificacion: 'ID-002',
      nombre: 'María García',
      detalle: 'Reserva de hotel',
      cantidad: '2'
    }
  ]
  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <ReservacionesListCards />
        </Grid>
        <Grid item xs={12}>
          <ReservacionesListTable tableData={users} />
        </Grid>
      </Grid>
    </div>
  )
}
