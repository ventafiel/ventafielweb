import TablaEmpresaServicios from '@/components/Reservaciones/Configuracion/Empresas-de-servicios/TablaEmpresaServicios'
import { Grid } from '@mui/material'

const Restaurante = () => {
  const data: any[] = [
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
        <TablaEmpresaServicios tableData={data} />
      </Grid>
    </>
  )
}

export default Restaurante
