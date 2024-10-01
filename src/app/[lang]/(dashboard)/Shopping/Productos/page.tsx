'use client'
import CardDetails from '@/components/Comprobantes/CardDetails'
import { TraduccionPages } from '@/utils/TraduccionPages'
import TableProducts from '@components/E-Commerce/TableProducts'
import { useState } from 'react';

// import { FormControlLabel,Switch } from '@mui/material'
import { Grid } from '@mui/material'
import { useTour } from '@reactour/tour'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import {  GetProductsCards } from '@/libs/ShoppingApi/ProductosRequest'
import { usDollarFormatter } from '@/utils/Formatter'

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
type SalesData = {
  cantidad: number;
  total: number;
};

type DataStructure = {
  salesStore: SalesData[];
  salesApp: SalesData[];
  discount: SalesData[];
  afiliados: SalesData[];
};

function Productos() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'
  const currentStepFromStorage = localStorage.getItem('currentStep')
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [dataCard, setDataCard] = useState<DataStructure>({
    salesStore: [{ cantidad: 0, total: 0 }],
    salesApp: [{ cantidad: 0, total: 0 }],
    discount: [{ cantidad: 0, total: 0 }],
    afiliados: [{ cantidad: 0, total: 0 }],
  }); 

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


  useEffect(()=>{
    GetProductsCards(valor.empresaId).then((resp)=>{
      setDataCard(resp)

    })

  },[])
  
  const data = [
    {
      title: String(usDollarFormatter.format(dataCard.salesStore[0].total))   ,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.VentasEnLaTienda,
      subtitle: dataCard.salesStore[0].cantidad+ ' ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-smart-home'
    },
    {
      title:   String(usDollarFormatter.format(dataCard.salesApp[0].total)) ,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.VentasdeSitioWeb,

      subtitle: dataCard.salesApp[0].cantidad + ' ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-device-laptop'
    },
    {
      title:  String(usDollarFormatter.format(dataCard.discount[0].total))  ,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Descuento,
      subtitle: dataCard.discount[0].cantidad + ' '+ TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
      icon: 'tabler-gift'
    },
    {
      title: String(usDollarFormatter.format(dataCard.afiliados[0].total))  ,
      subtitle1: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Afiliados,
      subtitle: dataCard.afiliados[0].cantidad+ ' ' + TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Ordenes,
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
