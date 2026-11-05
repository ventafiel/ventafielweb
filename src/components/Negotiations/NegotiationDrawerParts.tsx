'use client'

import type { ReactNode } from 'react'

import HandshakeOutlined from '@mui/icons-material/HandshakeOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'

export const negotiationDrawerSx: SxProps<Theme> = {
  // Share the modal layer so nested drawers and their menus follow portal order.
  zIndex: theme => theme.zIndex.modal,
  '& .MuiDrawer-paper': {
    width: { xs: '100%', sm: 760, md: 1000 },
    maxWidth: '100%',
    bgcolor: 'background.paper'
  }
}

export const negotiationDrawerContentSx: SxProps<Theme> = {
  flex: '1 1 auto',
  minHeight: 0,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  px: { xs: 4, sm: 6 },
  py: 3,
  '& .MuiInputBase-root:not(.Mui-disabled)': {
    backgroundColor: 'var(--mui-palette-background-paper) !important'
  },
  '& .MuiInputBase-input.Mui-disabled': {
    WebkitTextFillColor: 'var(--mui-palette-text-secondary)'
  },
  '& .MuiInputLabel-root.Mui-disabled': {
    color: 'var(--mui-palette-text-secondary)'
  }
}

export const NegotiationFieldIcon = ({ icon }: { icon: string }) => (
  <InputAdornment position='start'>
    <i className={'tabler-' + icon} aria-hidden='true' />
  </InputAdornment>
)

type SectionProps = {
  title: string
  icon: string
  color: 'primary' | 'info' | 'success' | 'warning'
  trailing?: ReactNode
  children: ReactNode
}

export const NegotiationSection = ({ title, icon, color, trailing, children }: SectionProps) => (
  <Box
    component='section'
    sx={{
      border: '1px solid',
      borderColor: 'var(--mui-palette-' + color + '-lightOpacity)',
      borderRadius: 2,
      bgcolor: 'var(--mui-palette-' + color + '-lighterOpacity)'
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        px: 3,
        py: 1,
        borderRadius: 'inherit',
        borderEndStartRadius: 0,
        borderEndEndRadius: 0,
        bgcolor: 'var(--mui-palette-' + color + '-lightOpacity)'
      }}
    >
      <Box
        component='i'
        className={'tabler-' + icon}
        aria-hidden='true'
        sx={{ color: 'var(--mui-palette-' + color + '-main)', fontSize: '1.3rem', flexShrink: 0 }}
      />
      <Typography variant='subtitle1' sx={{ color: 'text.primary', fontWeight: 700, lineHeight: 1.3 }}>
        {title}
      </Typography>
      {trailing && <Box sx={{ marginInlineStart: 'auto' }}>{trailing}</Box>}
    </Box>
    <Box sx={{ px: 3, py: 1.5 }}>{children}</Box>
  </Box>
)

type HeaderProps = {
  title: string
  titleId: string
  subtitle: string
  onClose: () => void
  disabled?: boolean
}

export const NegotiationDrawerHeader = ({ title, titleId, subtitle, onClose, disabled }: HeaderProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 3,
      px: { xs: 4, sm: 6 },
      py: 3,
      borderBottom: '1px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 48,
        height: 48,
        flexShrink: 0,
        borderRadius: 2,
        color: 'primary.main',
        bgcolor: 'var(--mui-palette-primary-lightOpacity)'
      }}
    >
      <HandshakeOutlined aria-hidden='true' />
    </Box>
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography id={titleId} variant='h5' sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary'>
        {subtitle}
      </Typography>
    </Box>
    <IconButton aria-label='Cerrar' onClick={onClose} disabled={disabled} size='small'>
      <i className='tabler-x text-2xl' aria-hidden='true' />
    </IconButton>
  </Box>
)

export const NegotiationDrawerFooter = ({ onClose, isSubmitting }: { onClose: () => void; isSubmitting?: boolean }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 3,
      px: { xs: 4, sm: 6 },
      py: 3,
      borderTop: '1px solid',
      borderColor: 'divider'
    }}
  >
    <Button variant='tonal' color='secondary' type='button' onClick={onClose} disabled={isSubmitting}>
      Cancelar
    </Button>
    <Button
      variant='contained'
      color='primary'
      type='submit'
      disabled={isSubmitting}
      startIcon={<i className='tabler-check' aria-hidden='true' />}
    >
      {isSubmitting ? 'Guardando...' : 'Guardar'}
    </Button>
  </Box>
)
