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
          borderColor: selected === data.token ? 'blue' : 'grey' // ✅ Corregir también esto
        }}
>
        <Radio
            checked={selected === data.token} 
            onChange={handleChange}
            value={data.token}
            name='custom-radios-basic'
            sx={{ color: selected === data.token ? 'blue' : 'grey' }} 
          />
        <img src={logo} alt='Visa Logo' style={{ marginLeft: '8px', marginRight: '16px', width: '40px' }} />
        <br />
        <br />
        <CardContent sx={{ padding: '15px' }}>
          <Typography variant='subtitle1'>**** **** **** {data.last4}</Typography>
          <Typography variant='body2' color='textSecondary'>
             Vence {data.expiration.substring(0, 2)}/{data.expiration.substring(2, 4)} 
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  )
}

export default CustomInputHorizontalPay
