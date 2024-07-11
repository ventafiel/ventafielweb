'use client'

// React Imports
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
import { useContext } from 'react'
import { useOptionContext } from '@/hooks/UseOptionContext'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

// Styled Components
const HorizontalContent = styled(Typography, {
  name: 'MuiCustomInputHorizontal',
  slot: 'content'
})<TypographyProps>({})

const CheckCard = () => {
  const data: CustomInputHorizontalData[] = [
    {
      title: TraduccionPages(useParams())?.Reseervaciones.ConfiguracionCheckCards.tituloRestaurante,
      value: 'restaurante',
      isSelected: true,
      content: (
        <HorizontalContent component='div' className='flex flex-col gap-3 mbs-2 bs-full'>
          <Typography variant='body2'>
            {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionCheckCards.subtituloRestaurante}
          </Typography>
        </HorizontalContent>
      )
    },
    {
      title: TraduccionPages(useParams())?.Reseervaciones.ConfiguracionCheckCards.tituloServiciosProfesionales,
      value: 'servicios-profesionales',
      isSelected: false,
      content: (
        <HorizontalContent component='div' className='flex flex-col gap-3 mbs-2 bs-full'>
          <Typography variant='body2'>
            {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionCheckCards.subtituloServiciosProfesionales}
          </Typography>
        </HorizontalContent>
      )
    },
    {
      title: TraduccionPages(useParams())?.Reseervaciones.ConfiguracionCheckCards.tituloEmpresaServicio,
      value: 'salon-actividades',
      isSelected: false,
      content: (
        <HorizontalContent component='div' className='flex flex-col gap-3 mbs-2 bs-full'>
          <Typography variant='body2'>
            {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionCheckCards.subtituloEmpresaServicio}
          </Typography>
        </HorizontalContent>
      )
    }
  ]

  const { selectedOption, setOption } = useContext(useOptionContext)

  // States

  const handleOptionChange = (prop: string | ChangeEvent<HTMLInputElement>) => {
    if (typeof prop === 'string') {
      setOption(prop)
    } else {
      setOption((prop.target as HTMLInputElement).value)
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
