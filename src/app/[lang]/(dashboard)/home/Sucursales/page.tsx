'use client'

import Grid from '@mui/material/Grid'
import SucursalesListTable from '@/components/LoyaltyComponents/Clientes/TableSucursales'

// import NavbarContent from '@/components/LoyaltyComponents/Clientes/NavbarContent'
// import LayoutHeader from '@layouts/components/horizontal/Header'
// import Navbar from '@layouts/components/horizontal/Navbar'

const Page = () => {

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
      Customer: 'Camila Torres',
      CustomerID: 1,
      avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
      Country: 'Venezuela',
      Orders: 1,
      Monto: 200.00,
    },
    {
        Customer: 'Juan',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'Carlos',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'Luis',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'Pedro',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'María',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'Laura',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'Camila Torres',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'Camila Torres',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },
      {
        Customer: 'Camila Torres',
        CustomerID: 1,
        avatar: getAvatarUrl('Camila Torres'), // Añade la URL del avatar
        Country: 'Venezuela',
        Orders: 1,
        Monto: 200.00,
      },

    
    
  ]

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <SucursalesListTable SucursalesData={customersData} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
