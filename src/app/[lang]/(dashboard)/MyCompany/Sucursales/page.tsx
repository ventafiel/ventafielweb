import Grid from '@mui/material/Grid'

import SucursalesListTableCompany from '@/components/MyCompanyComponets/Sucursales/SucursalesListTableCompany'

const Page = () => {
  const Sucursaldata = [
    {
      Nombre: 'Sucursal Central',
      IdSucursal: 1,
      Pais: 'México',
      Estado: 'Ciudad de México',
      Ciudad: 'Ciudad de México',
      Direccion: 'Av. Reforma 123',
      Telefono: '+52 55 1234 5678',
      CorreoElectronico: 'central@empresa.com'
    },
    {
      Nombre: 'Sucursal Norte',
      IdSucursal: 2,
      Pais: 'México',
      Estado: 'Nuevo León',
      Ciudad: 'Monterrey',
      Direccion: 'Av. Universidad 456',
      Telefono: '+52 81 1234 5678',
      CorreoElectronico: 'norte@empresa.com'
    },
    {
      Nombre: 'Sucursal Sur',
      IdSucursal: 3,
      Pais: 'México',
      Estado: 'Chiapas',
      Ciudad: 'Tuxtla Gutiérrez',
      Direccion: 'Av. Central 789',
      Telefono: '+52 961 123 4567',
      CorreoElectronico: 'sur@empresa.com'
    },
    {
      Nombre: 'Sucursal Oeste',
      IdSucursal: 4,
      Pais: 'México',
      Estado: 'Jalisco',
      Ciudad: 'Guadalajara',
      Direccion: 'Av. Vallarta 1010',
      Telefono: '+52 33 1234 5678',
      CorreoElectronico: 'oeste@empresa.com'
    },
    {
      Nombre: 'Sucursal Este',
      IdSucursal: 5,
      Pais: 'México',
      Estado: 'Veracruz',
      Ciudad: 'Veracruz',
      Direccion: 'Av. Independencia 202',
      Telefono: '+52 229 123 4567',
      CorreoElectronico: 'este@empresa.com'
    }
  ]

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <SucursalesListTableCompany SucursalesData={Sucursaldata} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
