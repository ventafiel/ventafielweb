// 'use client'
import Grid from '@mui/material/Grid'

import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import { getServerMode } from '@core/utils/serverHelpers'
import ClientesListTable from '@/components/LoyaltyComponents/Clientes/TableClientes'

// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
// import { getAllCustomers } from '@/libs/FidelizacionApi/FidelizacionRequestApi'

// import CustomersRequest from '@/data/ApiResquest/CustomersRequest'

// import baseApiPath from '@'

// import NavbarContent from '@/components/LoyaltyComponents/Clientes/NavbarContent'
// import LayoutHeader from '@layouts/components/horizontal/Header'
// import Navbar from '@layouts/components/horizontal/Navbar'

const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

const Page = () => {
  const serverMode = getServerMode()

  // const data = UseFidelizacionRequestApi(getAllCustomers)

  // console.log(data)

  // // Define `invoiceData`
  // const customersData = [
  //   {
  //     TarjetaId: 'CUST001',
  //     Nombre: 'Juan Pérez',
  //     puntos: 1250.75,
  //     correo: 'juan.perez@example.com',
  //     direccion1: 'Calle 12, Ciudad A',
  //     telefono: '+123456789',
  //     tipo: 'Premium'
  //   },
  //   {
  //     TarjetaId: 'CUST002',
  //     Nombre: 'Ana García',
  //     puntos: 950.5,
  //     correo: 'ana.garcia@example.com',
  //     direccion1: 'Avenida Central, Ciudad B',
  //     telefono: '+987654321',
  //     tipo: 'Estándar'
  //   },
  //   {
  //     TarjetaId: 'CUST003',
  //     Nombre: 'Carlos Rodríguez',
  //     puntos: 1750.25,
  //     correo: 'carlos.rodriguez@example.com',
  //     direccion1: 'Calle Secundaria, Ciudad C',
  //     telefono: '+321654987',
  //     tipo: 'Premium'
  //   },
  //   {
  //     TarjetaId: 'CUST004',
  //     Nombre: 'Sofía Hernández',
  //     puntos: 1125.0,
  //     correo: 'sofia.hernandez@example.com',
  //     direccion1: 'Plaza Principal, Ciudad D',
  //     telefono: '+147852369',
  //     tipo: 'Estándar'
  //   },
  //   {
  //     TarjetaId: 'CUST005',
  //     Nombre: 'Luis Martínez',
  //     puntos: 800.5,
  //     correo: 'luis.martinez@example.com',
  //     direccion1: 'Calle Principal, Ciudad E',
  //     telefono: '+258369147',
  //     tipo: 'Estándar'
  //   },
  //   {
  //     TarjetaId: 'CUST006',
  //     Nombre: 'María Fernández',
  //     puntos: 920.75,
  //     correo: 'maria.fernandez@example.com',
  //     direccion1: 'Calle Secundaria, Ciudad F',
  //     telefono: '+369258147',
  //     tipo: 'Premium'
  //   },
  //   {
  //     TarjetaId: 'CUST007',
  //     Nombre: 'Pedro Jiménez',
  //     puntos: 675.25,
  //     correo: 'pedro.jimenez@example.com',
  //     direccion1: 'Calle Nueva, Ciudad G',
  //     telefono: '+789456123',
  //     tipo: 'Estándar'
  //   },
  //   {
  //     TarjetaId: 'CUST008',
  //     Nombre: 'Laura González',
  //     puntos: 1050.0,
  //     correo: 'laura.gonzalez@example.com',
  //     direccion1: 'Calle Principal, Ciudad H',
  //     telefono: '+951753258',
  //     tipo: 'Premium'
  //   },
  //   {
  //     TarjetaId: 'CUST009',
  //     Nombre: 'Javier López',
  //     puntos: 1200.5,
  //     correo: 'javier.lopez@example.com',
  //     direccion1: 'Avenida Central, Ciudad I',
  //     telefono: '+456123789',
  //     tipo: 'Premium'
  //   },
  //   {
  //     TarjetaId: 'CUST010',
  //     Nombre: 'Camila Torres',
  //     puntos: 850.0,
  //     correo: 'camila.torres@example.com',
  //     direccion1: 'Calle Nueva, Ciudad J',
  //     telefono: '+963852741',
  //     tipo: 'Estándar'
  //   }
  // ]
  // Función para obtener la URL del avatar basada en el nombre
  function getAvatarUrl(nombre) {
    const maleNames = ['Juan', 'Carlos', 'Luis', 'Pedro', 'Javier', 'Javier', 'Pedro', 'Javier']
    const femaleNames = ['Ana', 'Sofía', 'María', 'Laura', 'Camila']

    if (maleNames.includes(nombre.split(' ')[0])) {
      // Retorna la URL de un avatar masculino si el nombre es masculino
      return 'https://thumbs.dreamstime.com/b/young-man-face-cartoon-young-man-face-cartoon-vector-illustration-graphic-design-138544696.jpg'
    } else if (femaleNames.includes(nombre.split(' ')[0])) {
      // Retorna la URL de un avatar femenino si el nombre es femenino
      return 'https://static.vecteezy.com/system/resources/previews/001/312/575/original/beautiful-teenage-girl-with-different-facial-expression-vector.jpg'
    } else {
      // Retorna una URL por defecto si el nombre no se encuentra en las listas anteriores
      return 'https://example.com/avatars/default_avatar.jpg'
    }
  }

  const customersData = [
    {
      TarjetaId: 'CUST001',
      Nombre: 'Juan Pérez',
      puntos: 1250.75,
      correo: 'juan.perez@example.com',
      direccion1: 'Calle 12, Ciudad A',
      telefono: '+123456789',
      tipo: 'Premium',
      avatar: getAvatarUrl('Juan Pérez'), // Añade la URL del avatar
      pais: 'México',
      estado: 'Ciudad de México',
      ciudad: 'Ciudad A',
      App: 'App1'
    },
    {
      TarjetaId: 'CUST002',
      Nombre: 'Ana García',
      puntos: 950.5,
      correo: 'ana.garcia@example.com',
      direccion1: 'Avenida Central, Ciudad B',
      telefono: '+987654321',
      tipo: 'Estándar',
      avatar: getAvatarUrl('Ana García'), // Añade la URL del avatar
      pais: 'México',
      estado: 'Madrid',
      ciudad: 'Ciudad B',
      App: 'App2'
    },
    {
      TarjetaId: 'CUST003',
      Nombre: 'Carlos Rodríguez',
      puntos: 1750.25,
      correo: 'carlos.rodriguez@example.com',
      direccion1: 'Calle Secundaria, Ciudad C',
      telefono: '+321654987',
      tipo: 'Premium',
      avatar: getAvatarUrl('Carlos Rodríguez'), // Añade la URL del avatar
      pais: 'Argentina',
      estado: 'Buenos Aires',
      ciudad: 'Ciudad C',
      App: 'App3'
    },
    {
      TarjetaId: 'CUST004',
      Nombre: 'Sofía Hernández',
      puntos: 1125.0,
      correo: 'sofia.hernandez@example.com',
      direccion1: 'Plaza Principal, Ciudad D',
      telefono: '+147852369',
      tipo: 'Estándar',
      avatar: getAvatarUrl('Sofía Hernández'), // Añade la URL del avatar
      pais: 'Colombia',
      estado: 'Bogotá',
      ciudad: 'Ciudad D',
      App: 'App4'
    },
    {
      TarjetaId: 'CUST005',
      Nombre: 'Luis Martínez',
      puntos: 800.5,
      correo: 'luis.martinez@example.com',
      direccion1: 'Calle Principal, Ciudad E',
      telefono: '+258369147',
      tipo: 'Estándar',
      avatar: getAvatarUrl('Luis Martínez'), // Añade la URL del avatar
      pais: 'Chile',
      estado: 'Santiago',
      ciudad: 'Ciudad E',
      App: 'App5'
    },
    {
      TarjetaId: 'CUST006',
      Nombre: 'María Fernández',
      puntos: 920.75,
      correo: 'maria.fernandez@example.com',
      direccion1: 'Calle Secundaria, Ciudad F',
      telefono: '+369258147',
      tipo: 'Premium',
      avatar: getAvatarUrl('María Fernández'), // Añade la URL del avatar
      pais: 'Perú',
      estado: 'Lima',
      ciudad: 'Ciudad F',
      App: 'App6'
    },
    {
      TarjetaId: 'CUST007',
      Nombre: 'Pedro Jiménez',
      puntos: 675.25,
      correo: 'pedro.jimenez@example.com',
      direccion1: 'Calle Nueva, Ciudad G',
      telefono: '+789456123',
      tipo: 'Estándar',
      avatar: getAvatarUrl('Pedro Jiménez'), // Añade la URL del avatar
      pais: 'Ecuador',
      estado: 'Quito',
      ciudad: 'Ciudad G',
      App: 'App7'
    },
    {
      TarjetaId: 'CUST008',
      Nombre: 'Laura González',
      puntos: 1050.0,
      correo: 'laura.gonzalez@example.com',
      direccion1: 'Calle Principal, Ciudad H',
      telefono: '+951753258',
      tipo: 'Premium',
      avatar: getAvatarUrl('Laura González'), // Añade la URL del avatar
      pais: 'Uruguay',
      estado: 'Montevideo',
      ciudad: 'Ciudad H',
      App: 'App8'
    },
    {
      TarjetaId: 'CUST009',
      Nombre: 'Javier López',
      puntos: 1200.5,
      correo: 'javier.lopez@example.com',
      direccion1: 'Avenida Central, Ciudad I',
      telefono: '+456123789',
      tipo: 'Premium',
      avatar: getAvatarUrl('Javier López'), // Añade la URL del avatar
      pais: 'Puerto Rico',
      estado: 'San Juan',
      ciudad: 'Ciudad I',
      App: 'App9'
    },
    {
      TarjetaId: 'CUST009',
      Nombre: 'Javier López',
      puntos: 1200.5,
      correo: 'javier.lopez@example.com',
      direccion1: 'Avenida Central, Ciudad I',
      telefono: '+456123789',
      tipo: 'Premium',
      avatar: getAvatarUrl('Javier López'), // Añade la URL del avatar
      pais: 'Puerto Rico',
      estado: 'San Juan',
      ciudad: 'Ciudad I',
      App: 'App9'
    },
    {
      TarjetaId: 'CUST009',
      Nombre: 'Javier López',
      puntos: 1200.5,
      correo: 'javier.lopez@example.com',
      direccion1: 'Avenida Central, Ciudad I',
      telefono: '+456123789',
      tipo: 'Premium',
      avatar: getAvatarUrl('Javier López'), // Añade la URL del avatar
      pais: 'Puerto Rico',
      estado: 'San Juan',
      ciudad: 'Ciudad I',
      App: 'App9'
    },
    {
      TarjetaId: 'CUST010',
      Nombre: 'Camila Torres',
      puntos: 850.0,
      correo: 'camila.torres@example.com',
      direccion1: 'Calle Nueva, Ciudad J',
      telefono: '+963852741',
      tipo: 'Estándar',
      avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
      pais: 'Venezuela',
      estado: 'Caracas',
      ciudad: 'Ciudad J',
      App: 'App10'
    }
  ]

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaYearlySalesChart
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            series={seriesData}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            series={seriesData}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Cantidad de Clientes'
            subtitle='Ultima Semana'
            stats='24.67k'
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText='+24.67%'
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineChartProfit
            serverMode={serverMode}
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            series={seriesData}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart serverMode={serverMode} />
        </Grid>
        <Grid item xs={12}>
          <ClientesListTable CustomersData={customersData} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
