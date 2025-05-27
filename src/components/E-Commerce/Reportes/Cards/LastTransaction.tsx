'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'

import Typography from '@mui/material/Typography'



// Third-party Imports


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
  cliente: string
  tarjetaid: string
  status: string
}

type LastTransactionProps = {
  data: DataType[]
}

const LastTransaction = ({ data }: LastTransactionProps) => {
  const params = useParams()

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('es-DO', {
      style: 'currency',
      currency: 'DOP'
    }).format(value)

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
              {/* <th className='leading-6 plb-4 pli-2'>
                {TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.Estado}
              </th> */}
              <th className='leading-6 plb-4 pie-6 pli-2 text-right'>
                {TraduccionPages(params)?.Compras.ComprasSubMenu.Reportes.Monto}
              </th>
            </tr>
          </thead>
          {data.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={4} className='text-center p-4 text-gray-500'>
                  No hay transacciones disponibles.
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {data.map((row, index) => (
                <tr key={index} className='border-0'>
                  <td className='pis-6 pli-2 plb-3'>
                    <div className='flex items-center gap-4'>
                      {/* <Avatar variant='rounded' className='is-[50px] bs-[30px]'>
                        <img width={30} alt='bandera' src={row.imgName} />
                      </Avatar> */}
                      <div className='flex flex-col'>
                        <Typography color='text.primary'>{row.cliente}</Typography>
                        <Typography variant='body2' color='text.disabled'>
                          {/* Numero de Orden: {row.cliente} */}
                        </Typography>
                      </div>
                    </div>
                  </td>
                  <td className='pli-2 plb-3'>
                    <div className='flex flex-col'>
                      <Typography color='text.primary'>Compra</Typography>
                      <Typography variant='body2' color='text.disabled'>
                        {new Date(row.fecha).toLocaleDateString()}
                      </Typography>
                    </div>
                  </td>
                  {/* <td className='pli-2 plb-3'>
                    <Chip variant='tonal' size='small' label={row.status} color='secondary' />
                  </td> */}
                  <td className='pli-2 plb-3 pie-6 text-right'>
                    <Typography color='text.primary'>{formatCurrency(row.monto)}</Typography>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </Card>
  )
}

export default LastTransaction