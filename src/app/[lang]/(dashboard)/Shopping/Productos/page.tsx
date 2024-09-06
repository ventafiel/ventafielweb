'use client'
import CardDetails from '@/components/Comprobantes/CardDetails'
import { TraduccionPages } from '@/utils/TraduccionPages'
import TableProducts from '@components/E-Commerce/TableProducts'

// import { FormControlLabel,Switch } from '@mui/material'
import { Grid } from '@mui/material'
import { useTour } from '@reactour/tour'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'

// import Avatar from '@/@core/components/mui/Avatar'

// Vars

// const tableData = []

// const productos: any[] = [
//   {
//     producto: 'OnePlus 7Pro',
//     productoSub: 'OnePlus',
//     avatar:
//       'https://s3-alpha-sig.figma.com/img/00f9/5327/10d1efa35a3886fe2b81cc334a3eebcf?Expires=1722211200&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=DqJANSpW4uhT7bNo5Opb-~h8oTQi5YNarUMH1jIIsLj-lEb8Emp~ThaUtlcwQyO9rqdqm~bIVNG-J6z87WRMMZvlLC-HfU2N5B0FLFC8NfXejL2aPFmdK~ok1RCJaMhdoF2WnG7zyyvuUexEkKiv3Ip46D78hAv~1KuH1NFVN3YJaIK5jcpitlvJCzTjuewAXE3MhnyYiNCraAYGqkPPS41e7KUWvZBqRS4B~kKA3rIGMWkaDnsovyFhUc1YTI6Y7lQDp7nY69jlha1-T1rQk9FmrPX2-MAmG9NKJpZ5YD6mEdvl~R04D5vnrf9u9GKNT9INbeDM-l3RMjxbxLLeSA__',
//     categoria: 'Electronics',
//     iconCategoria: (
//       <Avatar skin='light' color='primary'>
//         <i className='tabler-device-laptop' />
//       </Avatar>
//     ),
//     stock: <FormControlLabel control={<Switch defaultChecked disabled />} label='' />,
//     sku: '238474',
//     precio: '$999',
//     qty: 26,
//     status: 'Publicado'
//   }
// ]

function Productos() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'
  const currentStepFromStorage = localStorage.getItem('currentStep')

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(23)

      if (currentStepFromStorage === '30') {
        setCurrentStep(31)
        localStorage.setItem('currentStep', '0')
      }
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const data = [
    {
      title: 24,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.VentasEnLaTienda,
      subtitle: '5K ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-smart-home'
    },
    {
      title: 165,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.VentasdeSitioWeb,

      subtitle: '21K ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-device-laptop'
    },
    {
      title: '$2.46k',
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Descuento,
      subtitle: '6k ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-gift'
    },
    {
      title: '$876',
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Afiliados,
      subtitle: '150 ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-wallet'
    }
  ]

  return (
    <div className='step-24'>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CardDetails data={data} />
        </Grid>
        <Grid item xs={12}>
          <TableProducts tableData={[]} params={useParams()} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Productos
