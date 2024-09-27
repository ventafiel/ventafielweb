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

  function getCardImage(cardNumber: string): string {
    const firstDigits = cardNumber.substring(0, 6)
    let cardImage = ''

    switch (true) {
      case /^4[0-9]{5}/.test(firstDigits):
        cardImage =
          'https://s3-alpha-sig.figma.com/img/a85e/315d/1fc681b820f30a9fc23952fedcaf6419?Expires=1724630400&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=FhyXYTpVfAa05qB6ABk5wEZdTUjYw2edLYUIzAFNBigUJcWKIWEuOwQvi5BVCuMOYm18JkllUYrze5LulGaXhekMBk4R3mS7GyeKz3P3abhmwUGsK7EBYqijDOojKq434XqXoQdA5fw6TSwwrDRWTBROV6FKp1Ba1WfUvWyACzzROvMiBlmOE4h~~4hBSuXRB-usuodA8iRC~o-MSJWby8uIrM11O2V4ZqeFlSpcdglKUL67WfV6VJgp~spFttRDaVe8MQDVFFrkz595mFLTOCbXoqx5~II8NOWqTbRPSx8uWK3K2Z8aE62Aa~dGQeBXruDgYxOk-4svUgupu~crIg__' // Imagen para Visa
        break
      case /^5[1-5][0-9]{4}/.test(firstDigits):
        cardImage =
          'https://s3-alpha-sig.figma.com/img/083b/9e65/1fcf1fdb1bb173ce7f851a29e1cebd13?Expires=1724630400&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=lrfE92hh5NNwsDwvoaThGpYJSkilXgcAOAmPZ3MfN76Z8-ZfGYbi2tiOBWrqSuhZux9FibpHbBHm9cTzOMuNkt4fJ~P04-R33RYxCIz-AZUChE5gvYrXo-RWk~9dG5DVPVBLmB2IOXmd6lVZjk8feSdEafEVxoJMjv8nE-GfaXBytuITffcVwoqbNN2p2WIGKHKiOLhQN8MNDxzOpPjI8oCxy6TX9ZWDtl8JphIgc5Uf2GzBvNlZJHQvMWefsdl3LjMj9PPzP~5Z0W7uAYBqNgEIg6PNzCdRm8WPHSEr1R3FZFjmJyXSq7k51XoUy55DauwP-9uL4JXQ28DBhgcCYQ__' // Imagen para MasterCard
        break
      case /^3[47][0-9]{4}/.test(firstDigits):
        cardImage =
          'https://s3-alpha-sig.figma.com/img/6d1c/8946/586264d15889da55178c5ab7fe1cb6cf?Expires=1724630400&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=GmZpUhDdkw~CVGGiiCed2gYDgY~o7Q4s8t3r60Cm3Q6LmxanexHt-GKNuKKBvgj1dbeXJR4zsbEaWc0UQN0RYVI0ty7ubZheGBh4Q64D5xNzZCHmvvakCTJwcNlVSg5G~W8~1W287~6RYsZw2q8Aw72VF27FkExIPhF3Cy28V9lqJlpRSW-EACW0zewnd-iF2lzbGJ8L~2jjNfutwp6kroq2jIglBkHws4bhuMZXcQ53zXZzjts3zHYMObn08OVoB0zXrx-obVuB6jZ3pPWHtipu9jWqHKPUCJ4GZTWVlx~e1~DiOHyb5gC0dX264IP6E~ohp7iaZYRFJqf9ahRgsQ__' // Imagen para American Express
        break
      default:
        cardImage = 'https://cdn-icons-png.flaticon.com/512/423/423519.png' // Imagen por defecto si no coincide ninguna
        break
    }

    return cardImage
  }

  // data.forEach(dat => {
  //   dat.imgName = getCardImage(dat.tarjetaid)
  // })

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
