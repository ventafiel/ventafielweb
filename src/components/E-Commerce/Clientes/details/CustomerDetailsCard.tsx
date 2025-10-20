// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

import Typography from '@mui/material/Typography'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'


// Util Imports


/*const getAvatar = (params: Pick<OrderType, 'avatar' | 'customer'>) => {
  const { avatar, customer } = params

  if (avatar) {
    return <Avatar src={avatar} />
  } else {
    return <Avatar>{getInitials(customer as string)}</Avatar>
  }
}*/



const CustomerDetails = () => {


  return (
    <Card>
      <CardContent className='flex flex-col gap-6'>
        <Typography variant='h5'>Detalles del cliente</Typography>
        <div className='flex items-center gap-3'>
          {/*getAvatar({ avatar: orderData?.avatar ?? '', customer: orderData?.customer ?? '' })*/}
          <div className='flex flex-col'>
            <Typography color='text.primary' className='font-medium'>
              Juan
            </Typography>
            <Typography>ID de cliente: #47389</Typography>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <CustomAvatar skin='light' color='success' size={40}>
            <i className='tabler-shopping-cart' />
          </CustomAvatar>
          <Typography color='text.primary' className='font-medium'>
            12 Ordenes
          </Typography>
        </div>
        <div className='flex flex-col gap-1'>
          <div className='flex justify-between items-center'>
            <Typography color='text.primary' className='font-medium'>
              Información de contacto
            </Typography>
          </div>
          <Typography>Email: 123@example.com</Typography>
          <Typography>Teléfono: +1 (609) 972-22-22</Typography>
        </div>
      </CardContent>
    </Card>
  )
}

export default CustomerDetails
