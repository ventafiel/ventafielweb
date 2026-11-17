'use client'

import Box from '@mui/material/Box'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Typography from '@mui/material/Typography'

import type { OnboardingPresentation } from '@/types/apps/Shopping/OnboardingTypes'
import { ONBOARDING_PRESENTATIONS } from '@/utils/onboardingPresentation'

type Props = {
  value: OnboardingPresentation
  disabled: boolean
  onChange: (value: OnboardingPresentation) => void
}

// Permite elegir la presentacion sin mezclarla con la carga de archivos.
export default function OnboardingPresentationSelector({ value, disabled, onChange }: Props) {
  return (
    <Box>
      <Typography id='onboarding-presentation-label' variant='subtitle2' sx={{ mb: 2 }}>
        Tipo de presentación
      </Typography>
      <RadioGroup
        aria-labelledby='onboarding-presentation-label'
        value={value}
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}
      >
        {ONBOARDING_PRESENTATIONS.map(option => (
          <Box
            key={option.value}
            component='label'
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              p: 3,
              border: '1px solid',
              borderColor: value === option.value ? 'primary.main' : 'divider',
              borderRadius: 1.5,
              bgcolor: value === option.value ? 'action.selected' : 'transparent',
              cursor: disabled ? 'default' : 'pointer'
            }}
          >
            <Radio
              size='small'
              value={option.value}
              disabled={disabled}
              onChange={() => onChange(option.value)}
              sx={{ p: 0.5 }}
            />
            <i className={`${option.icon} text-2xl`} aria-hidden='true' />
            <Box>
              <Typography variant='subtitle2'>{option.title}</Typography>
              <Typography variant='caption' color='text.secondary'>
                {option.description}
              </Typography>
            </Box>
          </Box>
        ))}
      </RadioGroup>
      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 2 }}>
        Al cambiar de presentación, selecciona una imagen compatible.
      </Typography>
    </Box>
  )
}
