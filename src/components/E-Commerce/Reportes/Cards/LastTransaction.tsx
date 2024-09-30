'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'

// Third-party Imports
import classnames from 'classnames'

// Types Imports

// Components Imports
import OptionMenu from '@core/components/option-menu'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

type DataType = {
  fecha: string
  monto: number
  imgName: string
  nombre_tarjeta: string
  tarjetaid: string
  status: string
  cardNumber: string
}

type LastTransactionProps = {
  data: DataType[]
}

const LastTransaction = ({ data }: LastTransactionProps) => {
  const params = useParams()



  data.forEach(dat => {
    dat.tarjetaid = dat.tarjetaid
  })

  return (
    <Card className='h-[486px]'>
      <CardHeader
        title='Últimas Transacciones'
        action={<OptionMenu options={['Show all entries', 'Refresh', 'Download']} />}
      />
      <div className='overflow-x-auto'>
        <table className={tableStyles.table}>
          <thead className='uppercase'>
            <tr className='border-be'>
              <th className='leading-6 plb-4 pis-6 pli-2'>
                {TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.cliente}
              </th>
              <th className='leading-6 plb-4 pli-2'>
                {TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.Fecha}
              </th>
              <th className='leading-6 plb-4 pli-2'>
                {TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.Estado}
              </th>
              <th className='leading-6 plb-4 pie-6 pli-2 text-right'>
                {TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.Monto}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} className='border-0'>
                <td className='pis-6 pli-2 plb-3'>
                  <div className='flex items-center gap-4'>
                    <Avatar variant='rounded' className={classnames('is-[50px] bs-[30px]', {})}>
                      <img width={30} alt={row.imgName} src={row.imgName} />
                    </Avatar>
                    <div className='flex flex-col'>
                      <Typography color='text.primary'>{row.tarjetaid}</Typography>
                      <Typography variant='body2' color='text.disabled'>
                        Numero de Orden: {row.nombre_tarjeta}
                      </Typography>
                    </div>
                  </div>
                </td>
                <td className='pli-2 plb-3'>
                  <div className='flex flex-col'>
                    <Typography color='text.primary'>Compra</Typography>
                    <Typography variant='body2' color='text.disabled'>
                      {row.fecha}
                    </Typography>
                  </div>
                </td>
                <td className='pli-2 plb-3'>
                  <Chip variant='tonal' size='small' label={row.status} color='secondary' />
                </td>
                <td className='pli-2 plb-3 pie-6 text-right'>
                  <Typography color='text.primary'>{row.monto}</Typography>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export default LastTransaction
