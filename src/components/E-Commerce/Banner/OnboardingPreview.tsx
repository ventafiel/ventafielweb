'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import type { OnboardingContent } from '@/types/apps/Shopping/OnboardingTypes'

type Props = { content: OnboardingContent; image: string }

// Muestra la imagen y los textos mientras se edita el formulario.
export default function OnboardingPreview({ content, image }: Props) {
  return (
    <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5, height: '100%', minHeight: 440 }}>
      <Typography variant='overline' color='text.secondary' sx={{ display: 'block', mb: 3, textAlign: 'center' }}>
        Vista previa
      </Typography>
      <Box
        sx={{
          maxWidth: 280,
          mx: 'auto',
          bgcolor: '#fff',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgb(0 0 0 / 8%)'
        }}
      >
        <Box sx={{ height: 170, bgcolor: '#f1f2f5', display: 'grid', placeItems: 'center' }}>
          {image ? (
            <Box
              component='img'
              src={image}
              alt='Vista previa de la promoción'
              sx={{ width: '100%', height: 170, objectFit: 'contain' }}
            />
          ) : (
            <i className='tabler-photo text-4xl text-gray-400' />
          )}
        </Box>
        <Box sx={{ px: 4, pt: 4, pb: 7, textAlign: 'center', minHeight: 200, overflowWrap: 'anywhere' }}>
          {content.etiqueta && (
            <Box
              sx={{
                bgcolor: '#eaf5e8',
                color: '#2e6d24',
                borderRadius: 1,
                px: 2,
                py: 1,
                mb: 5,
                fontSize: 12
              }}
            >
              {content.etiqueta}
            </Box>
          )}
          <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1.15, color: '#222' }}>
            {content.titulo || 'Título de tu promoción'}
          </Typography>
          {content.textoDestacado && (
            <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1.15, color: 'primary.main' }}>
              {content.textoDestacado}
            </Typography>
          )}
          <Typography sx={{ fontSize: 12, color: '#888', mt: 3 }}>
            {content.descripcion || 'La descripción aparecerá aquí.'}
          </Typography>
        </Box>
      </Box>
      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', textAlign: 'center', mt: 3 }}>
        Vista orientativa del contenido.
      </Typography>
    </Box>
  )
}
