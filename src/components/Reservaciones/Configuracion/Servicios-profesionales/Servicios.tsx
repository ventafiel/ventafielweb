import TablaServicios from '@/components/Reservaciones/Configuracion/Servicios-profesionales/TablaServicios'
import { Grid } from '@mui/material'

const Servicios = () => {

  
  const users: any[] = [
    {
      nombre: 'Secado',
      tiempo: '1 Hora',
      precio: '$500',
      descripcion: 'Este ticket ha sido rechazado porque el mismo se encuentra inactivo.'
    },
    {
      nombre: 'Lavado',
      tiempo: '1 Hora',
      precio: '$500',
      descripcion: 'Este ticket ha sido rechazado porque el mismo se encuentra inactivo.'
    },
    {
      nombre: 'Corte',
      tiempo: '2 Hora',
      precio: '$1000',
      descripcion: 'Este ticket ha sido rechazado porque el mismo se encuentra inactivo.'
    }
  ]

  return (
    <>
      <Grid item xs={12}>
        <TablaServicios tableData={users} />
      </Grid>
    </>
  )
}

export default Servicios
