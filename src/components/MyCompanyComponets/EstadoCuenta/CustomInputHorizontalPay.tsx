import React, { useEffect, useState } from 'react'
import { Card, CardContent, Typography, Grid, Radio } from '@mui/material'

// import VisaLogo from '@' // Make sure to replace with the correct path to the Visa logo image

type props = {
  data?: any
  selected?: any
  handleChange?: any
  gridProps?: any
}

const CustomInputHorizontalPay = ({ data, selected, handleChange, gridProps }: props) => {
  const [logo, setlogo] = useState<string>('')

  useEffect(() => {
    switch (true) {
      case data.brand == 'VISA':
        setlogo('/images/visa.png')
        break

      case data.brand == 'AMEX':
        setlogo('/images/Amex.png')
        break

      case data.brand == 'MasterCard':
        setlogo('/images/MasterCard.png')
        break
      default:
        setlogo('/images/visa.png')

        break
    }
  }, [data])

  return (
    <Grid item {...gridProps}>
      <Card
        variant='outlined'
        sx={{
          display: 'flex',
          alignItems: 'center',
          padding: '8px',
          borderColor: selected ? 'blue' : 'grey'
        }}
      >
        <Radio
          checked={selected}
          onChange={handleChange}
          value={data.token}
          name='custom-radios-basic'
          sx={{ color: selected ? 'blue' : 'grey' }}
        />
        <img src={logo} alt='Visa Logo' style={{ marginLeft: '8px', marginRight: '16px', width: '40px' }} />
        <CardContent sx={{ padding: '8px' }}>
          <Typography variant='subtitle1'>Visa Terminada en {data.last4}</Typography>
          <Typography variant='body2' color='textSecondary'>
            Caduca {data.expiration}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  )
}

export default CustomInputHorizontalPay
