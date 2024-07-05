import TablaSalon from '@/components/Reservaciones/Configuracion/Salon/TablaSalon'
import { Grid } from '@mui/material'

const Restaurante = () => {
  const data: any[] = [
    {
      mesa: 1,
      cantidadPersonas: 6,
      localizacion: 'Sala VIP',
      tipo: 'Cuadrada',
      precio: 1000
    },
    {
      mesa: 5,
      cantidadPersonas: 4,
      localizacion: 'Sala comun',
      tipo: 'Cuadrada',
      precio: 500
    },
    {
      mesa: 10,
      cantidadPersonas: 6,
      localizacion: 'Terraza',
      tipo: 'Circular',
      precio: 300
    }
  ]

  return (
    <>
      <Grid item xs={12}>
        <TablaSalon tableData={data} />
      </Grid>
    </>
  )
}

export default Restaurante
