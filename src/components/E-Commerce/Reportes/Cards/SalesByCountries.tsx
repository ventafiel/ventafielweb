// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// Third-party Imports
import classnames from 'classnames'

// Components Imports
import OptionMenu from '@core/components/option-menu'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { usDollarFormatter } from '@/utils/Formatter'

type DataType = {
  monto: string
  bandera: string
  country: string
}


const SalesByCountries = ({ data }: { data: DataType[] }) => {
  const params = useParams()

  return (
    <Card className=' w-[448px] h-[510px]'>
      <CardHeader
        title={TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.VentasporPaises}
        subheader={TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.Resumenventasmensuales}
        action={<OptionMenu options={['Last Week', 'Last Month', 'Last Year']} />}
      />
      <CardContent className='flex flex-col gap-[1.0875rem]'>
        {data.map((item, index) => (
          <div key={index} className='flex items-center gap-4'>
            <img src={item.bandera} alt={item.country} width={34} />
            <div className='flex flex-wrap justify-between items-center gap-x-4 gap-y-1 is-full'>
              <div className='flex flex-col'>
                <Typography className='font-medium' color='text.primary'>
                  { String(usDollarFormatter.format(Number(item.monto)))  }
                </Typography>
                <Typography variant='body2'>{item.country}</Typography>
              </div>

            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default SalesByCountries
