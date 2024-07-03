// React Imports
import { useState } from 'react'
import type { ChangeEvent } from 'react'

// Next Imports

// MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import type { TypographyProps } from '@mui/material/Typography'

// Third-party Imports

// Type Imports
import type { CustomInputHorizontalData } from '@core/components/custom-inputs/types'

// Component Imports
import CustomInputHorizontal from '@core/components/custom-inputs/Horizontal'

// Styled Components
const HorizontalContent = styled(Typography, {
  name: 'MuiCustomInputHorizontal',
  slot: 'content'
})<TypographyProps>({})

// Vars
const data: CustomInputHorizontalData[] = [
  {
    title: 'Restaurante',
    value: 'restaurante',
    isSelected: true,
    content: (
      <HorizontalContent component='div' className='flex flex-col gap-3 mbs-2 bs-full'>
        <Typography variant='body2'>Bares, Discotecas, Comedores</Typography>
      </HorizontalContent>
    )
  },
  {
    title: 'Servicios Profesionales',
    value: 'servicios-profesionales',
    isSelected: false,
    content: (
      <HorizontalContent component='div' className='flex flex-col gap-3 mbs-2 bs-full'>
        <Typography variant='body2'>
          Doctores, Mecanicos, Electricistas, Barberos, Planificadora de eventos, etc.
        </Typography>
      </HorizontalContent>
    )
  },
  {
    title: 'Salon de actividades',
    value: 'salon-actividades',
    isSelected: false,
    content: (
      <HorizontalContent component='div' className='flex flex-col gap-3 mbs-2 bs-full'>
        <Typography variant='body2'>
          Clinicas, Centro Automotriz, Salones de Belleza, Barberias, Agencias de viaje, etc.
        </Typography>
      </HorizontalContent>
    )
  }
]

const CheckCard = () => {
  // Vars
  const initialSelectedOption: string = data.filter(item => item.isSelected)[
    data.filter(item => item.isSelected).length - 1
  ].value

  // States
  const [selectedOption, setSelectedOption] = useState<string>(initialSelectedOption)

  const handleOptionChange = (prop: string | ChangeEvent<HTMLInputElement>) => {
    if (typeof prop === 'string') {
      setSelectedOption(prop)
    } else {
      setSelectedOption((prop.target as HTMLInputElement).value)
    }
  }

  return (
    <Grid container spacing={6}>
      {data.map((item, index) => (
        <CustomInputHorizontal
          type='radio'
          key={index}
          data={item}
          gridProps={{ sm: 4, xs: 12 }}
          selected={selectedOption}
          name='custom-radios-basic'
          handleChange={handleOptionChange}
        />
      ))}
      {/* <OpenDialogOnElementClick element={Button} elementProps={buttonProps} dialog={AddEditAddress} /> */}
    </Grid>
  )
}

export default CheckCard
